#!/bin/bash
# Local checks for the shell and Elixir replacements of the build's old Python helpers:
#   bash scripts/test-scripts.sh        (Git Bash on the PC, or on the build VM; needs coreutils, sed, awk, gzip
#                                        and either a local `elixir` or docker for the .exs parts)
# It runs the same snippets assemble.sh uses (the PNG magic check, the tdnf.conf append, the grubenv),
# bootscreen.sh on a fake root and boot partition, uboot-env.exs and release-index.exs, on temp files, and
# compares bytes. If you change one of those snippets in assemble.sh, change it here too.
set -uo pipefail
HERE=$(cd "$(dirname "$0")" && pwd)
ELIXIR_IMAGE=${ELIXIR_IMAGE:-hexpm/elixir:1.20.5-erlang-29.2.1-debian-bookworm-20261218-slim}
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
fails=0
ok()  { echo "ok   $1"; }
bad() { echo "FAIL $1"; fails=$((fails + 1)); }
check() { if [ "$1" = "$2" ]; then ok "$3"; else bad "$3 (got '$1', wanted '$2')"; fi; }
sum() { cksum < "$1" | cut -d' ' -f1,2; }
rep() { local i s=""; for ((i = 0; i < $2; i++)); do s="$s$1"; done; printf '%s' "$s"; }

if command -v elixir >/dev/null; then
  export UBOOT_ENV_ELIXIR=1
  exs() { elixir "$@"; }
elif command -v docker >/dev/null; then
  exs() { docker run --rm -v "$HERE:$HERE:ro" -v "$T:$T" -w "$T" "$ELIXIR_IMAGE" elixir "$@"; }
else
  exs() { echo "no elixir, no docker"; return 1; }
fi

# --- the PNG magic check of assemble.sh -------------------------------------------------
png_ok() { [ "$(head -c 8 "$1" | od -An -tx1 | tr -d ' \n')" = 89504e470d0a1a0a ]; }
printf '\x89PNG\r\n\x1a\nrest' > "$T/good.png"; printf '\x89PNG\n\x1a\nrest' > "$T/crlf.png"
if png_ok "$T/good.png"; then ok "png check accepts a PNG"; else bad "png check accepts a PNG"; fi
if png_ok "$T/crlf.png"; then bad "png check refuses a CR-stripped PNG"; else ok "png check refuses a CR-stripped PNG"; fi
: > "$T/empty.png"
if png_ok "$T/empty.png"; then bad "png check refuses an empty file"; else ok "png check refuses an empty file"; fi

# --- the tdnf.conf append ---------------------------------------------------------------
tdnf_append() {
  local s; s=$(cat "$1")
  { printf '%s\n' "$s"; cat <<'EOT'

# Alnasl hall box: the kernel, its device trees, the GPU/driver packages, the
# firmware, the boot loaders and the Raspberry Pi firmware are matched to each
# other and must not be updated one at a time (a 6.12 kernel with 6.1 device
# trees left the Ethernet and Wi-Fi dead). To update them on purpose, in one go:
#   tdnf --disableexcludes=all update linux linux-drivers-gpu dtb-rpi4 ...
# and rebuild the out-of-tree modules for the new kernel (see README).
excludepkgs=linux linux-* dtb-* raspberrypi-firmware* u-boot* grub2* initramfs
EOT
  } > "$1.new"
  cat "$1.new" > "$1"; rm -f "$1.new"
}
printf '[main]\ngpgcheck=1\n\n\n' > "$T/tdnf.conf"; tdnf_append "$T/tdnf.conf"
check "$(head -n 4 "$T/tdnf.conf" | tr '\n' '|')" "[main]|gpgcheck=1||# Alnasl hall box: the kernel, its device trees, the GPU/driver packages, the|" "tdnf.conf: trailing blank lines collapsed to one, then the block"
check "$(tail -n 1 "$T/tdnf.conf")" "excludepkgs=linux linux-* dtb-* raspberrypi-firmware* u-boot* grub2* initramfs" "tdnf.conf: excludepkgs last"
check "$(wc -l < "$T/tdnf.conf" | tr -d ' ')" 10 "tdnf.conf: 10 lines in all"
printf '[main]' > "$T/tdnf2.conf"; tdnf_append "$T/tdnf2.conf"
check "$(head -n 3 "$T/tdnf2.conf" | tr '\n' '|')" "[main]||# Alnasl hall box: the kernel, its device trees, the GPU/driver packages, the|" "tdnf.conf without a final newline"

# --- the grubenv ------------------------------------------------------------------------
{ printf '# GRUB Environment Block\nalnasl_slot=A\nalnasl_try=none\nalnasl_tries=0\nalnasl_failed=none\n'; head -c 1024 /dev/zero | tr '\0' '#'; } | head -c 1024 > "$T/grubenv"
check "$(wc -c < "$T/grubenv" | tr -d ' ')" 1024 "grubenv is 1024 bytes"
check "$(head -c 89 "$T/grubenv" | tr '\n' '|')" '# GRUB Environment Block|alnasl_slot=A|alnasl_try=none|alnasl_tries=0|alnasl_failed=none|' "grubenv text"
check "$(tail -c +90 "$T/grubenv" | tr -d '#' | wc -c | tr -d ' ')" 0 "grubenv: only '#' after the text"

