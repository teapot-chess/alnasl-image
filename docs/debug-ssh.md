# Debug SSH images (v7.4)

Since v6 an Alnasl box has no remote login at all. That is right for a hall, and useless for a box on a test
bench that will not show up on the network: nothing to ask it what it is doing. `build.ps1 -DebugSsh` builds
the one exception, for testing only.

## What the switch does

- `openssh-server` stays in the image (a normal build removes it), `sshd.service` and `sshd-keygen.service` are
  enabled. Host keys are made on the box at its first start, never baked into the image.
- `/etc/ssh/sshd_config` starts with: `PermitRootLogin prohibit-password`, `PasswordAuthentication no`,
  `KbdInteractiveAuthentication no`, `AuthenticationMethods publickey`. sshd keeps the first value it reads,
  so the stock lines below cannot loosen them.
- `/root/.ssh/authorized_keys` is exactly `scripts/debug-ssh.pub` (`alnasl-debug-image`, ed25519). The private
  half lives on the PC that built it, as `~/.ssh/alnasl_debug`, and never in this repository or the image.
- `/etc/alnasl/debug-ssh` is the flag `alnasl-firewall` reads: with it, tcp/22 is accepted on Ethernet (`-i e+`)
  and Wi-Fi (`-i wlan+`), and (v7.7.3) on `tailscale0` while remote access is on. Until 7.7.2 the rule had no
  interface at all (docker's bridges included). The rules come after the setup hotspot's wlan0 DROP, so phones on
  the hotspot still get nothing.
- (v7.7.3) In a debug image `alnasl-tailscale` runs `tailscale up --ssh=false`: tailscaled would otherwise answer
  port 22 of the tailnet address itself (Tailscale SSH), and the tailnet's SSH ACL would decide instead of the
  debug key. Every other image keeps Tailscale SSH (docs/remote-access.md).
- (v7.7.4) The same is said again with `tailscale set` after every start of tailscaled, because the preference is
  saved on the data partition and outlives the image: updating a debug box to a normal image turns Tailscale SSH
  back on at its first boot (before 7.7.4 it stayed off, with sshd gone too), and the other way round turns it off.
- `/etc/alnasl/image-release` gets `DEBUG_SSH=1`. `ALNASL_VERSION` stays a plain version (the updater parses
  it); the file name says the rest: copy it as `photon-alnasl-v7.4-spi-debugssh.img.xz` or similar.
- `verify.sh` prints a loud DEBUG SSH IMAGE banner and checks the opposite of a normal build: sshd enabled, the
  effective sshd configuration (`sshd -T`), the exact key, 22 open for every role and not from the hotspot.

Log in: `ssh -i ~/.ssh/alnasl_debug root@<the box's address>`.

## A box that is not on your bench (v7.7.3)

Over the tailnet: someone at the box presses Settings > Remote access > Start and the box shows a login link (QR and
text). Whoever opens that link and logs in decides whose tailnet the box joins: no auth key is ever in an image.
Once it shows Connected, `ssh -i ~/.ssh/alnasl_debug root@<its 100.x address>` reaches this image's sshd on
`tailscale0`, provided the tailnet's access rules let your device reach the box on tcp/22 (Tailscale's default
policy lets every device of a tailnet reach every other; a box shared to you from another tailnet follows that
tailnet's rules).

Getting a debug image onto a box that has none means writing the card. A debug image is never in the public release
index, and a box only installs signed images from an index. Writing the card replaces everything on it,
the data partition too: Alnasl's database, the Wi-Fi, the PIN, the role, remote access. The box starts as new.
Best: a second card for the debug image, so the box's own card stays as it is and goes back in afterwards.

Back to normal: the box's own card, a reflash with the normal image, or simply the next release. The nightly
update installs the next version of the train into the other slot; sshd, the key and the flag go with the debug
slot. A normal image of the SAME version is not installed (an update must be newer), so build the debug image of
the version that is about to be followed. The debug slot stays on the card as the fallback until the update after
that overwrites it.

Without any reflash: every normal image since 7.5 has Tailscale SSH (7.7.4 and later also after an update from a
debug image). Remote access > Start, and the login link
opened and approved by the person who wants to get in makes the box that person's machine in their tailnet:
`tailscale ssh root@<box>` then works with Tailscale's own checks, and Leave undoes all of it.

## Debug to debug over the air: the debug index (v7.7.6)

A box that already runs a debug image takes the next debug image as a normal system update, from its own index:

- `build.ps1 -DebugSsh -Publish -Version 7.7.x` builds the image, stops if `verify.log` has a FAIL, cuts the update
  (`make-release.sh`), signs the image and `index.json` with `-SignKey` (default
  `~/.alnasl-signing/alnasl-update.key`, checked against the image's `update-key.pub`), and replaces the files of
  the GitHub prerelease `debug-index` (made the first time). Older debug images there are deleted.
- Every debug image from 7.7.6 on has `/etc/alnasl/update.conf` with
  `INDEX_URL=https://github.com/teapot-chess/alnasl-image/releases/download/debug-index/index.json`. The box checks
  that index at night and from Settings like any other: nothing to type. An address set in Settings > System
  updates still comes first.
- A debug image before 7.7.6 has no `update.conf`: set that address once in Settings, then search and install.
- Back to a normal image: set the address to the public index
  (`https://github.com/teapot-chess/alnasl-image/releases/download/index/index.json`) and install the next public
  release, or reflash. The normal image has no `update.conf`, so the box stays on the public index after that.
- A normal box never sees the debug index unless someone types its address into Settings. The files are public
  (the repository is), and they only let in the debug key.

`verify.sh` checks both sides: a debug image points at the debug index, a normal image has no `update.conf`.

## Never ship it

`build.ps1 -Release -DebugSsh` stops before it starts. `assemble.sh` refuses `ALNASL_DEBUG_SSH=1` with
`ALNASL_RELEASE=1`, and `verify.sh` fails such an image. A system update to a normal image replaces the slot,
and with it sshd, the key and the flag; the data partition never held any of them.

## In het kort (NL)

`build.ps1 -DebugSsh` maakt een testimage waarop je als root kunt inloggen met de debugsleutel, en alleen
daarmee: geen wachtwoord, geen andere sleutel. Poort 22 staat open op Ethernet en Wi-Fi, niet op de
setup-hotspot; via Tailscale ook, zolang externe toegang aan staat (dan antwoordt deze sshd op poort 22, niet Tailscale SSH). Het image draagt `DEBUG_SSH=1` in `/etc/alnasl/image-release`. Inloggen doe je met
`ssh -i ~/.ssh/alnasl_debug root@<adres van de kast>`. Zo'n image lever je nooit uit: een `-Release`-build
weigert de schakelaar, en assemble.sh en verify.sh weigeren hem ook.
