# Nothing idle stays resident (7.7.4)

A 1 GB Pi 3 stays supported. On a live 903 MB box, two idle Erlang VMs held about 256 of 451 MB of zram swap
next to Alnasl itself: `alnasl-setup` (12 MB resident, 135 MB swapped) and `alnasl-hotspot` (10 and 121 MB).
Since 7.7.4 each runs only while it has something to do.

## The setup server: systemd's socket, and an idle exit

`alnasl-setup.socket` holds `127.0.0.1:4041` (the same address, nothing new). `alnasl-setup.service` still starts
at boot, takes the socket's descriptor, and stops itself after 300 s without a request
(`ALNASL_SETUP_IDLE_SECONDS`). The next request starts it again; it waits in the socket's queue meanwhile.

It does not stop while any of these holds (`AlnaslSetup.Server.Idle`): an open connection; a timer waiting (a
network, resolution, screen or touch change that reverts unless confirmed); a delayed action or a timer's action
still running (reboot, reset, kiosk restart). It stops by draining first, so no connection is taken and then
dropped. The last Wi-Fi scan, the compact screen's first-two-minutes clock and the remote-access link state go
to `/run/alnasl-setup.kept` (0600) and are read back once. `KillMode=process`: a waiting `tailscale up` outlives
the stop. Without an inherited socket (tests, a start by hand) it never stops.

Every way in, and what happens when the server is not running:

| Caller | While asleep |
|---|---|
| Menu button, F10, the Back bar's Menu | the request starts it; after 600 ms the button's page says it is opening (EN/NL) |
| The kiosk's first page, `/boot` and `/screen`, a lost app page | the request starts it; the boot picture or the old page stays up meanwhile |
| First-boot wizard | the server is started at boot as before, and its open page pings every 8 s |
| Factory reset, power, updates, diagnostics, Wi-Fi from the menu | the open menu page keeps it running; delayed actions keep it until done. `alnasl-reset` stops the watcher and the socket too |
| Phones on the setup hotspot (portal) | the daemon wakes the server when the access point comes up; later requests start it (the portal waits 90 s) |
| Update health check of a new slot | one request, now with 30 s instead of 3, and retried as before |
| `alnasl-setup status` / `run` | wake it; longer timeouts; `status` shows the socket too |
| Arkab's page (update state, role, Get help) | connects at once and waits; a first answer slower than Arkab's 10 s shows "unavailable" until its next poll, 5 s later |

## Screens: the polls moved to files

Socket activation alone would have freed nothing on a box with a screen: the kiosk asked the server something
every 1.5 s (identify), 4 s (boot screen state), 10 s (watchdog) and 30 s (status line).

- Boot screen state, status line, keyboard language and layout: `alnasl-kiosk` mounts `/run/alnasl-screen`
  read-only as `live/` inside the browser extension, and the extension reads those files. `alnasl-netwatch`
  writes `box`, `alnasl-splash` writes `state` as before. Without `live/box` the extension asks the server, so a
  broken mount costs memory, not the feature. Tried in headless Chromium 156 (amd64): no request to 4041 from an
  app page, and a state written after the browser started moved it to `/screen` within 2 s.
- The watchdog asks the server only while a menu page is open.
- Identify runs only on the server's pages and a nunki box's own windows.