# --- bootscreen.sh: grub ----------------------------------------------------------------
mkdir -p "$T/r/boot/grub2" "$T/b/boot/grub2" "$T/b/EFI/BOOT"
printf 'set default=0\nset timeout=5\nmenuentry "x" {\n  echo Loading\n  linux /vmlinuz\n}\n' > "$T/r/boot/grub2/grub.cfg"
printf 'set timeout=0\nmenuentry "Alnasl" {\n  linux /vmlinuz\n}\n' > "$T/b/boot/grub2/grub.cfg"
out=$(ALNASL_NO_UBOOT_ENV=1 bash "$HERE/bootscreen.sh" "$T/r" "$T/b" 2>&1); rc=$?
check "$rc" 0 "bootscreen.sh exits 0"
if echo "$out" | grep -q 'grub can draw the picture: no (gfxterm/png not found); timeout only'; then ok "bootscreen: no gfxterm found, said so"; else bad "bootscreen: no gfxterm message"; fi
if echo "$out" | grep -q 'NOTE grub.cfg still has: echo Loading'; then ok "bootscreen: echo line noted"; else bad "bootscreen: echo note"; fi
check "$(sed -n '1,7p' "$T/r/boot/grub2/grub.cfg" | tr '\n' '|')" 'set default=0|set timeout=0||# Alnasl v6 boot screen: no menu.|set timeout_style=hidden||menuentry "x" {|' "bootscreen: timeout 0, plain block and a blank line in front of the menuentry"
check "$(grep -c 'Alnasl v6 boot screen' "$T/r/boot/grub2/grub.cfg")" 1 "bootscreen: block inserted once"
before=$(sum "$T/r/boot/grub2/grub.cfg"); ALNASL_NO_UBOOT_ENV=1 bash "$HERE/bootscreen.sh" "$T/r" "$T/b" >/dev/null 2>&1
check "$(sum "$T/r/boot/grub2/grub.cfg")" "$before" "bootscreen: idempotent"
# with the modules present: the picture block; a cfg with no timeout line gets one first
mkdir -p "$T/r/boot/grub2/arm64-efi"
for m in gfxterm png gfxterm_background; do : > "$T/r/boot/grub2/arm64-efi/$m.mod"; done
printf 'menuentry "x" {\n}\n' > "$T/b/boot/grub2/grub.cfg"
out=$(ALNASL_NO_UBOOT_ENV=1 bash "$HERE/bootscreen.sh" "$T/r" "$T/b" 2>&1)
check "$(sed -n '1,4p' "$T/b/boot/grub2/grub.cfg" | tr '\n' '|')" 'set timeout=0||# Alnasl v6 boot screen: no menu, no text, the same picture as every other stage.|set timeout_style=hidden|' "bootscreen: no timeout line, so one is put first; picture block follows"
if grep -q '^    background_image /boot/grub2/alnasl-splash.png$' "$T/b/boot/grub2/grub.cfg"; then ok "bootscreen: background_image line"; else bad "bootscreen: background_image line"; fi
check "$(tail -n 5 "$T/b/boot/grub2/grub.cfg" | head -n 3 | tr '\n' '|')" '  fi|fi||' "bootscreen: blank line between the block and the menuentry"
if echo "$out" | grep -q 'grub can draw the picture: modules in '; then ok "bootscreen: modules found"; else bad "bootscreen: modules message"; fi

# --- bootscreen: u-boot (uboot-env.exs) -------------------------------------------------
mkdir -p "$T/u"
{ head -c 3000 /dev/urandom | tr -d '\0'; printf '\0'
  printf 'arch=arm\0baudrate=115200\0board=rpi\0bootcmd=run distro_bootcmd\0bootdelay=2\0boot_targets=mmc0 usb0\0cpu=armv8\0fdtfile=x.dtb\0stderr=serial,vidconsole\0stdin=serial,usbkbd\0stdout=serial,vidconsole\0vendor=raspberrypi\0\0'
  printf 'tail junk\0'; } > "$T/u/u-boot-rpi4.bin"
exs "$HERE/uboot-env.exs" "$T/u" > "$T/u.out" 2>&1
check "$(wc -c < "$T/u/uboot.env" | tr -d ' ')" 16384 "uboot.env is 16384 bytes"
# the CRC32 of a body is in a gzip trailer: independent of the Elixir that wrote it
crc_hex() { tail -c +5 "$1" | gzip -c | tail -c 8 | head -c 4 | od -An -tx1 | tr -d ' \n'; }
check "$(head -c 4 "$T/u/uboot.env" | od -An -tx1 | tr -d ' \n')" "$(crc_hex "$T/u/uboot.env")" "uboot.env: CRC32 (little endian) of the rest"
check "$(tail -c +5 "$T/u/uboot.env" | tr '\0' '\n' | grep -v '^$' | tr '\n' ' ')" "arch=arm baudrate=115200 board=rpi bootcmd=run distro_bootcmd bootdelay=0 boot_targets=mmc0 usb0 cpu=armv8 fdtfile=x.dtb stderr=serial stdin=serial,usbkbd stdout=serial vendor=raspberrypi silent=1 " "uboot.env: defaults, four keys changed, order kept, silent appended"
if grep -q 'bootdelay: 2 -> 0' "$T/u.out" && grep -q 'silent: None -> 1' "$T/u.out"; then ok "uboot-env.exs: reports the changes"; else bad "uboot-env.exs: report"; fi
cp "$T/u/uboot.env" "$T/u/first.env"; rm "$T/u/u-boot-rpi4.bin"
exs "$HERE/uboot-env.exs" "$T/u" > "$T/u2.out" 2>&1
check "$(sum "$T/u/uboot.env")" "$(sum "$T/u/first.env")" "uboot.env: rerun from the existing file gives the same bytes"
if grep -q 'from the uboot.env already there' "$T/u2.out"; then ok "uboot-env.exs: reuses a valid uboot.env"; else bad "uboot-env.exs: reuse"; fi
printf 'garbage' > "$T/u/uboot.env"; exs "$HERE/uboot-env.exs" "$T/u" > "$T/u3.out" 2>&1
if grep -q 'bad CRC' "$T/u3.out" && grep -q 'no u-boot-rpi4.bin' "$T/u3.out"; then ok "uboot-env.exs: bad CRC and no binary: warned, nothing written"; else bad "uboot-env.exs: bad CRC path"; fi
# the whole of bootscreen.sh, u-boot included (staging copy, local elixir)
mkdir -p "$T/b2"; head -c 3000 /dev/urandom | tr -d '\0' > "$T/b2/u-boot-rpi4.bin"; printf '\0arch=arm\0bootcmd=x\0boot_targets=mmc0\0a1=1\0a2=2\0a3=3\0a4=4\0a5=5\0a6=6\0a7=7\0a8=8\0\0' >> "$T/b2/u-boot-rpi4.bin"
mkdir -p "$T/r2"
if [ -n "${UBOOT_ENV_ELIXIR:-}" ]; then
  bash "$HERE/bootscreen.sh" "$T/r2" "$T/b2" > "$T/bs.out" 2>&1
  check "$(wc -c < "$T/b2/uboot.env" 2>/dev/null | tr -d ' ')" 16384 "bootscreen.sh: uboot.env lands on the boot partition"
  if grep -q 'WARNING: no grub.cfg found' "$T/bs.out"; then ok "bootscreen.sh: no grub.cfg is a warning, not an error"; else bad "bootscreen.sh: no grub.cfg"; fi
