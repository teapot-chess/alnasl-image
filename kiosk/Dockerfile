# The kiosk: Chromium full screen on the HDMI output of the hall box, shown by
# cage (a one-window Wayland compositor). If cage cannot start on a given
# GPU/driver, kiosk.sh falls back to a bare X server on the framebuffer.
# v5: external-page Back bar in the extension, X is the default path (cage only behind a watchdog), modesetting driver.
# v4: managed policies (no password/autofill/translate/sign-in prompts), wlr-randr + kiosk-res (resolution), OSK extension.
# v2: matchbox (a tiny window manager) so the X fallback really goes full screen;
# /opt/kiosk-ext is the corner menu button extension.
# Software rendering throughout: the image's kernel has no v3d driver.
FROM --platform=linux/arm64 debian:bookworm-slim

ENV DEBIAN_FRONTEND=noninteractive
RUN apt-get update \
 && apt-get install -y --no-install-recommends \
      cage chromium seatd wlr-randr \
      libgl1-mesa-dri libegl1 libgles2 mesa-utils-bin libgbm1 \
      xserver-xorg-core xserver-xorg-video-fbdev xserver-xorg-input-libinput xinput xinit x11-xserver-utils matchbox-window-manager \
      libinput-bin udev xkb-data fonts-dejavu-core fonts-noto-color-emoji \
      procps curl ca-certificates \
 && rm -rf /var/lib/apt/lists/* /usr/share/doc/* /usr/share/man/* /usr/share/locale/*

COPY ext /opt/kiosk-ext
# v7.7.4: alnasl-kiosk mounts the box's /run/alnasl-screen here, read-only; the extension reads it as its own files.
RUN mkdir -p /opt/kiosk-ext/live
COPY policies.json /etc/chromium/policies/managed/alnasl-kiosk.json
COPY kiosk.sh /kiosk.sh
COPY kiosk-res.sh /usr/local/bin/kiosk-res
RUN chmod 0755 /kiosk.sh /usr/local/bin/kiosk-res && chmod 0644 /etc/chromium/policies/managed/alnasl-kiosk.json && grep -q -a '/etc/chromium/policies' /usr/lib/chromium/chromium && echo 'policy path is known to this Chromium build'
# v7.7.3: Debian's /etc/chromium.d/dev-shm runs `[ $(findmnt ... -T /dev/shm) -lt 3.8 GB ]`. In this container
# /dev/shm is mounted twice (the host's /dev, and --ipc host), findmnt prints two numbers, and the test dies with
# "/usr/bin/chromium: 9: [: 473698304: unexpected operator" at every start. All it would add is
# --disable-dev-shm-usage, which kiosk.sh passes itself. Gone, and the message with it.
RUN rm -f /etc/chromium.d/dev-shm && test ! -e /etc/chromium.d/dev-shm
# v7.7.3: every feature kiosk.sh switches off (FEATURES_OFF) must exist in THIS Chromium: a name it does not know is
# ignored without a word. Chromium keeps a feature's name as a string, "Name" or (newer BASE_FEATURE) "kName".
RUN set -e; f=$(sed -n 's/^FEATURES_OFF="\([A-Za-z0-9,]*\)"$/\1/p' /kiosk.sh); [ -n "$f" ]; \
    for n in $(echo "$f" | tr ',' ' '); do \
      LC_ALL=C grep -a -q -P "\x00k?$n\x00" /usr/lib/chromium/chromium || { echo "Chromium $(dpkg-query -W -f '${Version}' chromium) has no feature $n"; exit 1; }; \
    done; echo "Chromium $(dpkg-query -W -f '${Version}' chromium): all $(echo "$f" | tr ',' '\n' | wc -l) FEATURES_OFF names known"
ENTRYPOINT ["/kiosk.sh"]