**What still keeps the server running** (it is in use then, or the poll is not this repository's):
a small screen showing the compact page; the boot screen while the app is not up; any open menu page; a nunki
box's broadcast and management windows (identify); **an Arkab box showing Arkab's page on its own screen**
(Arkab asks `/api/system` and `/api/mode` every 5 s; changing that is Arkab's business).

## The hotspot daemon: it retires, a shell script watches

See `docs/captive-portal.md`, "Who watches when the daemon is not running". Why not socket or timer activation:
"the network is gone" is not a connection to a socket, a timer would start a unit (or a VM) every few seconds,
and the decision has state and rules that are tested in Elixir. So the rules stayed where they are and only the
question "is anyone needed" moved to shell. For the first ten minutes of a boot nothing changes at all.

## Left running

| What | Memory |
|---|---|
| `alnasl-netwatch` (bash, plus its `sleep`) | measured in the arm64 guest: 3.7 MB resident, of which 0.5 MB its own (the rest is bash's shared code); the unit's cgroup 1.1 to 1.7 MB |
| `alnasl-setup.socket`, `alnasl-hotspot-start.path` | inside systemd; no process |

## Tested without a Pi

- `mix test` on arm64 Linux, including serving from an inherited descriptor; `scripts/test-scripts.sh` (the
  watcher and `ssh-pref` against stub commands).
- QEMU (raspi4b, TCG): a copy of the 7.7.3 image with these units, programs and release put on it (not a built
  image; `verify.sh` has not run). veth pairs stood in for eth0 and wlan0; the idle time was 60 s.

Measured in that guest (2 GB, no memory pressure, so everything resident). Right after boot the idle setup server
was 147 MB and the hotspot daemon 139 MB, in line with the live box's resident plus swapped. In the steady state
both were gone.

| Step | Result |
|---|---|
| Boot | no ordering cycle; socket, server, watcher, hotspot daemon and path unit active; one listener on 4041, loopback |
| Idle | server inactive after 63 s with result success; systemd alone on 4041 |
| Next request | 200 after 15 to 25 s. **That is emulation, not a Pi 3 figure** |
| Seven requests 58 to 65 s apart, around the stop | all 200; three of them started it again |
| Unconfirmed network change | reverted first, and only then did the server stop |
| Ethernet, past ten minutes | daemon retired, result success; the eth0 address untouched; stayed down |
| `eth0` removed | daemon active again within 15 s; the hotspot promised for loss + 300 s; access point tried then (fails, no radio), `wlan0` given back; firewall unchanged |
| `kill -9` of daemon, watcher, server | all came back |
| Network back | daemon retired again after 65 s |
| "Start it now" file | daemon active at once (path unit), file consumed |
| Remote access opted in, logged out | tailscaled active without waiting for the preference unit; that unit succeeded after giving up (NeedsLogin) |

The two failed units at the end were `alnasl-hotspot-ap` and `wpa_supplicant@wlan0`, both because the veth
`wlan0` is not a radio. The boot-screen painter (`alnasl-splash --hold`, another VM of this release) was still
running in the guest because the test masked the kiosk: it stops when X takes the screen, as before 7.7.4. A box
on which X never starts keeps it; this change does not touch that.

A second run on the final tree set the guest's clock two days forward once everything had started, which is what
NTP does on a Pi (it has no clock of its own). It exists because of a bug found by reading the code: the daemon
first worked out its uptime from the wall clock, so after such a jump the watcher's heartbeat would have looked
stale for ever and the daemon would never have retired. It now reads `/proc/uptime`. In that run the daemon
retired, and the other steps behaved as above, with two differences:

- The first start after the jump took 82 s; every later one 16 to 23 s. Timers that came due all at once are the
  likely reason (the stock `systemd-sysupdate-reboot` also ran then, and failed); that was not isolated.
- The access point attempt on the veth counted as up this time (hostapd was still "active" when the daemon looked),
  so the firewall comparison taken then showed the hotspot's own rules. In the first run, where the attempt failed,
  the rules were identical. The firewall script is unchanged.

Not changed, but seen while reading: the daemon's other timings (the ten-minute Ethernet window among them) still
use the wall clock, as before 7.7.4, so an NTP jump shortly after boot ends that window early.

## Only a real Pi can show

Nothing here has run on a Pi. Before a release, on a **1 GB Pi 3** and a Pi 4:

1. `free -m` and the diagnostics' memory section 15 minutes after boot on Ethernet and as a Wi-Fi client: no
   server or hotspot VM, five minutes after the last menu page.
2. **How long the menu takes from asleep** (F10 and the touch button), with Alnasl busy, on the Pi 3. If it is
   too long, raise `ALNASL_SETUP_IDLE_SECONDS` or set it to 0.
3. As a Wi-Fi client: the daemon retires at about eleven minutes **and the Wi-Fi connection stays** (no
   reassociation in `journalctl -u wpa_supplicant@wlan0`).
4. Then switch the router off: the hotspot appears after about five minutes; join it from an iPhone and an
   Android phone; the page loads. Switch the router on: the box returns by itself.
5. Cable box: pull the cable after 15 minutes, the same.
6. Compact screen "Start it now" on a cable box after the daemon retired.
7. With a screen: an app update and a system update still bring up the update pictures; the status line shows
   the right address after a network change; the on-screen keyboard has the chosen language and layout; after
   15 minutes on the app page the setup server is inactive (diagnostics, services).
8. Remote access: reboot while connected; `tailscale debug prefs` shows `RunSSH` true and
   `alnasl-tailscale-ssh` succeeded. Then debug image to normal image over the air, and SSH over the tailnet.
9. A first boot from a fresh card, wizard to the end, and a factory reset.