fi

# --- make-release's index writer (release-index.exs) ---------------------------------------
mkdir -p "$T/rel"
A=$(rep a 64); B=$(rep b 64); C=$(rep c 64); D=$(rep d 64)
exs "$HERE/release-index.exs" "$T/rel" alnasl-system-v7.1.img.zst v7 7.1 https://example.org/dl/v7.1/ 1234 "$A" 5678 "$B" "" "first release" "" > "$T/ri.out" 2>&1
if grep -q '^index.json: 1 image(s): 7.1$' "$T/ri.out"; then ok "release-index.exs: first index"; else bad "release-index.exs: first index ($(cat "$T/ri.out"))"; fi
check "$(head -n 4 "$T/rel/index.json" | tr '\n' '|')" '{| "format": 1,| "images": [|  {|' "index.json layout (indent 1)"
check "$(head -n 1 "$T/rel/alnasl-system-v7.1.json")" '{' "the entry file is written too"
if grep -q '"min_from": null' "$T/rel/index.json"; then ok "min_from is null when empty"; else bad "min_from null"; fi
cp "$T/rel/index.json" "$T/old-index.json"
exs "$HERE/release-index.exs" "$T/rel" alnasl-system-v7.0.img.zst v7 7.0 https://example.org/dl/v7.0/ 1 "$C" 2 "$D" 7.0 "older, sorted first" "$T/old-index.json" > "$T/ri2.out" 2>&1
if grep -q '^index.json: 2 image(s): 7.0, 7.1$' "$T/ri2.out"; then ok "release-index.exs: merged and sorted by version"; else bad "release-index.exs: merge ($(cat "$T/ri2.out"))"; fi
cp "$T/rel/index.json" "$T/i1"
exs "$HERE/release-index.exs" "$T/rel" alnasl-system-v7.1.img.zst v7 7.1 https://example.org/dl/v7.1/ 9 "$A" 9 "$B" "" "again" "$T/i1" > "$T/ri3.out" 2>&1
if grep -q '^index.json: 2 image(s): 7.0, 7.1$' "$T/ri3.out"; then ok "release-index.exs: same version replaced, not duplicated"; else bad "release-index.exs: replace"; fi
exs "$HERE/release-index.exs" "$T/rel" alnasl-system-v7.1.img.zst v7 7.1 https://example.org/dl/v7.1/ 9 "$A" 9 "$B" "" "again" "$T/rel/index.json" > /dev/null 2>&1
cp "$T/rel/index.json" "$T/i2"
exs "$HERE/release-index.exs" "$T/rel" alnasl-system-v7.1.img.zst v7 7.1 https://example.org/dl/v7.1/ 9 "$A" 9 "$B" "" "again" "$T/i2" > /dev/null 2>&1
check "$(sum "$T/rel/index.json")" "$(sum "$T/i2")" "index.json: same inputs, same bytes (signature-stable)"


# --- the compact-screen CSS checks (test-compact-css.sh) -----------------------------------
if bash "$HERE/test-compact-css.sh" > "$T/css.out" 2>&1; then ok "test-compact-css.sh passes"; else bad "test-compact-css.sh ($(grep FAIL "$T/css.out" | head -n 2 | tr '\n' ' '))"; fi

# --- alnasl-cmdline-check (v7.4.2: the initrd gives up and restarts) -----------------------
CC="$HERE/../overlay/usr/local/sbin/alnasl-cmdline-check"
FIX="rd.timeout=90 rd.shell=0 rd.emergency=reboot"
cc() { ALNASL_CMDLINE="$T/cmdline" ALNASL_SYSTEMD_CFG="$T/systemd.cfg" bash "$CC"; }
printf '# GRUB Environment Block\nsystemd_cmdline=net.ifnames=0 quiet\n' > "$T/systemd.cfg"
echo "root=PARTUUID=416c6e73-02 rw quiet" > "$T/cmdline"
out=$(cc); rc=$?
check "$rc" 0 "cmdline-check exits 0 when the options are missing"
case $out in *"<3>alnasl-cmdline-check: this boot's kernel command line lacks $FIX"*) ok "cmdline-check: an error-priority line names what the running kernel lacks" ;; *) bad "cmdline-check error line ($out)" ;; esac
check "$(sed -n 2p "$T/systemd.cfg")" "systemd_cmdline=net.ifnames=0 quiet $FIX" "cmdline-check appends the missing options to systemd_cmdline"
check "$(sed -n 1p "$T/systemd.cfg")" "# GRUB Environment Block" "cmdline-check keeps the environment block header"
cp "$T/systemd.cfg" "$T/after1"; cc > /dev/null
check "$(sum "$T/systemd.cfg")" "$(sum "$T/after1")" "cmdline-check: a second run changes nothing"
printf '# GRUB Environment Block\nsystemd_cmdline=a rd.timeout=90 b\n' > "$T/systemd.cfg"; cc > /dev/null
check "$(sed -n 2p "$T/systemd.cfg")" "systemd_cmdline=a rd.timeout=90 b rd.shell=0 rd.emergency=reboot" "cmdline-check adds only what is missing"
printf '# GRUB Environment Block\nsystemd_cmdline=a rd.timeout=900 b\n' > "$T/systemd.cfg"; cc > /dev/null
case " $(sed -n 2p "$T/systemd.cfg") " in *" rd.timeout=90 "*) ok "cmdline-check matches whole words (rd.timeout=900 is not rd.timeout=90)" ;; *) bad "cmdline-check took rd.timeout=900 for rd.timeout=90" ;; esac
echo "BOOT_IMAGE=x $FIX" > "$T/cmdline"; printf '# GRUB Environment Block\nsystemd_cmdline=q %s\n' "$FIX" > "$T/systemd.cfg"
out=$(cc)
case $out in *"<3>"*) bad "cmdline-check reports an error with everything in place ($out)" ;; *) ok "cmdline-check: everything in place, no error" ;; esac
rm -f "$T/systemd.cfg"; out=$(cc); rc=$?
case $out in *"<3>"*"is missing"*) check "$rc$( [ -e "$T/systemd.cfg" ] && echo made)" 0 "cmdline-check: no systemd.cfg is reported, not made" ;; *) bad "cmdline-check without systemd.cfg ($out)" ;; esac
for f in "$HERE/grub-ab.cfg" "$HERE/assemble.sh" "$HERE/verify.sh" "$CC"; do
  grep -q -F "$FIX" "$f" && ok "$(basename "$f") names the same option list" || bad "$(basename "$f") does not have the option list '$FIX'"
done
# --- alnasl-bootdiag (v7.8: the boot diagnostics file on the boot partition) ---------------
BD="$HERE/../overlay/usr/local/sbin/alnasl-bootdiag"
bd() { ALNASL_BOOTDIAG_OUT="$T/alnasl-boot.txt" ALNASL_BOOTDIAG_CMDLINE="$T/bd-cmdline" ALNASL_BOOTDIAG_GRUBENV="$T/bd-grubenv" \
  ALNASL_BOOTDIAG_RELEASE="$T/bd-release" ALNASL_BOOTDIAG_BOOTID="$T/bd-bootid" ALNASL_BOOTDIAG_JOURNAL="$T/bd-journal" bash "$BD"; }
echo "console=ttyS0,115200n8 root=PARTUUID=416c6e73-03 rw alnasl.slot=B wifi.psk=hunter2 alnasl.pin=123456 rd.timeout=90 quiet" > "$T/bd-cmdline"
printf '# GRUB Environment Block\nalnasl_slot=A\nalnasl_try=B\nalnasl_tries=2\nalnasl_failed=none\n' > "$T/bd-grubenv"
printf 'ALNASL_TRAIN=v7\nALNASL_VERSION=7.4.2\n' > "$T/bd-release"
echo "0b1f9c3a-1111-2222-3333-444455556666" > "$T/bd-bootid"
printf '[ 12.3] systemd[1]: Failed to start Something.\n[ 13.0] wpa_supplicant[88]: psk=deadbeef rejected\n[ 14.0] kernel: mmc0: Timeout waiting for hardware cmd interrupt\n[ 15.0] alnasl[5]: PIN 123456 wrong\n' > "$T/bd-journal"
bd > "$T/bd.out"; rc=$?
check "$rc" 0 "bootdiag exits 0"
[ -f "$T/alnasl-boot.txt" ] && ok "bootdiag: writes the file" || bad "bootdiag: no file"
[ ! -e "$T/alnasl-boot.txt.new" ] && ok "bootdiag: no temporary file left" || bad "bootdiag: temp file left"
for want in "boot id     0b1f9c3a-1111-2222-3333-444455556666" "slot        B (kernel command line)" "image       train v7 version 7.4.2" \
            "grubenv     alnasl_slot=A alnasl_try=B alnasl_tries=2 alnasl_failed=none" "Failed to start Something" "mmc0: Timeout"; do
  grep -q -F -- "$want" "$T/alnasl-boot.txt" && ok "bootdiag: has '$want'" || bad "bootdiag: lacks '$want'"
done
if tail -n +2 "$T/alnasl-boot.txt" | grep -q -i -E 'hunter2|deadbeef|123456|psk|pin'; then bad "bootdiag: a secret or a secret-looking word is in the file"; else ok "bootdiag: no Wi-Fi key, PIN or secret-named word in the file"; fi
grep -q 'rd.timeout=90' "$T/alnasl-boot.txt" && ok "bootdiag: harmless command line words stay" || bad "bootdiag: command line words lost"
: > "$T/bd-journal"; bd > /dev/null
grep -q 'none (or the previous boot' "$T/alnasl-boot.txt" && ok "bootdiag: no journal lines is said, not hidden" || bad "bootdiag: empty journal"
rm -f "$T/bd-grubenv" "$T/bd-release"; bd > /dev/null; rc=$?
check "$rc" 0 "bootdiag exits 0 with no grubenv and no release file"
ALNASL_BOOTDIAG_OUT="$T/nodir/alnasl-boot.txt" bash "$BD" > /dev/null 2>&1; check "$?" 0 "bootdiag exits 0 when the boot partition is not there"
if [ "$(wc -c < "$T/alnasl-boot.txt")" -lt 4096 ]; then ok "bootdiag: a small file"; else bad "bootdiag: file is large"; fi

# --- the first boot's one progress bar and the status line (static checks) ---------------------
MJ="$HERE/../overlay/usr/share/alnasl/splash/messages.json"
for st in firstboot-1 firstboot-2 firstboot-3; do
  if node -e 'const m=JSON.parse(require("fs").readFileSync(process.argv[1]));process.exit(m.states[process.argv[2]].bar===true?0:1)' "$MJ" "$st" 2>/dev/null; then ok "messages.json: $st has the progress bar"; else bad "messages.json: $st has no progress bar (or no node)"; fi
done
grep -q '^  @bar .*"firstboot-1", "firstboot-2", "firstboot-3"' "$HERE/render-splash.exs" && ok "render-splash.exs: the same three first-boot states have the bar" || bad "render-splash.exs @bar differs from messages.json"
KL="$HERE/../overlay/usr/local/sbin/alnasl-kiosk-load"
bash -n "$KL" && ok "alnasl-kiosk-load: bash -n" || bad "alnasl-kiosk-load: bash -n"
# the bar's arithmetic: first boot 15-95 %, otherwise 0-100 %
for c in "0 15 80 0 15" "50 15 80 50 55" "99 15 80 99 94" "100 15 80 100 95" "37 0 100 37 37"; do
  set -- $c; got=$(( $2 + $1 * $3 / 100 )); [ "$1" = 100 ] || [ "$got" = "$5" ] && ok "bar: $1 % of the unpacking at base $2 span $3 is $got" || bad "bar maths $c ($got)"
done
grep -q 'BASE + pct \* SPAN / 100' "$KL" && ok "alnasl-kiosk-load: uses that arithmetic" || bad "alnasl-kiosk-load: arithmetic line changed"
grep -q 'alnasl-splash --progress 5' "$HERE/../overlay/usr/local/sbin/alnasl-firstboot" && ok "alnasl-firstboot: the name is the first 5 %" || bad "alnasl-firstboot: no progress"
# v7.5: touch smoothing and live calibration. Sources only (no Pi, no dtc here): every stylus overlay carries the
# debounce lines, the kiosk image has xinput, the setup page has Keep/Undo and both languages have the strings.
for d in alnasl-waveshare35a.dts.in alnasl-waveshare32b.dts.in alnasl-xpt2046.dts; do
  f="$HERE/../module/$d"
  grep -q 'ti,debounce-max = /bits/ 16 <10>;' "$f" && grep -q 'ti,debounce-tol' "$f" && grep -q 'ti,settle-delay-usec' "$f" && grep -q 'ti,keep-vref-on;' "$f" \
    && ok "$d: the stylus is debounced (average, tolerance, settle)" || bad "$d: no debounce lines"
done
grep -q ' xinput ' "$HERE/../kiosk/Dockerfile" && ok "kiosk image installs xinput (live calibration)" || bad "kiosk Dockerfile lacks xinput"
APPJS="$HERE/../overlay/usr/local/share/alnasl-setup/www/app.js"
for k in touch_try touch_keep touch_undo touch_kept touch_undone touch_src_trying; do
  [ "$(grep -c "^    $k:\|[ ,]$k: " "$APPJS")" -ge 2 ] && ok "app.js: $k in English and Dutch" || bad "app.js: $k is not in both languages"
done
grep -q '/api/touch/keep' "$APPJS" && grep -q '/api/touch/undo' "$APPJS" && grep -q 'id: "touch-keep"' "$APPJS" && ok "calibration page: Keep and Undo" || bad "calibration page lacks Keep/Undo"
grep -q 'TGT = \[\[0.15, 0.15\], \[0.85, 0.15\], \[0.85, 0.85\], \[0.15, 0.85\], \[0.5, 0.5\]\]' "$APPJS" && ok "calibration page: five targets" || bad "calibration page: not five targets"
grep -q '\.calib-btn { flex: 1; min-height: 44px' "$HERE/../overlay/usr/local/share/alnasl-setup/www/app.css" && grep -q 'width: 48px; height: 48px' "$HERE/../overlay/usr/local/share/alnasl-setup/www/app.css" && ok "calibration page: targets 48 px, buttons 44 px" || bad "calibration page: target/button size"
if grep -l $'\r' "$APPJS" "$HERE/../overlay/usr/local/share/alnasl-setup/www/app.css" "$HERE/../kiosk/Dockerfile" "$HERE"/../module/*.dts* >/dev/null 2>&1; then bad "CRLF in a touch file"; else ok "touch files are LF"; fi
if command -v node >/dev/null; then node --check "$APPJS" && ok "node --check app.js" || bad "node --check app.js"; fi
for js in touch.js statusline.js bg.js; do
  if command -v node >/dev/null; then node --check "$HERE/../kiosk/ext/$js" && ok "node --check $js" || bad "node --check $js"; fi
done

# --- alnasl-memlog (v7.7.3): boot line, samples, rotation at the cap, a stop line on TERM -----------------------------
ML="$HERE/../overlay/usr/local/sbin/alnasl-memlog"
bash -n "$ML" && ok "alnasl-memlog: bash -n" || bad "alnasl-memlog: bash -n"
mkdir -p "$T/mem"
printf 'MemTotal:  948000 kB\nMemFree:  40000 kB\nMemAvailable:  300000 kB\nShmem:  81920 kB\nSwapTotal:  474000 kB\nSwapFree:  350000 kB\n' > "$T/meminfo"
ALNASL_MEMLOG_DIR="$T/mem" ALNASL_MEMLOG_MEMINFO="$T/meminfo" ALNASL_MEMLOG_COUNT=3 ALNASL_MEMLOG_EVERY=0 bash "$ML"
check "$(grep -c ' boot ' "$T/mem/mem.log")/$(grep -c ' up ' "$T/mem/mem.log")" "1/3" "alnasl-memlog: one boot line, three samples"
grep -q 'avail 292M free 39M shmem 80M swap 121/462M' "$T/mem/mem.log" && ok "alnasl-memlog: available, free, shmem, swap used/total in MB" || bad "alnasl-memlog line: $(tail -n 1 "$T/mem/mem.log")"
ALNASL_MEMLOG_DIR="$T/mem" ALNASL_MEMLOG_MEMINFO="$T/meminfo" ALNASL_MEMLOG_COUNT=40 ALNASL_MEMLOG_EVERY=0 ALNASL_MEMLOG_MAX=2000 bash "$ML"
[ -f "$T/mem/mem.log.1" ] && [ "$(stat -c %s "$T/mem/mem.log")" -lt 2400 ] && [ "$(stat -c %s "$T/mem/mem.log.1")" -lt 2400 ] \
  && ok "alnasl-memlog: rotates at the cap, two files, neither much past it" || bad "alnasl-memlog rotation ($(ls -l "$T/mem" | tr '\n' ' '))"
ALNASL_MEMLOG_DIR="$T/mem" ALNASL_MEMLOG_MEMINFO="$T/meminfo" ALNASL_MEMLOG_EVERY=30 bash "$ML" & mlp=$!
for _ in $(seq 1 50); do grep -q ' up ' <(tail -n 1 "$T/mem/mem.log") && break; sleep 0.1; done
kill -TERM $mlp; wait $mlp 2>/dev/null
tail -n 1 "$T/mem/mem.log" | grep -q ' stopped (asked to' && ok "alnasl-memlog: a stop leaves a 'stopped' line (a boot without one ended unasked)" || bad "alnasl-memlog: no stopped line ($(tail -n 1 "$T/mem/mem.log"))"

# --- the kiosk leaves an idle menu server alone (v7.7.4) -------------------------------------------------------------
grep -q -- '-v /run/alnasl-screen:/opt/kiosk-ext/live:ro ' "$HERE/../overlay/usr/local/sbin/alnasl-kiosk" && grep -q '^RUN mkdir -p /opt/kiosk-ext/live$' "$HERE/../kiosk/Dockerfile" \
  && grep -q 'load-extension=/opt/kiosk-ext' "$HERE/../kiosk/kiosk.sh" && ok "alnasl-kiosk mounts the box's screen state as the extension's live/, read-only" || bad "alnasl-kiosk: no live/ mount"
grep -q 'if ! menu_open || curl .*"\$BASE/healthz"; then' "$HERE/../kiosk/kiosk.sh" && ok "kiosk watchdog: asks the menu server only while a menu page is open" || bad "kiosk watchdog probes an idle menu server"

# --- alnasl-netwatch (v7.7.4): when it starts the hotspot's daemon, and what it leaves for it and the kiosk ---------
NW="$HERE/../overlay/usr/local/sbin/alnasl-netwatch"
bash -n "$NW" && ok "alnasl-netwatch: bash -n" || bad "alnasl-netwatch: bash -n"
N="$T/nw"; mkdir -p "$N/bin"
cat > "$N/bin/ip" <<'EOT'
#!/bin/sh
for a in "$@"; do case "$prev" in dev) d=$a ;; esac; prev=$a; done
[ -f "$NWF/addr-$d" ] && echo "2: $d    inet $(cat "$NWF/addr-$d")/24 brd 0.0.0.0 scope global $d"
exit 0
EOT
cat > "$N/bin/wpa_cli" <<'EOT'
#!/bin/sh
[ -f "$NWF/wpa" ] && cat "$NWF/wpa"
exit 0
EOT
cat > "$N/bin/systemctl" <<'EOT'
#!/bin/sh
echo "$*" >> "$NWF/systemctl.log"
case "$1 $2" in
  "show -p") cat "$NWF/unit-state" 2>/dev/null || echo inactive ;;
  "is-enabled -q") [ ! -f "$NWF/unit-disabled" ] ;;
  "is-failed -q") [ -f "$NWF/failed-$3" ] ;;
  *) exit 0 ;;
esac
EOT
cat > "$N/bin/timeout" <<'EOT'
#!/bin/sh
shift; exec "$@"
EOT
chmod +x "$N/bin"/*
nwroot() { # a fresh fake box with a wlan0 and no network
  rm -rf "$N/root" "$N/f"; mkdir -p "$N/root/sys/class/net/wlan0" "$N/root/proc" "$N/root/etc/alnasl" "$N/root/var/lib/alnasl-setup" "$N/f"
  echo "123.45 400.00" > "$N/root/proc/uptime"
  echo "root=/dev/x alnasl.slot=B rootwait" > "$N/root/proc/cmdline"
  printf 'ALNASL_TRAIN=v7\nALNASL_VERSION=7.7.4\n' > "$N/root/etc/alnasl/image-release"
  : > "$N/f/systemctl.log"
}
nw() { NWF="$N/f" PATH="$N/bin:$PATH" ALNASL_NETWATCH_ROOT="$N/root" ALNASL_NETWATCH_EVERY=0 ALNASL_NETWATCH_COUNT="$1" bash "$NW" > "$N/out" 2>&1; }
started() { grep -c -x 'start --no-block alnasl-hotspot.service' "$N/f/systemctl.log"; }
HR() { echo "$N/root/run/alnasl-hotspot"; }
eth() { mkdir -p "$N/root/sys/class/net/eth0"; echo "$1" > "$N/root/sys/class/net/eth0/carrier"; echo "$2" > "$N/f/addr-eth0"; }

nwroot; nw 1
check "$(started)" 0 "netwatch: one look without a network starts nothing (a DHCP renewal is not a lost network)"
nwroot; nw 2
check "$(started)" 1 "netwatch: no network twice running starts the hotspot's daemon"
check "$(cat "$(HR)/lost-since")/$(cat "$(HR)/watch")" "123/123" "netwatch: lost-since and its heartbeat, seconds since boot"
[ ! -e "$(HR)/had-network" ] && ok "netwatch: no had-network without ever a network (first boot keeps its 60 s)" || bad "netwatch: had-network without a network"
nwroot; eth 1 192.168.1.20; nw 3
check "$(started)" 0 "netwatch: on Ethernet nothing is started"
[ -e "$(HR)/had-network" ] && [ ! -e "$(HR)/lost-since" ] && ok "netwatch: had-network noted, no lost-since" || bad "netwatch: marks on Ethernet"
check "$(tr '\n' ' ' < "$N/root/run/alnasl-screen/box")" "slot=B version=7.7.4 ip=192.168.1.20 lang=en kbd=be " "netwatch: the kiosk's box file"
echo '{"lang": "nl", "theme": "dark"}' > "$N/root/var/lib/alnasl-setup/state.json"; printf 'KBD_ID="fr"\nKBD_LAYOUT="fr"\n' > "$N/root/etc/alnasl/keyboard.conf"; nw 1
check "$(tr '\n' ' ' < "$N/root/run/alnasl-screen/box")" "slot=B version=7.7.4 ip=192.168.1.20 lang=nl kbd=fr " "netwatch: language and keyboard follow the settings"
nwroot; eth 0 192.168.1.20; nw 2
check "$(started)" 1 "netwatch: an address without carrier is no network"
nwroot; echo "wpa_state=COMPLETED" > "$N/f/wpa"; echo 192.168.1.77 > "$N/f/addr-wlan0"; nw 3
check "$(started)" 0 "netwatch: a Wi-Fi client is a network"
nwroot; echo "wpa_state=COMPLETED" > "$N/f/wpa"; echo 10.42.0.1 > "$N/f/addr-wlan0"; nw 2
check "$(started)" 1 "netwatch: the hotspot's own address is not a network"
nwroot; echo "wpa_state=SCANNING" > "$N/f/wpa"; echo 192.168.1.77 > "$N/f/addr-wlan0"; nw 2
check "$(started)" 1 "netwatch: an address without an association is no network"
nwroot; rmdir "$N/root/sys/class/net/wlan0"; nw 4
check "$(started)" 0 "netwatch: no wlan0, nothing to start"
nwroot; mkdir -p "$(HR)"; : > "$(HR)/disabled"; nw 4
check "$(started)" 0 "netwatch: HOTSPOT=off is left alone"
nwroot; : > "$N/f/unit-disabled"; nw 4
check "$(started)" 0 "netwatch: a unit disabled on purpose is left alone"
for s in active activating deactivating; do
  nwroot; echo $s > "$N/f/unit-state"; nw 3
  check "$(started)" 0 "netwatch: a daemon that is $s is not started again"
done
nwroot; echo failed > "$N/f/unit-state"; : > "$N/f/failed-alnasl-hotspot.service"; nw 2
grep -q -x 'reset-failed alnasl-hotspot.service' "$N/f/systemctl.log" && [ "$(started)" = 1 ] && ok "netwatch: a failed daemon is reset and started: the net is never given up" || bad "netwatch: failed daemon ($(tr '\n' ';' < "$N/f/systemctl.log"))"
for m in start radio active; do
  nwroot; eth 1 192.168.1.20; mkdir -p "$(HR)"; : > "$(HR)/$m"; nw 1
  check "$(started)" 1 "netwatch: the '$m' mark starts the daemon, network or not"
done
nwroot; eth 1 192.168.1.20; : > "$N/root/var/lib/alnasl-setup/arkab-join.pending"; nw 1
check "$(started)" 1 "netwatch: a waiting Arkab join link and a network start the daemon"
nwroot; echo 5 > "$N/root/proc/uptime"; mkdir -p "$(HR)"; echo 3 > "$(HR)/lost-since"; nw 1
check "$(cat "$(HR)/lost-since")" 3 "netwatch: the first moment the network was gone is kept"
nwroot; : > "$N/f/failed-alnasl-setup.socket"; eth 1 192.168.1.20; nw 1
grep -q -x 'start --no-block alnasl-setup.socket' "$N/f/systemctl.log" && ok "netwatch: a failed setup socket is mended" || bad "netwatch: failed setup socket not mended"
nwroot; eth 1 192.168.1.20; mkdir -p "$N/root/run" "$N/root/sys/class/hwmon/hwmon0"
echo "failed: /dev/mmcblk0p4" > "$N/root/run/alnasl-data-failed"
echo "rpi_volt" > "$N/root/sys/class/hwmon/hwmon0/name"
echo "1" > "$N/root/sys/class/hwmon/hwmon0/in0_lcrit_alarm"
nw 1
grep -q '^alerts=data_failed,undervoltage$' "$N/root/run/alnasl-screen/box" && ok "netwatch: publishes live hardware/data alerts when active" || bad "netwatch: alerts line missing ($(cat "$N/root/run/alnasl-screen/box"))"

# --- tournament freeze (alnasl-os-update) and boot-partition time/hostname setup (alnasl-time-setup) ----------------
OU="$HERE/../overlay/usr/local/sbin/alnasl-os-update"
bash -n "$OU" && ok "alnasl-os-update: bash -n" || bad "alnasl-os-update: bash -n"
mkdir -p "$T/ou"
: > "$T/ou/frozen"
ALNASL_OS_UPDATE_DIR="$T/ou" ALNASL_UPDATES_FROZEN="$T/ou/frozen" bash "$OU" > "$T/ou.out" 2>&1; rc=$?
check "$rc" 0 "alnasl-os-update: exits 0 when tournament freeze is active"
grep -q 'tournament freeze active' "$T/ou/last-result" && ok "alnasl-os-update: records skipped tournament freeze" || bad "alnasl-os-update: missing freeze note ($(cat "$T/ou/last-result" 2>/dev/null))"

TSU="$HERE/../overlay/usr/local/sbin/alnasl-time-setup"
bash -n "$TSU" && ok "alnasl-time-setup: bash -n" || bad "alnasl-time-setup: bash -n"
mkdir -p "$T/tsu/zoneinfo/Europe"
: > "$T/tsu/zoneinfo/Europe/Brussels"
printf 'TIMEZONE=Europe/Brussels\r\nNTP=192.168.1.1, 10.0.0.5\r\n' > "$T/tsu/alnasl-ntp.txt"
printf '# hall box\r\nAlnasl-Hall-2\r\n' > "$T/tsu/alnasl-hostname.txt"
ALNASL_NTP_TXT="$T/tsu/alnasl-ntp.txt" ALNASL_HOSTNAME_TXT="$T/tsu/alnasl-hostname.txt" \
  ALNASL_TIMESYNC_CONF="$T/tsu/alnasl.conf" ALNASL_TZ_STATE="$T/tsu/timezone" \
  ALNASL_HOSTNAME_FILE="$T/tsu/hostname" ALNASL_ZONEINFO_DIR="$T/tsu/zoneinfo" \
  ALNASL_LOCALTIME="$T/tsu/localtime" bash "$TSU" > "$T/tsu.out" 2>&1; rc=$?
check "$rc" 0 "alnasl-time-setup: exits 0"
[ ! -e "$T/tsu/alnasl-ntp.txt" ] && [ ! -e "$T/tsu/alnasl-hostname.txt" ] && ok "alnasl-time-setup: removes boot files after applying" || bad "alnasl-time-setup: boot files left behind"
grep -q '^NTP=192.168.1.1 10.0.0.5$' "$T/tsu/alnasl.conf" && ok "alnasl-time-setup: writes timesyncd NTP drop-in" || bad "alnasl-time-setup: bad timesyncd conf"
check "$(cat "$T/tsu/timezone")" "Europe/Brussels" "alnasl-time-setup: persists timezone"
check "$(cat "$T/tsu/hostname")" "alnasl-hall-2" "alnasl-time-setup: applies lowercase hostname"

# --- alnasl-tailscale ssh-pref (v7.7.4): the saved SSH preference follows the running image ------------------------
TSS="$HERE/../overlay/usr/local/sbin/alnasl-tailscale"
bash -n "$TSS" && ok "alnasl-tailscale: bash -n" || bad "alnasl-tailscale: bash -n"
S="$T/ts"; mkdir -p "$S/dir"
cat > "$S/tailscale" <<'EOT'
#!/bin/sh
case "$1" in
  status) st=$(head -n 1 "$TSF/states"); [ "$(wc -l < "$TSF/states")" -gt 1 ] && sed -i 1d "$TSF/states"
          [ -n "$st" ] && printf '{\n  "Version": "1.104.7",\n  "BackendState": "%s",\n  "AuthURL": ""\n}\n' "$st" ;;
  *) echo "$*" >> "$TSF/calls"; [ ! -f "$TSF/set-fails" ] ;;
esac
EOT
chmod +x "$S/tailscale"
sshpref() { # states... ; $DBGFLAG: a debug image's flag file
  : > "$S/calls"; printf '%s\n' "$@" > "$S/states"
  TSF="$S" PATH="$N/bin:$PATH" ALNASL_TS_DIR="$S/dir" ALNASL_TS_BIN="$S/tailscale" ALNASL_TS_DEBUG_FLAG="$S/debug-ssh" ALNASL_TS_TRIES=5 ALNASL_TS_EVERY=0 bash "$TSS" ssh-pref > "$S/out" 2>&1
}
calls() { tr '\n' ';' < "$S/calls"; }
rm -f "$S/dir/enabled" "$S/debug-ssh" "$S/set-fails"
sshpref Running; check "$?/$(calls)" "0/" "ssh-pref: not opted in: nothing is asked or set"
: > "$S/dir/enabled"
for st in Running Starting Stopped NeedsMachineAuth; do
  sshpref $st; check "$?/$(calls)" "0/set --ssh=true;" "ssh-pref, normal image, $st: Tailscale SSH on, that one preference only"
done
: > "$S/debug-ssh"; sshpref Running; check "$?/$(calls)" "0/set --ssh=false;" "ssh-pref, debug image: Tailscale SSH off"
rm -f "$S/debug-ssh"
sshpref "" NoState Running; check "$?/$(calls)" "0/set --ssh=true;" "ssh-pref: waits for tailscaled to get there"
sshpref NeedsLogin; check "$?/$(calls)" "0/" "ssh-pref: a node that is not logged in is left alone"
sshpref ""; check "$?/$(calls)" "0/" "ssh-pref: a tailscaled that never answers: gives up, succeeds"
: > "$S/set-fails"; sshpref Running; check "$?/$(grep -c . "$S/calls")" "0/5" "ssh-pref: a set that fails is tried again, and never fails the unit"
rm -f "$S/set-fails"
OVU="$HERE/../overlay/etc/systemd/system"
grep -q -x 'ExecStartPost=-/usr/bin/systemctl start --no-block alnasl-tailscale-ssh.service' "$OVU/alnasl-tailscale.service" \
  && grep -q -x 'ConditionPathExists=/var/lib/alnasl-tailscale/enabled' "$OVU/alnasl-tailscale-ssh.service" && ! grep -q '^\[Install\]' "$OVU/alnasl-tailscale-ssh.service" \
  && ok "every start of tailscaled asks for the preference without waiting; opted-in boxes only; nothing else starts it" || bad "alnasl-tailscale-ssh unit wiring"

echo
if [ $fails -eq 0 ]; then echo "all scripts checks passed"; else echo "$fails failed"; fi
exit $((fails > 0))
