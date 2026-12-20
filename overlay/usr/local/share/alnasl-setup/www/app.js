"use strict";
// Alnasl hall box: menu, settings and first-run wizard. Plain JS, no libraries.
// Everything dynamic goes in through textContent (an SSID is untrusted text).

/* ------------------------------------------------------------ i18n ------ */
const TX = {
  en: {
    welcome: "Welcome to your Alnasl box", welcome_d: "A few quick steps and the box is ready for the hall. You can change everything later from the menu.",
    language: "Language", next: "Next", back: "Back", skip: "Skip", finish: "Finish", save: "Save", cancel: "Cancel", close: "Close",
    keyboard: "Keyboard layout", keyboard_d: "Used by the screen and by a keyboard plugged into the box.", kbd_test: "Try it here",
    kbd_saved: "Saved. The display restarts to apply it.", kbd_saved_w: "Saved.",
    network: "Network", status: "Status", wifi: "Wi-Fi", ip_settings: "IP settings", ethernet: "Ethernet",
    link_up: "connected", done: "Done", theme_dark: "Dark", theme_light: "Light", scan_short: "Scan", hidden_short: "Hidden", cmp_t_dark: "Dark screen", cmp_t_light: "Light screen", link_down: "no cable", link_down_wifi: "not connected", hotspot_on: "setup hotspot", not_present: "not present", no_ip: "no address yet",
    address: "Address", gateway: "Gateway", dns: "DNS servers", hostname: "Name of this box",
    hostname_note: "Letters, digits and hyphens. Applies fully after a restart.",
    scan: "Scan for networks", scanning: "Scanning...", hidden_net: "Hidden network",
    network_name: "Network name", passphrase: "Passphrase", country: "Country code", show: "Show", hide: "Hide",
    connect: "Connect", connecting: "Connecting...", connected_to: "Connected to", saved_nets: "Saved networks", forget: "Forget",
    secured: "secured", open_net: "open", saved: "saved", no_wifi: "This box has no Wi-Fi adapter.", no_nets: "No networks found. Scan again.",
    err_wrong: "The passphrase was refused. Check it and try again.", err_rejected: "The network did not accept the connection.",
    err_nf: "The network was not found. Move closer, check the name, or tick Hidden network.",
    dhcp: "Automatic (DHCP)", static_ip: "Fixed address", apply: "Apply", wifi_ok_noip: "Connected; waiting for an address.",
    keep_q: "Keep these network settings?", keep_d: "If you do not confirm, the previous settings come back by themselves in",
    keep: "Keep", revert: "Undo", seconds: "s", eth_fine: "Ethernet is connected, so Wi-Fi is optional.",
    services: "Services on this Pi", services_d: "Choose what runs on this box.",
    s_alnasl: "Alnasl", s_alnasl_d: "Board relay and web page for the hall (port 4040).",
    s_kiosk: "Display", s_kiosk_d: "Shows Alnasl full screen on the HDMI screen.",
    kiosk_warn: "Without the display this screen disappears. Run 'alnasl-setup' on the box, or use the web page, to get back.",
    done_title: "All set", done_d: "%s opens next. The menu button in the corner brings you back here.", open_alnasl: "Open %s",
    menu: "Menu", m_alnasl: "Alnasl", m_alnasl_d: "The boards and pairings", m_settings: "Settings", m_settings_d: "Network, keyboard, services, display",
    m_sec_std: "Standard box options", m_sec_role: "%s options", s_sec_std: "Standard settings", s_sec_role: "%s settings",
    m_info: "System info", m_info_d: "Addresses, versions, uptime", m_power: "Restart / Shut down", m_power_d: "Switch the box off safely",
    alnasl_down: "Alnasl is not running on this box. Turn it on in Settings > Services.",
    settings: "Settings", display: "Display", scale: "Size of everything on screen", scale_note: "Raise it for a large TV seen from far away. The display restarts.",
    restart: "Restart", shutdown: "Shut down", power: "Restart or shut down", sure: "Are you sure?", power_wait: "Done. The screen goes dark in a moment.",
    info: "System info", model: "Model", serial: "Serial (last 6)", kernel: "Kernel", os: "System", image: "Image", alnasl_v: "Alnasl",
    uptime: "Uptime", memory: "Memory", disk: "Disk free", temp: "Temperature", disp_path: "Screen", free: "free",
    error: "Something went wrong", retry: "Try again", rerun: "Run the first-time setup again", first_run: "First-time setup",
    reset: "Erase this box", reset_d: "Everything this box has kept goes: Alnasl's data and recordings, the settings, the Wi-Fi networks, the logs and the update results. It then restarts as new, into the first-time setup.",
    reset_keep: "The system and Alnasl itself stay. Diagnostics files saved to the SD card stay too.", reset_hold: "Hold to erase",
    role_title: "What is this box?", role_d: "One box, one job. You can change it later in Settings.",
    role_alnasl_d: "Runs the hall: the boards, the pairings and the hall screen.",
    role_spare_d: "Standby Alnasl box: syncs from the primary replica and takes over if needed.",
    role_arkab_d: "Only reads DGT boards and passes them to an Alnasl box.",
    role_polis_d: "Prints the pairings and place cards of every round.",
    role_nunki_d: "Reads the pairings aloud and counts down to the round.",
    role_now: "This box is %s.", role_change: "Change what this box is", role_yes: "Change and restart",
    role_q: "Make this box %s?", role_switch_d: "%s stops and %s starts, after a restart. Nothing is erased: switching back loses nothing.",
    done_arkab_d: "The box restarts as Arkab. Its page opens on this screen: join it to an Alnasl box there.",
    done_spare_d: "The box restarts as a standby Alnasl spare. Pair it with the hall on Alnasl's page.",
    done_polis_d: "The box restarts as Polis. Add the printer in Settings > Printers, then join a tournament on Polis's page.",
    done_nunki_d: "The box restarts as Nunki. Pick the speakers in Settings > Sound, then join a tournament on Nunki's page.",
    restart_now: "Restart",
    m_arkab_d: "The board bridge", m_polis_d: "The print station", m_nunki_d: "The announcer",
    role_down: "%s is not running on this box. Diagnostics says why; a restart often helps.",
    st_up: "running", st_down: "not running", st_noaddr: "no address yet",
    printers: "Printers", printers_tile: "Where Polis prints",
    printers_d: "Polis prints through these. A printer that understands PDF works, as most network printers do. There is no search: type the printer's address.",
    printers_none: "No printer yet.", printer_default: "default", printer_make_default: "Make default", printer_remove: "Remove",
    printer_test: "Test page", printer_test_sent: "Sent to the printer.", printer_add: "Add a network printer",
    printer_addr: "Address (IP or name)", printer_name: "Name (optional)", add: "Add", adding: "Adding...",
    printer_usb: "USB printers", printer_usb_scan: "Look for USB printers", printer_usb_none: "No USB printer found.",
    printer_cups_off: "The printing service is not running.",
    bad_printer_address: "That is not a printer address.", bad_printer_name: "Letters, digits, - and _ only, at most 32.",
    printer_not_added: "The printer could not be added. Check the address and that the printer is switched on.",
    printer_test_failed: "The test page could not be sent.",
    printer_resume: "Resume", printer_resumed: "Printer resumed.", printer_clear: "Clear queue", printer_cleared: "Print queue cleared.",
    printer_st_idle: "idle", printer_st_printing: "printing", printer_st_disabled: "disabled", printer_jobs: "%s queued",
    sound: "Sound", sound_tile: "Speakers and volume", sound_d: "Where the announcer speaks, and how loud.",
    out_hdmi: "HDMI (the screen's speakers)", out_hdmi2: "HDMI 2", out_jack: "3.5 mm jack", volume: "Volume", sound_test: "Test",
    sound_none: "No sound output found yet. Connect the screen or the speakers and open this page again.",
    sound_saved: "Saved.", sound_testing: "Listen...",
    m_diag: "Diagnostics", m_diag_d: "Is the Wi-Fi working? Network, services, logs", m_console: "Console", m_console_d: "Text console, or stop the screen",
    diag: "Diagnostics", d_wifi_q: "Does the Wi-Fi work at all?", d_loading: "Collecting...", d_refresh: "Refresh", d_test_scan: "Test Wi-Fi scan",
    d_save: "Save diagnostics to the SD card", d_saved: "Saved as %s on the boot partition of the SD card. Put the card in a PC and open the file there.",
    d_wifi: "Wi-Fi hardware and driver", d_network: "Network", d_services: "Services", d_kiosk: "Screen and kiosk", d_memory: "Memory, power and crashes", d_updates: "OS and system updates",
    d_logs: "Logs (last 60 lines per service; scroll inside a box)", d_scan_out: "Raw output of the scan test", d_scan_found: "networks found",
    d_back: "Diagnostics",
    m_help: "Get help", m_help_d: "Send this box's report, get a code to read out",
    help_d: "Sends this box's report (passwords and keys are left out) to the people helping you, and gives you a code to read out to them.",
    help_send: "Send the report", help_again: "Send again", help_sending: "Sending the report...", help_code_label: "Help code", help_last: "Your last code",
    help_read: "Read this code to the people helping you. Valid until %s.",
    help_err_no_internet: "The box could not reach the internet. Check the network in Settings > Network and try again.",
    help_err_rate_limited: "Too many requests from this network. Try again in an hour.",
    help_err_support_off: "Support is switched off on that server. Check the address in Settings > Get help.",
    help_err_too_large: "The report is too large to send.", help_err_rejected: "The server did not accept the report.",
    help_err_server_error: "The server gave an unexpected answer. Try again later.",
    help_url: "Where reports are sent", help_url_d: "An https:// address. The default is the one the Alnasl team runs.", help_url_bad: "Only https:// addresses are accepted.",
    help_url_saved: "Saved.", help_default: "Use the default",
    v_ok: "Yes. The Wi-Fi chip, its driver and its firmware work.", v_no_driver: "No. The Wi-Fi driver (brcmfmac) is not loaded.",
    v_no_hardware: "No. The Wi-Fi chip is not found on the SDIO bus.", v_firmware: "No. The firmware of the Wi-Fi chip did not load.",
    v_no_interface: "No. There is no wlan0 interface.", v_link_down: "The interface exists but is switched off. A scan switches it on.",
    v_supplicant: "The hardware works, but the Wi-Fi program (wpa_supplicant) is not answering. A scan restarts it.",
    c_driver: "Driver loaded", c_hardware: "Wi-Fi chip found", c_firmware: "Firmware loaded", c_interface: "Interface wlan0",
    c_link: "Interface switched on", c_supplicant: "wpa_supplicant answers",
    scan_none: "No networks were found.", scan_details: "Details (raw output)", open_diag: "Open Diagnostics", try_again: "Scan again",
    scan_why_no_results: "The Wi-Fi radio is working but saw no networks. Check the country code, the antenna side of the box and the distance, then scan again.",
    scan_why_supplicant: "The Wi-Fi program (wpa_supplicant) would not start. The log below says why.",
    scan_why_rejected: "The Wi-Fi program refused to scan. See the details below.",
    scan_why_nointerface: "There is no Wi-Fi interface (wlan0). The details below show what the kernel says.",
    err_supp: "The Wi-Fi program could not be started. Open Diagnostics for the reason.",
    hs_title: "Set up from a phone", hs_d: "This box has its own setup Wi-Fi on right now. Join it with a phone and its setup page opens by itself.",
    hs_ssid: "Wi-Fi", hs_pw: "Password", hs_handover: "The box leaves its setup hotspot to try this network. If it works the hotspot stays off; if not, it comes back within a minute.",
    console_title: "Console", console_d: "With a keyboard on the box: Ctrl+Alt+F2 or F3 opens a text console (log in as root), Ctrl+Alt+F1 returns to the screen.",
    console_show: "Show the console now", console_back: "Press Ctrl+Alt+F1 on the keyboard to return to this screen.",
    console_stop: "Stop the screen", console_stop_q: "Stop the screen until the next boot?",
    console_stop_note: "The box then shows the text console. To bring the screen back, log in there and type: alnasl-screen start (or restart the box). A touch screen alone cannot bring it back.",
    console_stopped: "Done. The text console appears in a moment.", yes_stop: "Yes, stop the screen",
    res: "Screen resolution", res_auto: "Automatic (the screen's preferred mode)", res_pref: "preferred", res_current: "Now",
    res_note: "Only modes your screen reports are listed. After a change you have a few seconds to confirm; otherwise the previous resolution comes back by itself, even if the screen goes black.",
    res_none: "No screen is connected, so no resolutions are known.", res_apply: "Apply resolution", res_applying: "Switching...",
    res_keep_q: "Keep this resolution?", res_keep_d: "If you do not confirm, the previous resolution comes back by itself in", res_later: "Saved. It is used the next time the screen starts.",
    upd: "System updates", upd_tile: "Version, updates, upgrade",
    upd_this: "This box", upd_slot: "system slot", upd_rule: "New versions of %s install by themselves at night (03:00-05:00), never during a round. Hall data and settings stay.",
    upd_last: "Last update", upd_none_yet: "None yet.", upd_checked: "Last checked", upd_never: "never",
    upd_check: "Check now", upd_checking: "Checking...", upd_uptodate: "This box is up to date.",
    upd_newer: "Version %s is available.", upd_check_failed: "The last check failed, so there may be a newer version:", upd_install: "Install now", upd_install_q: "Install version %s now?",
    upd_install_d: "The box downloads it, writes it next to the running system and restarts into it, on its own (a few minutes). If the new version does not start properly, the box goes back to this one by itself.",
    upd_yes_install: "Yes, install now",
    upd_offer: "%s is available", upd_offer_d: "A new release line. It never installs by itself: only Upgrade starts it.",
    upd_upgrade: "Upgrade to %s", upd_upgrade_q: "Upgrade this box to %s?",
    upd_upgrade_d: "The box downloads %s, writes it next to the running system and restarts into it. Hall data and settings stay. If it does not start properly, the box goes back to this version by itself. Afterwards, new versions of %s install by themselves at night.",
    upd_yes_upgrade: "Yes, upgrade to %s", upd_blocked: "%s needs version %s of this line first; that one comes by itself at night.",
    upd_off: "System updates are off on this box.", upd_not_ab: "This card does not have the update layout yet. Flash a v6 image once; after that, no more flashing.",
    upd_trial: "Version %s is being tried out. The box decides within a few minutes whether to keep it.",
    upd_ph_checking: "Checking...", upd_ph_downloading: "Downloading", upd_ph_verifying: "Checking the download",
    upd_ph_installing: "Installing", upd_ph_restarting: "Restarting into the new version", upd_ph_waiting: "Waiting for the network",
    upd_ph_staged: "Ready; it is put in use at night.",
    upd_r_ok: "Updated", upd_r_rolled_back: "Did not work; went back", upd_r_failed: "Failed", upd_r_refused: "Refused",
    upd_r_staged: "Ready for the night", upd_r_nothing: "Nothing newer", upd_r_skipped: "Skipped",
    upd_err_round_in_progress: "A round is in progress, so nothing was changed. Try again after the round.",
    upd_err_busy: "An update is already running.", upd_err_updates_off: "System updates are off on this box.",
    upd_err_not_ab: "This card does not have the update layout.", upd_err_bad_train: "That is not a newer release line.",
    touch: "Touch screen", touch_tile: "Calibrate the stylus",
    touch_d: "The small screen's stylus touch, switched on in alnasl-screen.txt on the SD card (SCREEN=). If taps land beside what you aim at, calibrate: tap the centre of five crosses with the stylus. You can try the result before you keep it.",
    touch_off: "No stylus touch screen is switched on. alnasl-screen.txt on the SD card does that: SCREEN=waveshare35a or waveshare32b for a small screen on the pins, or TOUCH=xpt2046 for a 3.5-inch HDMI screen whose stylus touch is on the pins.",
    touch_st_ready: "The touch panel works.", touch_st_no_touch: "The touch panel does not answer. Is the screen seated on the pins?",
    touch_st_no_panel: "The screen on the pins did not appear; the picture stays on HDMI. Is it seated on the pins, and is SCREEN= the right model?",
    touch_st_overlay_failed: "The touch panel could not be switched on (device tree). Diagnostics has the details.",
    touch_st_no_overlay_support: "This system cannot switch the touch panel on.", touch_st_not_started: "The touch panel has not been set up yet.",
    touch_now: "Rotation %s degrees, picture %s, calibration: %s.", touch_src_default: "built in", touch_src_file: "from alnasl-screen.txt", touch_src_screen: "made on this screen", touch_src_trying: "being tried",
    touch_cal: "Calibrate", touch_reset: "Back to the defaults", touch_reset_done: "Done. The defaults are in use.",
    touch_try: "Try it: tap anywhere. The dot should land under the stylus. Keep this calibration, or it goes back by itself in %s seconds.",
    touch_keep: "Keep", touch_undo: "Undo", touch_kept: "Kept. This calibration is saved and stays after a restart.", touch_undone: "Undone. The earlier calibration is back.",
    touch_tap_n: "Tap the centre of the cross with the stylus (%s of %s)",
    touch_timeout: "Nothing was tapped for 30 seconds, so the calibration stopped.", touch_saving: "Working...",
    res_forced: "A small screen is switched on in alnasl-screen.txt on the SD card: it sets the picture (a screen on the pins has one size; a 3.5-inch HDMI screen takes MODE=).",
    upd_url: "Where updates come from", upd_url_d: "An https:// address of a release index. Keep the default unless the Alnasl team tells you otherwise.",
    upd_freeze: "Tournament Freeze (Pause auto-updates)", upd_freeze_d: "Skips nightly automatic updates and reboots during an event. Manual install and upgrade remain allowed.",
    upd_frozen_badge: "Auto-updates paused",
    time_title: "Time and NTP", time_tz: "Timezone", time_ntp: "Local NTP server (optional)",
    time_ntp_note: "Space-separated IP or hostname for offline halls. Leave empty for default NTP.",
    time_synced: "synced", time_unsynced: "not synced", time_saved: "Time settings saved.",
    bad_timezone: "Unknown or invalid timezone (example: Europe/Brussels or UTC).", bad_ntp: "Invalid NTP server address or hostname.",
    hw_undervoltage: "Low power / undervoltage detected. Check the power supply and USB-C cable.",
    hw_throttled: "CPU throttling detected (power or temperature).",
    hw_data_failed: "Data partition failed to mount. Settings and hall data are NOT being saved persistently.",
    info_litestream: "Replica backup", info_ls_running: "running", info_ls_configured: "configured", info_ls_off: "not configured", info_ls_missing: "not installed",
    info_data: "Data partition", info_data_ok: "mounted", info_data_fail: "NOT MOUNTED", info_power: "Power", info_power_ok: "OK", info_power_warn: "warning",
    cmp_menu: "Menu", cmp_qr_setup: "Scan to set up this box", cmp_qr_in: "Scan to reach this box", cmp_qr_url: "Scan for %s",
    cmp_qr_none: "No network yet", cmp_qr_none_d: "Plug in Ethernet, or wait: the setup hotspot comes back when no network works.",
    cmp_qr_in_t: "Setup hotspot in %s", cmp_qr_in_d: "The box waits a few minutes first, in case the network comes back.", cmp_qr_now: "Start it now",
    cmp_qr_wait: "Starting the setup hotspot", cmp_qr_wait_d: "A QR code appears here in a moment. No Wi-Fi adapter? Plug in Ethernet.",
    cmp_status_in: "Status in %s", cmp_status: "Status", cmp_none: "none", cmp_hotspot: "setup hotspot", cmp_running: "running", cmp_stopped: "stopped",
    cmp_wait: "Waiting for the box...", cmp_t_role: "Use", cmp_t_pin: "PIN", cmp_t_qr: "Show the QR code",
    cmp_t_logs: "Last logs", cmp_t_upd: "Update", lg_normal: "Normal", lg_warn: "Warnings", lg_err: "Errors", lg_none: "Nothing at this level.",
    lg_up: "Older", lg_down: "Newest", lg_paused: "Paused: you scrolled up. Newest goes back to the end.",
    pin: "PIN", pin_tile: "Who may in from the hall", pin_now: "The PIN now", pin_none: "not made yet (it is, at the next start)",
    pin_d: "Every browser elsewhere in the hall types this before it sees anything of this box. This screen never needs it. 6 to 64 characters; it is also on the SD card (alnasl-pin.txt).",
    pin_new: "New PIN", pin_random: "New random PIN", pin_saved: "Saved. %s starts again to use it; every other browser has to give the new PIN.",
    pin_short: "At least 6 characters.", pin_long: "64 characters at most.", pin_edges: "No space at the start or the end.",
    pin_control: "Only plain characters, no invisible ones.", app_missing: "The app is not installed on this box.", pin_failed: "The box could not change the PIN. Try again.",
    // v7.5: Nunki's hall screens, the screen wizard, remote access
    nk: "Hall screens", nk_tile: "Live, pause, black, tournament, sound", nk_down: "Nunki does not answer. It may still be starting; if this stays, restart the box.",
    nk_old: "This Nunki is too old for these buttons. Update Nunki (or the box), then try again.", nk_refused: "Nunki said no to that.",
    nk_bad: "Nunki answered something this page does not understand.", nk_screen: "Hall screen %s", nk_live: "Live", nk_paused: "Pause", nk_black: "Black",
    nk_tour: "Tournament", nk_auto: "Nunki's choice", nk_pick: "Which tournament on hall screen %s?", nk_sound: "Sound", nk_on: "On", nk_off: "Off",
    nk_status: "Nunki %s, %s of %s tournaments connected", nk_more: "More", nk_one: "This Nunki drives one hall screen.", nk_src: "Shows", nk_src_hall: "Broadcast", nk_src_web: "Web page", nk_src_old: "This Nunki is older than 0.8.0 and cannot change what a screen shows. Update Nunki (or the box), then try again.", nk_src_pick: "Web page on hall screen %s", nk_src_url: "Address (https://...)", nk_src_set: "Show it", nk_src_none: "No address yet.", nk_countdown: "Countdown running",
    scr: "Screens", scr_tile: "One or two monitors, which is which", scr_only: "Only a Nunki box drives two monitors. Switch the box to Nunki first.",
    scr_1: "1. What the monitors show", scr_2: "2. Which monitor is which", scr_3: "3. Turned", scr_4: "4. Tournaments", scr_conn: "Connected now: %s", scr_t1: "Layout", scr_t2: "Monitors", scr_t3: "Tournaments",
    scr_none: "no monitor", scr_ident: "Identify screens", scr_ident_d: "Puts a big number on every monitor for eight seconds.", scr_swap: "Swap the two monitors",
    scr_save: "Save and restart the screens", scr_saved: "Saved. The screens restart with it; this takes about half a minute.",
    scr_fallback: "Only one monitor is connected: it shows the broadcast until the second comes back.", scr_tour_later: "Nunki is not answering; pick the tournaments later under Hall screens.",
    lay_auto: "Automatic", lay_auto_d: "One monitor: the broadcast. Two: management on HDMI 0, broadcast on HDMI 1.",
    lay_single: "One broadcast", lay_single_d: "Only the first monitor; a second stays dark.", lay_manage: "Management + broadcast",
    lay_manage_d: "Nunki's own page on one, the hall screen on the other.", lay_mirror: "Mirror", lay_mirror_d: "The same broadcast on both.",
    lay_two: "Two tournaments", lay_two_d: "Hall screen 1 and hall screen 2, each its own tournament.",
    rot_normal: "Normal", rot_right: "Right", rot_inverted: "Upside down", rot_left: "Left", job_manage: "Management", job_hall1: "Hall 1", job_hall2: "Hall 2",
    rm: "Remote access", rm_tile: "Reach this box from anywhere (Tailscale)", rm_none: "Remote access is not part of this image.",
    rm_off_d: "Off. With it on, this box joins your own Tailscale network: anyone in that network can open this box's page (port %s) and log in to the box itself over Tailscale SSH. Nothing new opens on the hall's network. Leave undoes all of it.",
    rm_start: "Start", rm_starting: "Asking Tailscale for a login link...", rm_scan: "Scan with your phone and log in to Tailscale: this box joins that account's network.",
    rm_stale: "This link is over ten minutes old and may have expired.", rm_new: "New code", rm_noinet: "No answer from Tailscale. Is this box on the internet?",
    rm_approve: "Logged in. The box now waits for approval in the Tailscale admin console (Machines).", rm_conn: "Connected", rm_ip: "Tailnet address",
    rm_dns: "Name", rm_net: "Network", rm_ssh: "Tailscale SSH: on", rm_stopped: "Logged out of Tailscale. Get a new code to log in again, or leave.",
    rm_leave: "Leave", rm_leave_q: "Leave remote access? The box logs out, forgets its Tailscale key and is off the network. Remove it from the admin console too.",
    rm_left: "Remote access is off.", not_installed: "Remote access is not part of this image.", no_tun: "The kernel has no TUN device; remote access cannot start.",
    no_daemon: "Tailscale did not start. Try again in a moment.", not_nunki: "Only a Nunki box does this.",
    // v7.7: live boards on HDMI (the wizard), the panel's language tile
    nk_src_boards: "Live boards", cmp_t_lang: "Language",
    lb: "Live boards", lb_tile: "OpenResults' boards on the monitors, round after round", lb_s_tour: "Which tournament?",
    lb_auto: "Whatever is playing", lb_auto_d: "Nunki's choice", lb_nores: "not on OpenResults", lb_none: "Nunki knows no tournament yet.",
    lb_scr: "Screen %s (%s)", lb_how: "How many boards? The next screen goes on where this one ends.", lb_all: "All", lb_range: "From - to",
    lb_from: "From board", lb_to: "To board", lb_ok: "OK", lb_hall: "Broadcast", lb_same: "Same as screen 1", lb_off: "Off",
    lb_sel: "Boards %s", lb_sel_all: "All boards", lb_res: "Resolution", lb_automode: "Auto (%s)", lb_sum: "Check", lb_done: "Done",
    lb_nores_d: "This tournament is not published on OpenResults: its screens say so until it is.",
    lb_applying: "Putting it on the screens...", lb_applied: "On the screens. They follow the next round by themselves.",
    lb_restart: "On the screens. They start again for it: about half a minute.", lb_nunki: "Screen %s: %s",
    lb_keep_q: "Keep this resolution?", lb_keep_d: "If the picture is wrong, do nothing: it goes back by itself in", lb_reverted: "The previous resolution is back.",
    bad_boards: "Those boards are not a selection Nunki takes.", bad_mode: "That resolution is not one this monitor offers.",
    bad_show: "That is not something a screen can show.", bad_screens: "No screens were given.", bad_id: "That is not a tournament.",
  },
  nl: {
    welcome: "Welkom bij je Alnasl-box", welcome_d: "Nog een paar korte stappen en de box is klaar voor de zaal. Je kunt alles later wijzigen via het menu.",
    language: "Taal", next: "Volgende", back: "Terug", skip: "Overslaan", finish: "Klaar", save: "Opslaan", cancel: "Annuleren", close: "Sluiten",
    keyboard: "Toetsenbordindeling", keyboard_d: "Geldt voor het scherm en voor een toetsenbord dat je op de box aansluit.", kbd_test: "Probeer het hier",
    kbd_saved: "Opgeslagen. Het scherm herstart om het toe te passen.", kbd_saved_w: "Opgeslagen.",
    network: "Netwerk", status: "Status", wifi: "Wifi", ip_settings: "IP-instellingen", ethernet: "Ethernet",
    link_up: "verbonden", done: "Klaar", theme_dark: "Donker", theme_light: "Licht", scan_short: "Zoeken", hidden_short: "Verborgen", cmp_t_dark: "Donker scherm", cmp_t_light: "Licht scherm", link_down: "geen kabel", link_down_wifi: "niet verbonden", hotspot_on: "installatiehotspot", not_present: "niet aanwezig", no_ip: "nog geen adres",
    address: "Adres", gateway: "Gateway", dns: "DNS-servers", hostname: "Naam van deze box",
    hostname_note: "Letters, cijfers en koppeltekens. Volledig actief na een herstart.",
    scan: "Netwerken zoeken", scanning: "Zoeken...", hidden_net: "Verborgen netwerk",
    network_name: "Netwerknaam", passphrase: "Wachtwoord", country: "Landcode", show: "Tonen", hide: "Verbergen",
    connect: "Verbinden", connecting: "Verbinden...", connected_to: "Verbonden met", saved_nets: "Opgeslagen netwerken", forget: "Vergeten",
    secured: "beveiligd", open_net: "open", saved: "opgeslagen", no_wifi: "Deze box heeft geen wifi-adapter.", no_nets: "Geen netwerken gevonden. Zoek opnieuw.",
    err_wrong: "Het wachtwoord werd geweigerd. Controleer het en probeer opnieuw.", err_rejected: "Het netwerk accepteerde de verbinding niet.",
    err_nf: "Het netwerk is niet gevonden. Ga dichterbij staan, controleer de naam of kies Verborgen netwerk.",
    dhcp: "Automatisch (DHCP)", static_ip: "Vast adres", apply: "Toepassen", wifi_ok_noip: "Verbonden; wacht op een adres.",
    keep_q: "Deze netwerkinstellingen houden?", keep_d: "Als je niet bevestigt, komen de vorige instellingen vanzelf terug over",
    keep: "Houden", revert: "Ongedaan maken", seconds: "s", eth_fine: "Ethernet is verbonden, dus wifi is optioneel.",
    services: "Diensten op deze Pi", services_d: "Kies wat er op deze box draait.",
    s_alnasl: "Alnasl", s_alnasl_d: "Bordenrelay en webpagina voor de zaal (poort 4040).",
    s_kiosk: "Scherm", s_kiosk_d: "Toont Alnasl schermvullend op het HDMI-scherm.",
    kiosk_warn: "Zonder scherm verdwijnt dit scherm. Voer 'alnasl-setup' op de box uit, of gebruik de webpagina, om terug te komen.",
    done_title: "Alles klaar", done_d: "%s opent nu. Met de menuknop in de hoek kom je hier terug.", open_alnasl: "%s openen",
    menu: "Menu", m_alnasl: "Alnasl", m_alnasl_d: "De borden en de paringen", m_settings: "Instellingen", m_settings_d: "Netwerk, toetsenbord, diensten, scherm",
    m_sec_std: "Standaard box-opties", m_sec_role: "%s-opties", s_sec_std: "Standaardinstellingen", s_sec_role: "%s-instellingen",
    m_info: "Systeeminfo", m_info_d: "Adressen, versies, looptijd", m_power: "Herstarten / Afsluiten", m_power_d: "Zet de box veilig uit",
    alnasl_down: "Alnasl draait niet op deze box. Zet het aan via Instellingen > Diensten.",
    settings: "Instellingen", display: "Scherm", scale: "Grootte van alles op het scherm", scale_note: "Verhoog dit voor een grote tv die je van ver bekijkt. Het scherm herstart.",
    restart: "Herstarten", shutdown: "Afsluiten", power: "Herstarten of afsluiten", sure: "Weet je het zeker?", power_wait: "Klaar. Het scherm gaat zo uit.",
    info: "Systeeminfo", model: "Model", serial: "Serienummer (laatste 6)", kernel: "Kernel", os: "Systeem", image: "Image", alnasl_v: "Alnasl",
    uptime: "Looptijd", memory: "Geheugen", disk: "Schijf vrij", temp: "Temperatuur", disp_path: "Scherm", free: "vrij",
    error: "Er ging iets mis", retry: "Opnieuw proberen", rerun: "De eerste installatie opnieuw doen", first_run: "Eerste installatie",
    reset: "Deze box wissen", reset_d: "Alles wat deze box bewaard heeft verdwijnt: de gegevens en opnames van Alnasl, de instellingen, de wifi-netwerken, de logs en de updateresultaten. Daarna start hij opnieuw als nieuw, in de eerste installatie.",
    reset_keep: "Het systeem en Alnasl zelf blijven. Diagnosebestanden op de SD-kaart blijven ook.", reset_hold: "Ingedrukt houden om te wissen",
    role_title: "Wat is deze box?", role_d: "Een box, een taak. Je kunt het later wijzigen in Instellingen.",
    role_alnasl_d: "Beheert de zaal: de borden, de paringen en het zaalscherm.",
    role_spare_d: "Reserve Alnasl-box: volgt de replica van de hoofdbox en neemt over indien nodig.",
    role_arkab_d: "Leest alleen DGT-borden en geeft ze door aan een Alnasl-box.",
    role_polis_d: "Drukt de paringen en tafelkaartjes van elke ronde af.",
    role_nunki_d: "Leest de paringen voor en telt af naar de ronde.",
    role_now: "Deze box is %s.", role_change: "Wijzigen wat deze box is", role_yes: "Wijzigen en herstarten",
    role_q: "Deze box %s maken?", role_switch_d: "%s stopt en %s start, na een herstart. Er wordt niets gewist: terugschakelen verliest niets.",
    done_arkab_d: "De box herstart als Arkab. De pagina opent op dit scherm: koppel hem daar aan een Alnasl-box.",
    done_spare_d: "De box herstart als reserve Alnasl-box. Koppel hem met de zaal op de pagina van Alnasl.",
    done_polis_d: "De box herstart als Polis. Voeg de printer toe in Instellingen > Printers en koppel daarna een toernooi op de pagina van Polis.",
    done_nunki_d: "De box herstart als Nunki. Kies de luidsprekers in Instellingen > Geluid en koppel daarna een toernooi op de pagina van Nunki.",
    restart_now: "Herstarten",
    m_arkab_d: "De bordenbrug", m_polis_d: "Het printstation", m_nunki_d: "De omroeper",
    role_down: "%s draait niet op deze box. Diagnose zegt waarom; herstarten helpt vaak.",
    st_up: "draait", st_down: "draait niet", st_noaddr: "nog geen adres",
    printers: "Printers", printers_tile: "Waar Polis afdrukt",
    printers_d: "Polis drukt hierlangs af. Een printer die PDF begrijpt werkt, zoals de meeste netwerkprinters. Er wordt niet gezocht: typ het adres van de printer.",
    printers_none: "Nog geen printer.", printer_default: "standaard", printer_make_default: "Standaard maken", printer_remove: "Verwijderen",
    printer_test: "Testpagina", printer_test_sent: "Naar de printer gestuurd.", printer_add: "Een netwerkprinter toevoegen",
    printer_addr: "Adres (IP of naam)", printer_name: "Naam (niet verplicht)", add: "Toevoegen", adding: "Toevoegen...",
    printer_usb: "USB-printers", printer_usb_scan: "USB-printers zoeken", printer_usb_none: "Geen USB-printer gevonden.",
    printer_cups_off: "De printdienst draait niet.",
    bad_printer_address: "Dat is geen printeradres.", bad_printer_name: "Alleen letters, cijfers, - en _, hoogstens 32.",
    printer_not_added: "De printer kon niet worden toegevoegd. Controleer het adres en of de printer aan staat.",
    printer_test_failed: "De testpagina kon niet worden verstuurd.",
    printer_resume: "Hervatten", printer_resumed: "Printer hervat.", printer_clear: "Wachtrij wissen", printer_cleared: "Printwachtrij gewist.",
    printer_st_idle: "klaar", printer_st_printing: "bezig", printer_st_disabled: "gepauzeerd", printer_jobs: "%s in wachtrij",
    sound: "Geluid", sound_tile: "Luidsprekers en volume", sound_d: "Waar de omroeper spreekt, en hoe luid.",
    out_hdmi: "HDMI (de luidsprekers van het scherm)", out_hdmi2: "HDMI 2", out_jack: "3,5 mm-aansluiting", volume: "Volume", sound_test: "Testen",
    sound_none: "Nog geen geluidsuitgang gevonden. Sluit het scherm of de luidsprekers aan en open deze pagina opnieuw.",
    sound_saved: "Opgeslagen.", sound_testing: "Luister...",
    m_diag: "Diagnose", m_diag_d: "Werkt de wifi? Netwerk, diensten, logs", m_console: "Console", m_console_d: "Tekstconsole, of het scherm stoppen",
    diag: "Diagnose", d_wifi_q: "Werkt de wifi wel?", d_loading: "Gegevens verzamelen...", d_refresh: "Vernieuwen", d_test_scan: "Wifi-scan testen",
    d_save: "Diagnose opslaan op de SD-kaart", d_saved: "Opgeslagen als %s op de opstartpartitie van de SD-kaart. Steek de kaart in een pc en open het bestand daar.",
    d_wifi: "Wifi-hardware en driver", d_network: "Netwerk", d_services: "Diensten", d_kiosk: "Scherm en kiosk", d_memory: "Geheugen, voeding en crashes", d_updates: "OS- en systeemupdates",
    d_logs: "Logs (laatste 60 regels per dienst; scrol binnen een vak)", d_scan_out: "Ruwe uitvoer van de scantest", d_scan_found: "netwerken gevonden",
    d_back: "Diagnose",
    m_help: "Hulp vragen", m_help_d: "Verstuur het rapport van deze box en krijg een code om door te geven",
    help_d: "Stuurt het rapport van deze box (zonder wachtwoorden en sleutels) naar de mensen die je helpen, en geeft je een code om aan hen door te geven.",
    help_send: "Rapport versturen", help_again: "Opnieuw versturen", help_sending: "Rapport wordt verstuurd...", help_code_label: "Hulpcode", help_last: "Je laatste code",
    help_read: "Geef deze code door aan de mensen die je helpen. Geldig tot %s.",
    help_err_no_internet: "De box kreeg geen verbinding met internet. Controleer het netwerk bij Instellingen > Netwerk en probeer opnieuw.",
    help_err_rate_limited: "Te veel aanvragen vanaf dit netwerk. Probeer het over een uur opnieuw.",
    help_err_support_off: "Hulp staat uit op die server. Controleer het adres bij Instellingen > Hulp vragen.",
    help_err_too_large: "Het rapport is te groot om te versturen.", help_err_rejected: "De server heeft het rapport niet aanvaard.",
    help_err_server_error: "De server gaf een onverwacht antwoord. Probeer het later opnieuw.",
    help_url: "Waarheen rapporten gaan", help_url_d: "Een https://-adres. Standaard is dat van het Alnasl-team.", help_url_bad: "Enkel https://-adressen worden aanvaard.",
    help_url_saved: "Opgeslagen.", help_default: "Standaard gebruiken",
    v_ok: "Ja. De wifi-chip, de driver en de firmware werken.", v_no_driver: "Nee. De wifi-driver (brcmfmac) is niet geladen.",
    v_no_hardware: "Nee. De wifi-chip is niet gevonden op de SDIO-bus.", v_firmware: "Nee. De firmware van de wifi-chip is niet geladen.",
    v_no_interface: "Nee. Er is geen wlan0-interface.", v_link_down: "De interface bestaat maar staat uit. Een scan zet hem aan.",
    v_supplicant: "De hardware werkt, maar het wifi-programma (wpa_supplicant) antwoordt niet. Een scan start het opnieuw.",
    c_driver: "Driver geladen", c_hardware: "Wifi-chip gevonden", c_firmware: "Firmware geladen", c_interface: "Interface wlan0",
    c_link: "Interface aan", c_supplicant: "wpa_supplicant antwoordt",
    scan_none: "Er zijn geen netwerken gevonden.", scan_details: "Details (ruwe uitvoer)", open_diag: "Diagnose openen", try_again: "Opnieuw zoeken",
    scan_why_no_results: "De wifi-radio werkt maar zag geen netwerken. Controleer de landcode, de antennekant van de box en de afstand, en zoek opnieuw.",
    scan_why_supplicant: "Het wifi-programma (wpa_supplicant) wilde niet starten. Het log hieronder zegt waarom.",
    scan_why_rejected: "Het wifi-programma weigerde te scannen. Zie de details hieronder.",
    scan_why_nointerface: "Er is geen wifi-interface (wlan0). De details hieronder tonen wat de kernel zegt.",
    err_supp: "Het wifi-programma kon niet gestart worden. Open Diagnose voor de reden.",
    hs_title: "Instellen met je telefoon", hs_d: "Deze kast heeft nu zijn eigen installatiewifi aan. Maak er verbinding mee met je telefoon en de installatiepagina gaat vanzelf open.",
    hs_ssid: "Wifi", hs_pw: "Wachtwoord", hs_handover: "De kast verlaat zijn installatiehotspot om dit netwerk te proberen. Lukt het, dan blijft de hotspot uit; lukt het niet, dan komt hij binnen een minuut terug.",
    console_title: "Console", console_d: "Met een toetsenbord op de box: Ctrl+Alt+F2 of F3 opent een tekstconsole (log in als root), Ctrl+Alt+F1 brengt je terug naar het scherm.",
    console_show: "Console nu tonen", console_back: "Druk op het toetsenbord op Ctrl+Alt+F1 om terug te keren naar dit scherm.",
    console_stop: "Scherm stoppen", console_stop_q: "Het scherm stoppen tot de volgende start?",
    console_stop_note: "De box toont daarna de tekstconsole. Om het scherm terug te krijgen log je daar in en typ je: alnasl-screen start (of herstart de box). Alleen met een aanraakscherm lukt dat niet.",
    console_stopped: "Klaar. De tekstconsole verschijnt zo.", yes_stop: "Ja, stop het scherm",
    res: "Schermresolutie", res_auto: "Automatisch (de voorkeursmodus van het scherm)", res_pref: "voorkeur", res_current: "Nu",
    res_note: "Alleen modi die je scherm opgeeft staan in de lijst. Na een wijziging heb je enkele seconden om te bevestigen; anders komt de vorige resolutie vanzelf terug, ook als het scherm zwart wordt.",
    res_none: "Er is geen scherm aangesloten, dus er zijn geen resoluties bekend.", res_apply: "Resolutie toepassen", res_applying: "Omschakelen...",
    res_keep_q: "Deze resolutie houden?", res_keep_d: "Als je niet bevestigt, komt de vorige resolutie vanzelf terug over", res_later: "Opgeslagen. Wordt gebruikt de volgende keer dat het scherm start.",
    upd: "Systeemupdates", upd_tile: "Versie, updates, upgrade",
    upd_this: "Deze box", upd_slot: "systeemslot", upd_rule: "Nieuwe versies van %s installeren zich 's nachts vanzelf (03:00-05:00), nooit tijdens een ronde. Zaalgegevens en instellingen blijven.",
    upd_last: "Laatste update", upd_none_yet: "Nog geen.", upd_checked: "Laatst gecontroleerd", upd_never: "nooit",
    upd_check: "Nu controleren", upd_checking: "Controleren...", upd_uptodate: "Deze box is up-to-date.",
    upd_newer: "Versie %s is beschikbaar.", upd_check_failed: "De laatste controle is mislukt, dus misschien is er een nieuwere versie:", upd_install: "Nu installeren", upd_install_q: "Versie %s nu installeren?",
    upd_install_d: "De box downloadt ze, schrijft ze naast het draaiende systeem en herstart erin, helemaal vanzelf (enkele minuten). Start de nieuwe versie niet goed, dan gaat de box vanzelf terug naar deze.",
    upd_yes_install: "Ja, nu installeren",
    upd_offer: "%s is beschikbaar", upd_offer_d: "Een nieuwe releaselijn. Die installeert zich nooit vanzelf: alleen Upgraden start ze.",
    upd_upgrade: "Upgraden naar %s", upd_upgrade_q: "Deze box upgraden naar %s?",
    upd_upgrade_d: "De box downloadt %s, schrijft ze naast het draaiende systeem en herstart erin. Zaalgegevens en instellingen blijven. Start ze niet goed, dan gaat de box vanzelf terug naar deze versie. Daarna installeren nieuwe versies van %s zich 's nachts vanzelf.",
    upd_yes_upgrade: "Ja, upgraden naar %s", upd_blocked: "%s vraagt eerst versie %s van deze lijn; die komt 's nachts vanzelf.",
    upd_off: "Systeemupdates staan uit op deze box.", upd_not_ab: "Deze kaart heeft nog niet de indeling voor updates. Flash eenmalig een v6-image; daarna hoeft dat nooit meer.",
    upd_trial: "Versie %s wordt uitgeprobeerd. De box beslist binnen enkele minuten of hij ze houdt.",
    upd_ph_checking: "Controleren...", upd_ph_downloading: "Downloaden", upd_ph_verifying: "De download controleren",
    upd_ph_installing: "Installeren", upd_ph_restarting: "Herstarten in de nieuwe versie", upd_ph_waiting: "Wachten op het netwerk",
    upd_ph_staged: "Klaar; ze wordt 's nachts in gebruik genomen.",
    upd_r_ok: "Bijgewerkt", upd_r_rolled_back: "Werkte niet; teruggezet", upd_r_failed: "Mislukt", upd_r_refused: "Geweigerd",
    upd_r_staged: "Klaar voor de nacht", upd_r_nothing: "Niets nieuwers", upd_r_skipped: "Overgeslagen",
    upd_err_round_in_progress: "Er loopt een ronde, dus er is niets veranderd. Probeer het na de ronde opnieuw.",
    upd_err_busy: "Er loopt al een update.", upd_err_updates_off: "Systeemupdates staan uit op deze box.",
    upd_err_not_ab: "Deze kaart heeft niet de indeling voor updates.", upd_err_bad_train: "Dat is geen nieuwere releaselijn.",
    touch: "Aanraakscherm", touch_tile: "De stylus kalibreren",
    touch_d: "De stylus-aanraking van het kleine scherm, aangezet in alnasl-screen.txt op de SD-kaart (SCREEN=). Kom je met een tik naast wat je bedoelt, kalibreer dan: tik met de stylus het midden van vijf kruisjes aan. Je kunt het resultaat uitproberen voor je het bewaart.",
    touch_off: "Er staat geen stylus-aanraakscherm aan. Dat doe je in alnasl-screen.txt op de SD-kaart: SCREEN=waveshare35a of waveshare32b voor een klein scherm op de pinnen, of TOUCH=xpt2046 voor een 3,5-inch HDMI-scherm met stylus-aanraking op de pinnen.",
    touch_st_ready: "Het aanraakpaneel werkt.", touch_st_no_touch: "Het aanraakpaneel antwoordt niet. Zit het scherm goed op de pinnen?",
    touch_st_no_panel: "Het scherm op de pinnen kwam niet tevoorschijn; het beeld blijft op HDMI. Zit het goed op de pinnen, en klopt het model bij SCREEN=?",
    touch_st_overlay_failed: "Het aanraakpaneel kon niet aangezet worden (device tree). Diagnose toont de details.",
    touch_st_no_overlay_support: "Dit systeem kan het aanraakpaneel niet aanzetten.", touch_st_not_started: "Het aanraakpaneel is nog niet ingesteld.",
    touch_now: "Rotatie %s graden, beeld %s, kalibratie: %s.", touch_src_default: "ingebouwd", touch_src_file: "uit alnasl-screen.txt", touch_src_screen: "op dit scherm gemaakt", touch_src_trying: "wordt uitgeprobeerd",
    touch_cal: "Kalibreren", touch_reset: "Terug naar de standaard", touch_reset_done: "Klaar. De standaardwaarden zijn in gebruik.",
    touch_try: "Probeer maar: tik ergens. De stip moet onder de stylus verschijnen. Bewaar deze kalibratie, anders gaat ze over %s seconden vanzelf terug.",
    touch_keep: "Bewaren", touch_undo: "Ongedaan maken", touch_kept: "Bewaard. Deze kalibratie blijft ook na een herstart.", touch_undone: "Ongedaan gemaakt. De vorige kalibratie is terug.",
    touch_tap_n: "Tik met de stylus het midden van het kruisje aan (%s van %s)",
    touch_timeout: "Er werd 30 seconden niets aangetikt, dus de kalibratie is gestopt.", touch_saving: "Bezig...",
    res_forced: "Er staat een klein scherm aan in alnasl-screen.txt op de SD-kaart: dat bepaalt het beeld (een scherm op de pinnen heeft één formaat; een 3,5-inch HDMI-scherm neemt MODE=).",
    upd_url: "Waar updates vandaan komen", upd_url_d: "Een https://-adres van een release-index. Laat de standaard staan tenzij het Alnasl-team iets anders zegt.",
    upd_freeze: "Toernooipauze (Automatische updates pauzeren)", upd_freeze_d: "Slaat nachtelijke automatische updates en herstarts over tijdens een toernooi. Handmatig bijwerken blijft mogelijk.",
    upd_frozen_badge: "Auto-updates gepauzeerd",
    time_title: "Tijd en NTP", time_tz: "Tijdzone", time_ntp: "Lokale NTP-server (niet verplicht)",
    time_ntp_note: "IP-adres of hostnaam (gescheiden door spaties) voor offline zalen. Laat leeg voor standaard NTP.",
    time_synced: "gesynchroniseerd", time_unsynced: "niet gesynchroniseerd", time_saved: "Tijdinstellingen opgeslagen.",
    bad_timezone: "Onbekende of ongeldige tijdzone (bijvoorbeeld: Europe/Brussels of UTC).", bad_ntp: "Ongeldig NTP-serveradres of ongeldige hostnaam.",
    hw_undervoltage: "Te lage spanning gedetecteerd. Controleer de voeding en de USB-C-kabel.",
    hw_throttled: "CPU-beperking gedetecteerd (voeding of temperatuur).",
    hw_data_failed: "Datapartitie kon niet worden aangekoppeld. Instellingen en zaalgegevens worden NIET blijvend opgeslagen.",
    info_litestream: "Replica-back-up", info_ls_running: "actief", info_ls_configured: "ingesteld", info_ls_off: "niet ingesteld", info_ls_missing: "niet geinstalleerd",
    info_data: "Datapartitie", info_data_ok: "aangekoppeld", info_data_fail: "NIET AANGEKOPPELD", info_power: "Voeding", info_power_ok: "OK", info_power_warn: "waarschuwing",
    cmp_menu: "Menu", cmp_qr_setup: "Scan om deze kast in te stellen", cmp_qr_in: "Scan om deze kast te bereiken", cmp_qr_url: "Scan voor %s",
    cmp_qr_none: "Nog geen netwerk", cmp_qr_none_d: "Steek een netwerkkabel in, of wacht: de installatiehotspot komt terug als geen netwerk werkt.",
    cmp_qr_in_t: "Installatiehotspot over %s", cmp_qr_in_d: "De kast wacht eerst een paar minuten, voor het geval het netwerk terugkomt.", cmp_qr_now: "Nu starten",
    cmp_qr_wait: "De installatiehotspot start", cmp_qr_wait_d: "Zo meteen verschijnt hier een QR-code. Geen wifi-adapter? Steek een netwerkkabel in.",
    cmp_status_in: "Status over %s", cmp_status: "Status", cmp_none: "geen", cmp_hotspot: "installatiehotspot", cmp_running: "draait", cmp_stopped: "gestopt",
    cmp_wait: "Wachten op de kast...", cmp_t_role: "Gebruik", cmp_t_pin: "Pincode", cmp_t_qr: "Toon de QR-code",
    cmp_t_logs: "Laatste logs", cmp_t_upd: "Bijwerken", lg_normal: "Normaal", lg_warn: "Waarschuwingen", lg_err: "Fouten", lg_none: "Niets op dit niveau.",
    lg_up: "Ouder", lg_down: "Nieuwste", lg_paused: "Gepauzeerd: je scrolde omhoog. Nieuwste gaat terug naar het einde.",
    pin: "Pincode", pin_tile: "Wie er vanuit de zaal in mag", pin_now: "De pincode nu", pin_none: "nog niet gemaakt (dat gebeurt bij de volgende start)",
    pin_d: "Elke browser elders in de zaal typt deze code voor hij iets van deze kast te zien krijgt. Dit scherm heeft hem nooit nodig. 6 tot 64 tekens; hij staat ook op de SD-kaart (alnasl-pin.txt).",
    pin_new: "Nieuwe pincode", pin_random: "Nieuwe willekeurige pincode", pin_saved: "Opgeslagen. %s start opnieuw om hem te gebruiken; elke andere browser moet de nieuwe pincode geven.",
    pin_short: "Minstens 6 tekens.", pin_long: "Hoogstens 64 tekens.", pin_edges: "Geen spatie aan het begin of het eind.",
    pin_control: "Alleen gewone tekens, geen onzichtbare.", app_missing: "De app staat niet op deze kast.", pin_failed: "De kast kon de pincode niet wijzigen. Probeer het opnieuw.",
    // v7.5 + v7.7: the nunki panel (Zaalschermen, Schermen, Live borden); the only Dutch pages on the box's own screens
    nk: "Zaalschermen", nk_tile: "Live, pauze, zwart, toernooi, geluid", nk_down: "Nunki antwoordt niet. Misschien start het nog; blijft dit zo, herstart dan de kast.",
    nk_old: "Deze Nunki is te oud voor deze knoppen. Werk Nunki (of de kast) bij en probeer het opnieuw.", nk_refused: "Nunki weigerde dat.",
    nk_bad: "Nunki antwoordde iets wat deze pagina niet begrijpt.", nk_screen: "Zaalscherm %s", nk_live: "Live", nk_paused: "Pauze", nk_black: "Zwart",
    nk_tour: "Toernooi", nk_auto: "Keuze van Nunki", nk_pick: "Welk toernooi op zaalscherm %s?", nk_sound: "Geluid", nk_on: "Aan", nk_off: "Uit",
    nk_status: "Nunki %s, %s van %s toernooien verbonden", nk_more: "Meer", nk_one: "Deze Nunki stuurt één zaalscherm.", nk_src: "Toont", nk_src_hall: "Uitzending", nk_src_web: "Webpagina",
    nk_src_old: "Deze Nunki is ouder dan 0.8.0 en kan niet veranderen wat een scherm toont. Werk Nunki (of de kast) bij en probeer het opnieuw.",
    nk_src_pick: "Webpagina op zaalscherm %s", nk_src_url: "Adres (https://...)", nk_src_set: "Tonen", nk_src_none: "Nog geen adres.", nk_countdown: "Aftellen loopt",
    nk_src_boards: "Live borden", cmp_t_lang: "Taal",
    scr: "Schermen", scr_tile: "Eén of twee monitoren, welke is welke", scr_only: "Alleen een Nunki-kast stuurt twee monitoren. Zet de kast eerst op Nunki.",
    scr_1: "1. Wat de monitoren tonen", scr_2: "2. Welke monitor is welke", scr_3: "3. Gedraaid", scr_4: "4. Toernooien", scr_conn: "Nu verbonden: %s", scr_t1: "Opstelling", scr_t2: "Monitoren", scr_t3: "Toernooien",
    scr_none: "geen monitor", scr_ident: "Schermen aanwijzen", scr_ident_d: "Zet acht seconden lang een groot nummer op elke monitor.", scr_swap: "De twee monitoren omwisselen",
    scr_save: "Opslaan en de schermen herstarten", scr_saved: "Opgeslagen. De schermen starten ermee opnieuw; dat duurt ongeveer een halve minuut.",
    scr_fallback: "Er is maar één monitor verbonden: die toont de uitzending tot de tweede terug is.", scr_tour_later: "Nunki antwoordt niet; kies de toernooien later bij Zaalschermen.",
    lay_auto: "Automatisch", lay_auto_d: "Eén monitor: de uitzending. Twee: beheer op HDMI 0, uitzending op HDMI 1.",
    lay_single: "Eén uitzending", lay_single_d: "Alleen de eerste monitor; een tweede blijft donker.", lay_manage: "Beheer + uitzending",
    lay_manage_d: "De eigen pagina van Nunki op de ene, het zaalscherm op de andere.", lay_mirror: "Spiegelen", lay_mirror_d: "Dezelfde uitzending op beide.",
    lay_two: "Twee toernooien", lay_two_d: "Zaalscherm 1 en zaalscherm 2, elk met een eigen toernooi.",
    rot_normal: "Normaal", rot_right: "Rechts", rot_inverted: "Ondersteboven", rot_left: "Links", job_manage: "Beheer", job_hall1: "Zaal 1", job_hall2: "Zaal 2",
    not_nunki: "Alleen een Nunki-kast doet dit.", rm: "Toegang op afstand",
    lb: "Live borden", lb_tile: "De borden van OpenResults op de monitoren, ronde na ronde", lb_s_tour: "Welk toernooi?",
    lb_auto: "Wat er nu speelt", lb_auto_d: "Keuze van Nunki", lb_nores: "niet op OpenResults", lb_none: "Nunki kent nog geen toernooi.",
    lb_scr: "Scherm %s (%s)", lb_how: "Hoeveel borden? Het volgende scherm gaat verder waar dit ophoudt.", lb_all: "Alle", lb_range: "Van - tot",
    lb_from: "Van bord", lb_to: "Tot bord", lb_ok: "OK", lb_hall: "Uitzending", lb_same: "Zelfde als scherm 1", lb_off: "Uit",
    lb_sel: "Borden %s", lb_sel_all: "Alle borden", lb_res: "Resolutie", lb_automode: "Automatisch (%s)", lb_sum: "Nakijken", lb_done: "Klaar",
    lb_nores_d: "Dit toernooi staat niet op OpenResults: de schermen zeggen dat tot het er wel op staat.",
    lb_applying: "Bezig met de schermen...", lb_applied: "Staat op de schermen. Ze volgen vanzelf de volgende ronde.",
    lb_restart: "Staat op de schermen. Ze starten ervoor opnieuw: ongeveer een halve minuut.", lb_nunki: "Scherm %s: %s",
    lb_keep_q: "Deze resolutie houden?", lb_keep_d: "Is het beeld niet goed, doe dan niets: het gaat vanzelf terug over", lb_reverted: "De vorige resolutie is terug.",
    bad_boards: "Die borden zijn geen keuze die Nunki aanneemt.", bad_mode: "Die resolutie biedt deze monitor niet aan.",
    bad_show: "Dat kan een scherm niet tonen.", bad_screens: "Er werden geen schermen opgegeven.", bad_id: "Dat is geen toernooi.",
  },
};
let LANG = "en";
const t = (k) => (TX[LANG] && TX[LANG][k]) || TX.en[k] || k;
const tf = (k, ...a) => { let i = 0; return t(k).replace(/%s/g, () => String(a[i++] ?? "")); };

/* --------------------------------------------------------- helpers ------ */
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v == null) continue;
    if (k === "class") el.className = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "value") el.value = v;
    else if (k === "checked") el.checked = !!v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const c of kids.flat(Infinity)) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(String(c)));
  return el;
}
const $ = (s, r = document) => r.querySelector(s);
// replaceChildren as h() takes children: a missing one is missing, not the word "null" on the screen
const put = (el, ...kids) => el.replaceChildren(...kids.flat(Infinity).filter((c) => c != null && c !== false));
// a panel 360 px high or less: pages are cut into tabs and steps there instead of running off the bottom
const short = () => window.matchMedia("(max-height: 360px)").matches;
async function api(path, body) {
  const opt = body === undefined ? {} : { method: "POST", headers: { "Content-Type": "application/json", "X-Alnasl-Setup": "1" }, body: JSON.stringify(body) };
  const r = await fetch(path, opt);
  let j = {};
  try { j = await r.json(); } catch (e) { /* empty */ }
  if (!r.ok) throw new Error(j.error || t("error"));
  return j;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function bars(dbm) {
  const n = dbm >= -55 ? 4 : dbm >= -65 ? 3 : dbm >= -75 ? 2 : 1;
  return h("span", { class: "bars" }, [1, 2, 3, 4].map((i) => h("i", { class: i <= n ? "on" : "", style: "height:" + (6 + i * 4) + "px" })));
}
const fmtBytes = (b) => (b >= 1e9 ? (b / 1e9).toFixed(1) + " GB" : Math.round(b / 1e6) + " MB");
function fmtUp(s) { const d = Math.floor(s / 86400), hh = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60); return (d ? d + "d " : "") + hh + "h " + m + "m"; }

let S = { layouts: [], keyboard: {}, services: {}, scale: "100", done: false };
let WIZ = false;          // true while the first-run sequence is on screen
const app = $("#app");

function modal(content) { const m = $("#modal"); m.replaceChildren(h("div", { class: "box" }, content)); m.hidden = false; return () => { m.hidden = true; m.replaceChildren(); }; }
function msg(kind, text) { return h("div", { class: "msg " + kind }, text); }
function busy(text) { return h("p", {}, h("span", { class: "spin" }), text); }

function shell(title, body, opts = {}) {
  const top = h("div", { class: "top" },
    // v7.4.1: on a short screen the back button lives here and the page drops its own back row and title.
    opts.back ? h("button", { class: "btn sm top-back", id: "top-back", onclick: () => (opts.back[2] || go)(opts.back[0]) }, "← " + opts.back[1]) : null,
    h("div", { class: "brand" }, "Alnasl"),
    h("div", { class: "dim" }, title),
    h("div", { class: "sp" }),
    S.compact || opts.langToggle !== false ? themeToggle() : null,
    opts.home ? h("button", { class: "btn sm", id: "top-menu", onclick: () => go(menuPath()) }, t("menu")) : null);
  app.replaceChildren(top, h("div", { class: "page" }, body));
  closeOsk();
}
// Dark or light. The choice is the box's (the server keeps it); this browser remembers it too, so the
// first paint after a restart is already the right one instead of a dark flash.
function applyTheme(th) {
  const light = th === "light";
  document.documentElement.toggleAttribute("data-light", light);
  try { localStorage.setItem("alnasl-theme", light ? "light" : "dark"); } catch (e) { /* ignore */ }
}
try { applyTheme(localStorage.getItem("alnasl-theme")); } catch (e) { /* ignore */ }
function themeToggle() {
  const light = S.theme === "light";
  return h("button", { class: "btn sm", id: "theme-toggle", "aria-label": light ? t("theme_dark") : t("theme_light"),
    onclick: async () => { S.theme = light ? "dark" : "light"; applyTheme(S.theme); await api("/api/theme", { theme: S.theme }).catch(() => 0); route(); } },
    light ? t("theme_dark") : t("theme_light"));
}

/* ------------------------------------------ on-screen keyboard (touch) -- */
const OSK_ROWS = {
  azerty: ["azertyuiop", "qsdfghjklm", "wxcvbn"],
  qwertz: ["qwertzuiop", "asdfghjkl", "yxcvbnm"],
  qwerty: ["qwertyuiop", "asdfghjkl", "zxcvbnm"],
};
const OSK_SYM = ["1234567890", "-/:;()&@\"", ".,?!'_#%+="];
let oskTarget = null, oskShift = false, oskSym = false;
function oskKind() {
  const id = (S.keyboard && S.keyboard.KBD_ID) || "be";
  return id === "be" || id === "fr" ? "azerty" : id === "de" ? "qwertz" : "qwerty";
}
function oskDraw() {
  const o = $("#osk");
  const rows = oskSym ? OSK_SYM : OSK_ROWS[oskKind()];
  const key = (c) => h("button", { type: "button", onpointerdown: (e) => { e.preventDefault(); oskType(oskShift && !oskSym ? c.toUpperCase() : c); } }, oskShift && !oskSym ? c.toUpperCase() : c);
  const num = oskSym ? null : h("div", { class: "kr" }, [..."1234567890"].map(key));
  o.replaceChildren(
    h("div", { class: "pre", id: "osk-pre" }),
    num,
    ...rows.map((r, i) => h("div", { class: "kr" },
      i === 2 && !oskSym ? h("button", { type: "button", class: "w" + (oskShift ? " on" : ""), onpointerdown: (e) => { e.preventDefault(); oskShift = !oskShift; oskDraw(); } }, "Shift") : null,
      [...r].map(key),
      i === 2 ? h("button", { type: "button", class: "w", onpointerdown: (e) => { e.preventDefault(); oskType("\b"); } }, "⌫") : null)),
    h("div", { class: "kr" },
      h("button", { type: "button", class: "w", onpointerdown: (e) => { e.preventDefault(); oskSym = !oskSym; oskDraw(); } }, oskSym ? "ABC" : "123/#"),
      key("@"), key("."), key("-"), key("_"),
      h("button", { type: "button", class: "spc", onpointerdown: (e) => { e.preventDefault(); oskType(" "); } }, "space"),
      h("button", { type: "button", class: "w", onpointerdown: (e) => { e.preventDefault(); closeOsk(); } }, "▾")));
  oskPreview(false);  // a redraw (Shift, 123/#) must not blank the line that shows the typing
}
function oskType(c) {
  const el = oskTarget; if (!el) return;
  const s = el.selectionStart ?? el.value.length, e = el.selectionEnd ?? s;
  if (c === "\b") { if (s === e && s > 0) { el.setRangeText("", s - 1, e, "end"); } else { el.setRangeText("", s, e, "end"); } }
  else el.setRangeText(c, s, e, "end");
  el.dispatchEvent(new Event("input", { bubbles: true }));
  if (oskShift) { oskShift = false; oskDraw(); }
  oskPreview(c !== "\b");
}
// The keyboard covers most of a small screen, field included, so it repeats the field on its own
// top line: its label, what has been typed, and a Done key. A password shows dots, the last key
// typed stays readable for a moment, the way phones do it.
let oskPeek = null;
function oskPreview(typed) {
  const p = $("#osk-pre"), el = oskTarget; if (!p || !el) return;
  const lab = el.closest("label") && el.closest("label").querySelector("span");
  let v = el.value;
  if (el.type === "password") {
    clearTimeout(oskPeek);
    const last = typed && v.length ? v.slice(-1) : "";
    v = "•".repeat(Math.max(0, v.length - (last ? 1 : 0))) + last;
    if (last) oskPeek = setTimeout(() => oskPreview(false), 1200);
  }
  put(p,
    lab ? h("span", { class: "l" }, lab.textContent) : null,
    h("span", { class: "v" + (v ? "" : " empty") }, v || el.placeholder || ""),
    h("button", { type: "button", class: "w done", onpointerdown: (e) => { e.preventDefault(); closeOsk(); } }, t("done")));
  const vs = p.querySelector(".v"); vs.scrollLeft = vs.scrollWidth;  // a long value shows its end, where the typing is
}
function closeOsk() { $("#osk").hidden = true; document.body.classList.remove("osk-open"); oskTarget = null; }
function openOsk(el) { oskTarget = el; oskDraw(); $("#osk").hidden = false; document.body.classList.add("osk-open"); setTimeout(() => el.scrollIntoView({ block: "center", behavior: "smooth" }), 50); }
function field(label, attrs) {
  const input = h("input", Object.assign({ type: "text", autocomplete: "off", autocapitalize: "off", spellcheck: "false", inputmode: "none" }, attrs));
  input.addEventListener("focus", () => openOsk(input));
  input.addEventListener("click", () => openOsk(input));
  return { el: h("label", { class: "f" }, h("span", {}, label), input), input };
}

/* ---------------------------------------------------------- routing ----- */
// Every entry go() makes knows how many of this app's pages lie under it, so a Back button can be the browser's own
// Back: to the page one came from (the stylus menu, Hall screens), not to a fixed one.
const depth = () => (history.state && history.state.n) || 0;
function go(path) { history.pushState({ n: depth() + 1 }, "", path); route(); }
// `home`: where Back leads with nothing under this page (the browser was restarted straight onto it).
function goBack(home) { if (depth() > 0) history.back(); else go(home); }
// The menu: on the panel the stylus menu over the compact page, elsewhere the menu page.
const menuPath = () => (S.compact ? "/compact?menu=1" : "/menu");
window.addEventListener("popstate", route);

// The panel's stylus is a mouse to X, and a mouse that drags selects text: a long page could only be moved by its
// scrollbar. On the panel a drag moves what is under it, and the click that ends the drag is not a click.
const DRAG_SLOP = 10;     // px: a resistive panel jitters on a plain tap
let DRAG = null;
function scroller(el) {
  for (; el && el !== document.documentElement; el = el.parentElement) {
    if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)) return el;
  }
  return null;
}
document.addEventListener("pointerdown", (e) => {
  DRAG = null;
  // not on the things that use a drag themselves
  if (!S.compact || e.pointerType !== "mouse" || e.button !== 0 || e.target.closest("input, select, textarea, #osk, .hold, .calib")) return;
  const el = scroller(e.target);
  if (el) DRAG = { el, y: e.clientY, top: el.scrollTop, moved: false };
}, true);
document.addEventListener("pointermove", (e) => {
  if (!DRAG || !(e.buttons & 1)) return;
  const d = e.clientY - DRAG.y;
  if (!DRAG.moved && Math.abs(d) < DRAG_SLOP) return;
  DRAG.moved = true;
  DRAG.el.scrollTop = DRAG.top - d;
}, true);
document.addEventListener("pointerup", () => {
  if (!DRAG || !DRAG.moved) { DRAG = null; return; }
  DRAG = null;
  const eat = (e) => { e.preventDefault(); e.stopPropagation(); };
  window.addEventListener("click", eat, true);
  setTimeout(() => window.removeEventListener("click", eat, true), 0);
}, true);

// Heartbeat: tells the box which page is open. The kiosk watchdog never restarts
// the browser while this is fresh, and a browser that is restarted anyway
// returns to this page (the server remembers it, including the tab and step).
let FIRST_PING = true, LEAVING = false;
// v7.5: which window this is on a box with more than one (screen.html stores it): "panel" (the touch panel next
// to the HDMI screens: its pings must not move the HDMI window's remembered page) or "hdmi" (never compact).
const WHERE = (() => { try { return localStorage.getItem("alnasl-where") || ""; } catch (e) { return ""; } })();
function ping() {
  if (LEAVING) return Promise.resolve();
  const at = (location.pathname + location.search).replace("?menu=1", "");
  const q = "?p=" + encodeURIComponent(at) + (FIRST_PING ? "&first=1" : "") + (WHERE === "panel" ? "&w=panel" : "");
  FIRST_PING = false;
  return api("/api/ping" + q).catch(() => 0);
}
async function leaveToAlnasl() { LEAVING = true; await api("/api/ping?p=").catch(() => 0); }
setInterval(() => { if (location.pathname !== "/") ping(); }, 8000);
// The tab / step live in the address (and sessionStorage), so a reload comes back to the same place.
function qget(k) { return new URLSearchParams(location.search).get(k); }
function qset(obj) {
  const q = new URLSearchParams(location.search);
  for (const [k, v] of Object.entries(obj)) { if (v == null) q.delete(k); else q.set(k, v); }
  const s = q.toString();
  history.replaceState(history.state, "", location.pathname + (s ? "?" + s : ""));
  ping();
}

// v7.7: the pages of a nunki box's touch panel that may speak Dutch (see route)
const NL_PAGES = ["/compact", "/nunki", "/settings/screens", "/liveboards"];
async function route() {
  const p = location.pathname;
  try {
    S = Object.assign(S, await api("/api/state"));
    // The box's own screens are English, HDMI too. v7.7, one exception: a nunki box's touch panel (the compact page and
    // its stylus menu, Hall screens, Screens, Live boards) speaks Dutch once its Language tile says so (S.lang).
    LANG = S.lang === "nl" && NL_PAGES.includes(p) && roleNow() === "nunki" ? "nl" : "en";
    applyTheme(S.theme);
    if (WHERE === "hdmi") S.compact = false;   // the panel is compact; the HDMI monitor beside it is not
    document.documentElement.classList.toggle("panel", !!S.compact);   // thin scrollbars where a drag scrolls
  } catch (e) { shell("", [msg("bad", t("error")), h("button", { class: "btn", onclick: route }, t("retry"))], { langToggle: false }); return; }
  ping();
  compactStop();
  if (p === "/compact") return compactPage();
  if (p === "/nunki") return nunkiPage();
  if (p === "/liveboards") return liveBoardsPage();
  if (p === "/setup") {
    WIZ = true;
    const st = Number(qget("step") ?? sessionStorage.getItem("wizstep") ?? 0);
    return wizard(st >= 0 && st < STEPS.length ? st : 0);
  }
  WIZ = false;
  if (p === "/settings" || p.startsWith("/settings/")) return settings(p.split("/")[2] || "");
  if (p === "/info") return infoPage();
  if (p === "/diag") return diagPage();
  if (p === "/help") return helpPage();
  if (p === "/logs") return logsPage();
  return menu();
}

/* ------------------------------------------------- setup hotspot card -- */
// docs/captive-portal.md: while the box has its setup hotspot on, its screen says how to join it.
function hotspotCard() {
  const holder = h("div", { id: "hotspot-card" });
  api("/api/hotspot").then((s) => {
    if (!s.active || !s.ssid || !s.password) return;
    holder.replaceChildren(h("div", { class: "card" }, h("h2", {}, t("hs_title")), h("p", { class: "dim small" }, t("hs_d")),
      h("dl", { class: "kv" }, h("dt", {}, t("hs_ssid")), h("dd", {}, s.ssid), h("dt", {}, t("hs_pw")), h("dd", {}, s.password))));
  }).catch(() => 0);
  return holder;
}

/* ------------------------------------------------------ compact screen -- */
// v7.4 (docs/spi-screens.md): a panel on the pins shows this instead of the menu and the role's page. It has to
// work with nobody touching it: a QR code (always before setup, and for two minutes after every start), then the
// box's status, both refreshed by themselves. The server decides which (AlnaslSetup.Compact); a working stylus
// adds one Menu button, and the menu's tiles lead to the pages that already fit a small screen.
let CMP_TIMER = null, CMP_FORCE_QR = false;
let PAGE_TIMER = null;    // v7.5: the pages that ask again by themselves (hall screens, remote access)
function compactStop() {
  if (CMP_TIMER) { clearInterval(CMP_TIMER); CMP_TIMER = null; }
  if (PAGE_TIMER) { clearInterval(PAGE_TIMER); PAGE_TIMER = null; }
}
function qrCanvas(rows) {
  const n = rows.length, quiet = 4;
  const W = window.innerWidth, H = window.innerHeight;   // portrait: the code on top, the text below
  const room = H > W ? Math.min(W - 16, Math.floor(H * 0.55)) : Math.min(H - 16, Math.floor(W * 0.58));
  const m = Math.max(1, Math.floor(room / (n + 2 * quiet)));
  const side = m * (n + 2 * quiet);
  const c = h("canvas", { class: "cmp-code", id: "cmp-code", width: side, height: side, "aria-label": "QR" });
  const g = c.getContext("2d");
  g.fillStyle = "#fff"; g.fillRect(0, 0, side, side);
  g.fillStyle = "#000";
  rows.forEach((r, y) => { for (let x = 0; x < n; x++) if (r[x] === "1") g.fillRect((x + quiet) * m, (y + quiet) * m, m, m); });
  return c;
}
const mmss = (s) => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
function cmpMenuBtn(r) {
  // The menu is an entry of its own in the history: Back from a page it opened lands in it again.
  const open = () => { history.pushState({ n: depth() + 1 }, "", "/compact?menu=1"); compactMenu(r); };
  return r.touch ? h("button", { class: "btn cmp-menu", id: "cmp-menu", onclick: open }, t("cmp_menu")) : null;
}
function compactQr(r) {
  const q = r.qr || {};
  let title, lines;
  if (q.kind === "hotspot") {
    title = r.done ? t("cmp_qr_in") : t("cmp_qr_setup");
    lines = [h("p", { class: "cmp-big" }, q.ssid), h("p", { class: "dim" }, t("hs_pw") + ": ", h("b", { class: "cmp-pw" }, q.password))];
  } else if (q.kind === "url") {
    title = tf("cmp_qr_url", ROLE_NAME[canonRole(r.role) || "alnasl"]);
    // the page asks a phone for the box's PIN; whoever scans this is standing at the box's own screen
    lines = [h("p", { class: "cmp-big cmp-url" }, q.url.replace(/^http:\/\//, "").replace(/\/$/, "")),
      r.pin ? h("p", { class: "dim", id: "cmp-qr-pin" }, t("pin") + " ", h("b", { class: "cmp-pin-v" }, r.pin)) : null];
  } else if (q.starts_in > 0) {
    // The box waits before it takes the radio (a hall router that reboots comes back); say how long,
    // and let a finger skip the wait.
    title = tf("cmp_qr_in_t", mmss(q.starts_in));
    lines = [h("p", { class: "dim" }, t("cmp_qr_in_d")),
      r.touch ? h("button", { class: "btn primary cmp-menu", id: "cmp-hs-now", onclick: async (e) => {
        e.currentTarget.disabled = true;
        await api("/api/hotspot/start", {}).catch(() => 0);
        compactDraw();
      } }, t("cmp_qr_now")) : null];
  } else {
    title = r.done ? t("cmp_qr_none") : t("cmp_qr_wait");
    lines = [h("p", { class: "dim" }, r.done ? t("cmp_qr_none_d") : t("cmp_qr_wait_d"))];
  }
  const foot = r.qr_left > 0 ? h("p", { class: "cmp-count", id: "cmp-count" }, tf("cmp_status_in", mmss(r.qr_left))) :
    CMP_FORCE_QR ? h("button", { class: "btn cmp-menu", id: "cmp-back", onclick: () => { CMP_FORCE_QR = false; compactDraw(); } }, t("cmp_status")) : null;
  return h("div", { class: "cmp cmp-qr", id: "cmp-qr" },
    q.kind === "none" ? h("div", { class: "cmp-code cmp-nocode" }, h("span", { class: "spin" })) : qrCanvas(r.rows || []),
    h("div", { class: "cmp-side" }, h("div", { class: "cmp-brand" }, "Alnasl"), h("h2", {}, title), lines, foot, CMP_FORCE_QR ? null : cmpMenuBtn(r)));
}
function cmpRow(ok, label, value) {
  return h("div", { class: "cmp-row" }, h("i", { class: "dot " + (ok ? "ok" : "bad") }), h("span", { class: "cmp-k" }, label), h("span", { class: "cmp-v" }, value));
}
function compactStats(r) {
  const role = canonRole(r.role) || "alnasl";
  const eth = (r.addrs || []).filter((a) => a.iface === "eth0").map((a) => a.ip);
  const wl = (r.addrs || []).filter((a) => a.iface === "wlan0").map((a) => a.ip);
  return h("div", { class: "cmp cmp-stats", id: "cmp-stats" },
    h("div", { class: "cmp-head" },
      h("div", {}, h("div", { class: "cmp-role" }, ROLE_NAME[role]), h("div", { class: "dim small" }, t("m_" + role + "_d"))),
      h("span", { class: "pill " + (r.role_up ? "ok" : "bad"), id: "cmp-app" }, r.role_up ? t("st_up") : t("st_down"))),
    h("div", { class: "cmp-rows" },
      cmpRow(eth.length > 0, t("ethernet"), eth.join("  ") || t("cmp_none")),
      cmpRow(wl.length > 0, t("wifi"), wl.join("  ") || (r.hotspot && r.hotspot.active ? t("cmp_hotspot") + " " + (r.hotspot.ssid || "") : t("cmp_none"))),
      // v7.5: remote access connected: where to reach the box (and its app) from the tailnet
      r.tailscale ? cmpRow(true, "Tailscale", r.tailscale.ip + (r.role_port ? ":" + r.role_port : "")) : null,
      r.role_port ? cmpRow(r.role_up, ROLE_NAME[role], r.role_up ? t("cmp_running") : t("cmp_stopped")) : null,
      // the box's access PIN: this panel is the box's own screen (alnasl-pin); a phone needs it, this screen never
      h("div", { class: "cmp-row cmp-pin-row", id: "cmp-pin" }, h("span", { class: "cmp-k" }, t("pin")), h("span", { class: "cmp-v cmp-pin-v" }, r.pin || "-"))),
    h("div", { class: "cmp-foot" },
      h("span", { class: "dim small" }, (r.hostname || "") + (r.version ? "  |  v" + r.version : "") + (r.debug_ssh ? "  |  DEBUG SSH" : "")),
      // v7.5: on a nunki box the panel is the hall screens' remote control: one big button straight there
      r.touch && role === "nunki" ? h("button", { class: "btn primary cmp-menu", id: "cmp-nunki", onclick: () => go("/nunki?from=compact") }, t("nk")) : null,
      cmpMenuBtn(r)));
}
async function compactDraw() {
  let r;
  try { r = await api("/api/compact" + (CMP_FORCE_QR ? "?qr=1" : "")); }
  catch (e) { app.replaceChildren(h("div", { class: "cmp" }, h("p", {}, h("span", { class: "spin" }), t("cmp_wait")))); return; }
  if (location.pathname !== "/compact" || !$("#modal").hidden) return;   // a menu or dialog is open: leave it be
  app.replaceChildren(r.view === "stats" ? compactStats(r) : compactQr(r));
  return r;
}
function compactPage() {
  compactStop();
  closeOsk();
  // opened once, on arrival: the four-second redraw below must not bring a closed menu back
  compactDraw().then((r) => { if (r && qget("menu")) compactMenu(r); });
  CMP_TIMER = setInterval(compactDraw, 4000);
}
// The stylus menu: few, big tiles. Everything else (tournaments, a reset) is the phone's, via the QR. v7.7: Last logs and Update.
function compactMenu(r) {
  const role = canonRole(r.role) || "alnasl";
  const done = (fn) => () => { close(); fn(); };                // to a page: this entry stays the menu's
  const stay = (fn) => done(() => { qset({ menu: null }); fn(); });  // stays on the compact page
  const again = () => compactMenu(r);                             // a dialog that is cancelled returns here
  const roleTiles = [];
  if (role === "nunki") {
    roleTiles.push(
      tile(t("nk"), "", done(() => go("/nunki?from=compact"))),
      tile(t("lb"), "", done(() => go("/liveboards?from=compact"))),
      tile(t("scr"), "", done(() => go("/settings/screens?from=compact"))),
      // v7.7: the nunki panel's own language, English or Dutch; every other page of the box stays English
      tile(t("cmp_t_lang"), LANG === "nl" ? "Nederlands" : "English", stay(async () => {
        S.lang = LANG === "nl" ? "en" : "nl";
        await api("/api/lang", { lang: S.lang }).catch(() => 0);
        route();
      }))
    );
  } else if (role === "polis") {
    roleTiles.push(tile(t("printers"), "", done(() => go("/settings/printers?from=compact"))));
  }
  const close = modal([h("div", { id: "cmp-tiles" },
    h("div", { class: "menu-sec-h" }, t("m_sec_std")),
    h("div", { class: "cmp-tiles", id: "cmp-tiles-std" },
      tile(t("cmp_t_role"), ROLE_NAME[role], done(() => modeDialog(again))),
      tile(t("cmp_t_pin"), "", done(() => go("/settings/pin?from=compact"))),
      tile(t("wifi"), "", done(() => go("/settings/network?tab=wifi&from=compact"))),
      tile(t("rm"), "", done(() => go("/settings/remote?from=compact"))),
      tile(t("cmp_t_logs"), "", done(() => go("/logs?from=compact"))),
      // the menu's own System updates page (updPage), stylus-sized: one updater, two ways in
      tile(t("cmp_t_upd"), "", done(() => go("/settings/updates?from=compact"))),
      tile(t("cmp_t_qr"), "", stay(() => { CMP_FORCE_QR = true; compactDraw(); })),
      tile(t("touch"), "", done(() => go("/settings/touch?from=compact"))),
      tile(t("power"), "", done(() => powerDialog(again))),
      tile(S.theme === "light" ? t("cmp_t_dark") : t("cmp_t_light"), "", stay(async () => {
        S.theme = S.theme === "light" ? "dark" : "light"; applyTheme(S.theme);
        await api("/api/theme", { theme: S.theme }).catch(() => 0);
      }))),
    roleTiles.length ? h("div", { class: "menu-sec-h" }, tf("m_sec_role", ROLE_NAME[role])) : null,
    roleTiles.length ? h("div", { class: "cmp-tiles", id: "cmp-tiles-role" }, ...roleTiles) : null),
    h("button", { class: "btn cmp-menu", id: "cmp-close", onclick: () => { close(); qset({ menu: null }); compactDraw(); } }, t("close"))]);
}

/* --------------------------------------------------------- last logs ---- */
// v7.7: the stylus menu's Last logs. The journal of the box's services (the units Diagnostics reads), newest at the
// bottom, read-only. It follows the end by itself every three seconds; scrolled up, it holds still until Newest. Older
// and the down arrow page through it, and on the panel so does a drag. Sized in vw/vh like the compact page:
// 320x240, 480x320 and 640x480 alike.
const LG_LEVELS = [["normal", "lg_normal"], ["warning", "lg_warn"], ["error", "lg_err"]];
const lgTwo = (n) => String(n).padStart(2, "0");
function lgTime(ms) {
  if (ms == null) return "--:--:--";
  const d = new Date(ms);
  return lgTwo(d.getHours()) + ":" + lgTwo(d.getMinutes()) + ":" + lgTwo(d.getSeconds());
}
function lgLine(l) {
  const cls = l.p <= 3 ? " bad" : l.p === 4 ? " warn" : "";
  return h("div", { class: "lg-l" + cls }, h("span", { class: "lg-t" }, lgTime(l.ts)), " ", h("span", { class: "lg-s" }, l.src), " ", l.msg);
}
function logsPage() {
  compactStop();
  closeOsk();
  const level = LG_LEVELS.some(([l]) => l === qget("level")) ? qget("level") : "normal";
  let follow = true;
  const box = h("div", { class: "lg-lines", id: "lg-lines" }, busy("..."));
  const note = h("div", { class: "lg-note", id: "lg-note", hidden: true }, t("lg_paused"));
  const atEnd = () => box.scrollHeight - box.scrollTop - box.clientHeight < 8;
  box.addEventListener("scroll", () => { follow = atEnd(); note.hidden = follow; });
  const toEnd = () => { follow = true; note.hidden = true; box.scrollTop = box.scrollHeight; draw(); };
  const pageBy = (dir) => box.scrollBy({ top: dir * Math.round(box.clientHeight * 0.8) });
  const lvBtn = ([l, k]) => h("button", { class: "btn lg-lv" + (l === level ? " on" : ""), id: "lg-" + l, "aria-pressed": l === level ? "true" : "false",
    onclick: () => { if (l !== level) { qset({ level: l === "normal" ? null : l }); logsPage(); } } }, t(k));
  app.replaceChildren(h("div", { class: "lg", id: "logs" },
    h("div", { class: "lg-head" }, h("button", { class: "btn lg-back", id: "lg-back", onclick: () => goBack(menuPath()) }, "← " + t("back")), LG_LEVELS.map(lvBtn)),
    box, note,
    h("div", { class: "lg-foot" },
      h("button", { class: "btn", id: "lg-older", onclick: () => pageBy(-1) }, "▲ " + t("lg_up")),
      h("button", { class: "btn", id: "lg-down", "aria-label": "down", onclick: () => pageBy(1) }, "▼"),
      h("button", { class: "btn primary", id: "lg-newest", onclick: toEnd }, t("lg_down") + " ▼▼"))));
  async function draw() {
    if (!document.body.contains(box) || !follow) return;   // scrolled up: hold still
    let r;
    try { r = await api("/api/logs?level=" + level); } catch (e) { box.replaceChildren(msg("bad", e.message)); return; }
    if (!document.body.contains(box) || !follow) return;
    const lines = r.lines || [];
    box.replaceChildren(...(lines.length ? lines.map(lgLine) : [h("p", { class: "dim" }, t("lg_none"))]));
    box.scrollTop = box.scrollHeight;
  }
  PAGE_TIMER = setInterval(draw, 3000);
  draw();
}
/* -------------------------------------------------------------- menu ---- */
function tile(title, desc, fn) {
  return h("button", { class: "tile", onclick: fn }, h("div", { class: "t" }, title), h("div", { class: "d" }, desc));
}
// v7: the box is one of four things (docs/v7-plan.md). The first tile opens that thing's own page.
const ROLES = ["alnasl", "arkab", "polis", "nunki"];
const MODE_CHOICES = ["alnasl", "spare", "arkab", "polis", "nunki"];
const ROLE_NAME = { alnasl: "Alnasl", spare: "Alnasl (Spare)", arkab: "Arkab", polis: "Polis", nunki: "Nunki" };
const ROLE_PORT = { alnasl: 4040, spare: 4040, arkab: 4050, polis: 4061, nunki: 4062 };
const ALIAS = { master: "alnasl", slave: "arkab", spare: "alnasl" };
const canonRole = (w) => { const r = ALIAS[w] || w; return ROLES.includes(r) ? r : null; };
const canonMode = (w) => (w === "spare" ? "spare" : canonRole(w));
function roleNow() { return (S.mode && (canonRole(S.mode.running_role) || canonRole(S.mode.running))) || "alnasl"; }
function roleChosen() { return (S.mode && (canonRole(S.mode.role) || canonRole(S.mode.mode))) || roleNow(); }
function modeNow() { return S.mode && S.mode.running_spare ? "spare" : roleNow(); }
function modeChosen() { return S.mode && S.mode.spare ? "spare" : roleChosen(); }
async function openAlnasl() {
  const r = roleNow();
  if (S.role_up) { await leaveToAlnasl(); location.href = "http://localhost:" + ROLE_PORT[r] + "/"; return; }
  const m = modal([h("p", {}, r === "alnasl" ? t("alnasl_down") : tf("role_down", ROLE_NAME[r])),
    h("button", { class: "btn", onclick: () => m() }, t("close"))]);
}
// An error from the server is a word; the sentence for it, when there is one.
const errText = (e) => (TX.en[e.message] ? t(e.message) : e.message);
// Compact screens (3.5 inch): the status line comes first. Hidden by CSS on big screens.
// Big screens (HDMI): live box telemetry strip, hidden by CSS on compact screens.
function statusStrips(r) {
  const m = modeNow();
  const addr = h("span", { class: "dim" }, "...");
  const hHost = h("span", { class: "box-val" }, "...");
  const hIp = h("span", { class: "box-val" }, "...");
  const hVer = h("span", { class: "box-val" }, "...");
  const hSys = h("span", { class: "box-val" }, "...");
  const alertsBox = h("div", { id: "hw-alerts" });
  api("/api/sysinfo").then((i) => {
    const a = [].concat((i.net && i.net.eth0) || [], (i.net && i.net.wlan0) || []);
    addr.textContent = a.join("  ") || t("st_noaddr");
    hHost.textContent = i.hostname || "-";
    hIp.textContent = a.join(", ") || t("st_noaddr");
    const ver = i.image_release && i.image_release.version
      ? "v" + i.image_release.version + (i.image_release.slot ? " (" + t("upd_slot") + " " + i.image_release.slot + ")" : "")
      : (i.image || "-");
    hVer.textContent = ver;
    const parts = [];
    if (i.temp_c != null) parts.push(i.temp_c + " C");
    if (i.mem_avail != null && i.mem_total != null) parts.push(fmtBytes(i.mem_avail) + " / " + fmtBytes(i.mem_total));
    hSys.textContent = parts.join("  |  ") || "-";
    const warns = [];
    if (i.data_mounted === false) warns.push(msg("bad", t("hw_data_failed") + (i.data_error ? " (" + i.data_error + ")" : "")));
    if (i.undervoltage) warns.push(msg("bad", t("hw_undervoltage")));
    if (i.throttled) warns.push(msg("warn", t("hw_throttled") + (i.throttled_hex ? " (" + i.throttled_hex + ")" : "")));
    alertsBox.replaceChildren(...warns);
  }).catch(() => {
    addr.textContent = "-";
    hHost.textContent = "-";
    hIp.textContent = "-";
    hVer.textContent = "-";
    hSys.textContent = "-";
  });
  const compact = h("div", { class: "card statusbar", id: "status-strip" },
    h("span", { class: "pill " + (S.role_up ? "ok" : "bad") }, ROLE_NAME[m] + " " + (S.role_up ? t("st_up") : t("st_down"))), addr);
  const stat = (label, valEl) => h("div", { class: "box-stat" }, h("span", { class: "box-k" }, label), valEl);
  const hero = h("div", { class: "card box-hero", id: "box-hero" },
    h("div", { class: "box-hero-head" },
      h("span", { class: "box-hero-role" }, ROLE_NAME[m]),
      h("span", { class: "pill " + (S.role_up ? "ok" : "bad") }, S.role_up ? t("st_up") : t("st_down"))),
    h("div", { class: "box-hero-stats" },
      stat(t("hostname"), hHost),
      stat(t("ethernet") + " / " + t("wifi"), hIp),
      stat(t("image"), hVer),
      stat(t("temp") + " / " + t("memory"), hSys)));
  return [alertsBox, compact, hero];
}
// The box's access PIN on the menu's first screen (alnasl-pin): this is the box's own screen, so it shows it.
function pinTile() {
  const el = tile(t("pin"), "...", () => go("/settings/pin"));
  el.id = "menu-pin"; el.classList.add("pin-tile");
  api("/api/pin").then((p) => { el.querySelector(".d").textContent = p.pin || "-"; }).catch(() => { el.querySelector(".d").textContent = "-"; });
  return el;
}
function menu() {
  const r = roleNow();
  const roleTiles = [tile(ROLE_NAME[r], t(r === "alnasl" ? "m_alnasl_d" : "m_" + r + "_d"), openAlnasl)];
  if (r === "nunki") {
    roleTiles.push(
      tile(t("nk"), t("nk_tile"), () => go("/nunki")),
      tile(t("lb"), t("lb_tile"), () => go("/liveboards")),
      tile(t("scr"), t("scr_tile"), () => go("/settings/screens")),
      tile(t("sound"), t("sound_tile"), () => go("/settings/sound"))
    );
  } else if (r === "polis") {
    roleTiles.push(tile(t("printers"), t("printers_tile"), () => go("/settings/printers")));
  }
  shell(t("menu"), [...statusStrips(r), hotspotCard(),
    h("h2", { class: "menu-sec-h", id: "menu-std-h" }, t("m_sec_std")),
    h("div", { class: "grid", id: "menu-std" },
      tile(t("m_settings"), t("m_settings_d"), () => go("/settings")),
      pinTile(),
      tile(t("m_info"), t("m_info_d"), () => go("/info")),
      tile(t("m_help"), t("m_help_d"), () => go("/help")),
      tile(t("m_diag"), t("m_diag_d"), () => go("/diag")),
      tile(t("m_console"), t("m_console_d"), consoleDialog),
      tile(t("m_power"), t("m_power_d"), powerDialog)),
    h("h2", { class: "menu-sec-h", id: "menu-role-h" }, tf("m_sec_role", ROLE_NAME[r])),
    h("div", { class: "grid", id: "menu-role" }, ...roleTiles)]);
}
function consoleDialog() {
  const out = h("div", {});
  const close = modal([h("h2", {}, t("console_title")), h("p", { class: "dim" }, t("console_d")),
    h("div", { class: "row" },
      h("button", { class: "btn primary", onclick: async () => { try { await api("/api/console/show", {}); out.replaceChildren(msg("ok", t("console_back"))); } catch (e) { out.replaceChildren(msg("bad", e.message)); } } }, t("console_show")),
      h("button", { class: "btn danger", onclick: stopScreenDialog }, t("console_stop")),
      h("button", { class: "btn", onclick: () => close() }, t("close"))), h("div", { style: "margin-top:14px" }, out)]);
  function stopScreenDialog() {
    out.replaceChildren(h("div", { class: "msg warn" }, h("p", {}, h("b", {}, t("console_stop_q"))), h("p", { class: "small" }, t("console_stop_note")),
      h("div", { class: "row" },
        h("button", { class: "btn danger", onclick: async () => { try { await api("/api/screen/stop", {}); out.replaceChildren(msg("ok", t("console_stopped"))); } catch (e) { out.replaceChildren(msg("bad", e.message)); } } }, t("yes_stop")),
        h("button", { class: "btn", onclick: () => out.replaceChildren() }, t("cancel")))));
  }
}
function powerDialog(then) {
  const close = modal([h("h2", {}, t("power")), h("p", { class: "dim" }, t("sure")),
    h("div", { class: "row" },
      h("button", { class: "btn primary", onclick: () => doPower("reboot") }, t("restart")),
      h("button", { class: "btn danger", onclick: () => doPower("poweroff") }, t("shutdown")),
      h("button", { class: "btn", id: "power-cancel", onclick: () => { close(); if (typeof then === "function") then(); } }, t("cancel")))]);
  // v6: the boot screen says "Restarting" / "Shutting down" from here to the dark (or back).
  async function doPower(a) { await api("/api/power", { action: a }).catch(() => 0); location.href = "/screen"; }
}

/* -------------------------------------------------------- info page ----- */
async function infoPage() {
  shell(t("info"), busy("..."), { home: true });
  const i = await api("/api/sysinfo");
  const ls = i.litestream || {};
  const lsText = !ls.installed ? t("info_ls_missing")
    : !ls.configured ? t("info_ls_off")
    : (ls.running ? t("info_ls_running") : t("info_ls_configured")) + (ls.scheme ? " (" + ls.scheme + ")" : "");
  const dataVal = i.data_mounted === false
    ? [h("span", { class: "pill bad" }, t("info_data_fail")), i.data_error ? " " + i.data_error : ""]
    : i.data_mounted === true ? h("span", { class: "pill ok" }, t("info_data_ok")) : "-";
  const pwrVal = i.undervoltage || i.throttled
    ? [h("span", { class: "pill bad" }, t("info_power_warn")), " " + [i.undervoltage ? "undervoltage" : "", i.throttled ? "throttled" : ""].filter(Boolean).join(", ") + (i.throttled_hex ? " (" + i.throttled_hex + ")" : "")]
    : h("span", { class: "pill ok" }, t("info_power_ok"));
  const rows = [
    [t("hostname"), i.hostname], [t("model"), i.model], [t("serial"), i.serial], [t("os"), i.os], [t("kernel"), i.kernel],
    [t("image"), i.image_release && i.image_release.version ? "v" + i.image_release.version + (i.image_release.slot ? "  (" + t("upd_slot") + " " + i.image_release.slot + ")" : "") : i.image],
    [t("alnasl_v"), i.alnasl], [t("uptime"), fmtUp(i.uptime)],
    [t("memory"), fmtBytes(i.mem_avail) + " " + t("free") + " / " + fmtBytes(i.mem_total)],
    [t("disk"), fmtBytes(i.disk_free) + " / " + fmtBytes(i.disk_total)], [t("temp"), i.temp_c == null ? "-" : i.temp_c + " °C"],
    [t("info_power"), pwrVal], [t("info_data"), dataVal], [t("info_litestream"), lsText],
    [t("ethernet"), (i.net.eth0 || []).join(", ") || "-"], [t("wifi"), (i.net.wlan0 || []).join(", ") || "-"], [t("disp_path"), i.display],
  ];
  shell(t("info"), h("div", { class: "card" }, h("dl", { class: "kv" }, rows.map(([k, v]) => [h("dt", {}, k), h("dd", {}, v)]))), { home: true });
}

/* ------------------------------------------------------ settings -------- */
/* ------------------------------------------------------ diagnostics ------- */
async function diagPage() {
  shell(t("diag"), busy(t("d_loading")), { home: true });
  let d;
  try { d = await api("/api/diag"); } catch (e) { shell(t("diag"), msg("bad", e.message), { home: true }); return; }
  const scanOut = h("div", {}), saveOut = h("div", {}), logs = h("div", {}, busy(t("d_loading")));
  const mark = (ok) => h("span", { class: "pill " + (ok === true ? "ok" : ok === false ? "bad" : "") }, ok === true ? "OK" : ok === false ? "FAIL" : "?");
  const verdict = h("div", { class: "card" }, h("h2", {}, t("d_wifi_q")),
    msg(d.verdict === "ok" ? "ok" : "bad", t("v_" + d.verdict)),
    d.checks.map((c) => h("div", { class: "chk" }, mark(c.ok), h("b", {}, t("c_" + c.id)), h("span", { class: "dim small" }, c.detail))));
  const bScan = h("button", { class: "btn primary", onclick: async () => {
    bScan.disabled = true; scanOut.replaceChildren(busy(t("scanning")));
    try {
      const r = await api("/api/diag/scan");
      scanOut.replaceChildren(h("div", { class: "card" }, h("h2", {}, t("d_scan_out")),
        h("p", {}, (r.networks || []).length + " " + t("d_scan_found") + (r.elapsed != null ? " (" + r.elapsed + " s)" : "")),
        h("pre", { class: "raw" }, r.raw || r.detail || "")));
    } catch (e) { scanOut.replaceChildren(msg("bad", e.message)); }
    bScan.disabled = false;
  } }, t("d_test_scan"));
  const bSave = h("button", { class: "btn", onclick: async () => {
    bSave.disabled = true; saveOut.replaceChildren(busy(t("d_loading")));
    try { const r = await api("/api/diag/save", {}); saveOut.replaceChildren(msg("ok", t("d_saved").replace("%s", r.file))); }
    catch (e) { saveOut.replaceChildren(msg("bad", e.message)); }
    bSave.disabled = false;
  } }, t("d_save"));
  const sections = d.sections.map((s) => h("details", { class: "card" }, h("summary", {}, t("d_" + s.id)), h("pre", { class: "raw" }, s.text)));
  shell(t("diag"), [h("div", { class: "row", style: "margin-bottom:16px" }, bScan, bSave, h("button", { class: "btn", onclick: diagPage }, t("d_refresh"))),
    scanOut, saveOut, verdict, sections, h("h2", { style: "margin-top:22px" }, t("d_logs")), logs], { home: true });
  try {
    const j = await api("/api/diag/journals");
    logs.replaceChildren(...j.journals.map((u) => {
      const pre = h("pre", { class: "raw" }, u.text || "(empty)");
      const det = h("details", { class: "card" }, h("summary", {}, u.unit), pre);
      det.addEventListener("toggle", () => { if (det.open) pre.scrollTop = pre.scrollHeight; });
      return det;
    }));
  } catch (e) { logs.replaceChildren(msg("bad", e.message)); }
}

/* ------------------------------------------------------------ get help ---- */
// The report goes out over HTTPS and a six-digit code comes back. Outbound only.
const fmtCode = (c) => String(c).replace(/^(\d{3})(\d{3})$/, "$1 $2");
const fmtWhen = (iso) => { const d = new Date(iso); return isNaN(d) ? iso : d.toLocaleString(LANG === "nl" ? "nl-BE" : "en-GB", { dateStyle: "medium", timeStyle: "short" }); };
function helpCode(r) {
  return h("div", { class: "card center", id: "help-code" },
    h("div", { class: "dim" }, t("help_code_label")),
    h("div", { class: "helpcode", id: "help-code-value" }, fmtCode(r.code)),
    h("p", {}, t("help_read").replace("%s", fmtWhen(r.expires_at))));
}
async function helpPage() {
  shell(t("m_help"), busy("..."), { home: true });
  let st; try { st = await api("/api/help"); } catch (e) { shell(t("m_help"), msg("bad", e.message), { home: true }); return; }
  const out = h("div", {}), last = h("div", {});
  const btn = h("button", { class: "btn primary", id: "help-send", onclick: send }, t("help_send"));
  if (st.last) last.replaceChildren(h("p", { class: "dim" }, t("help_last")), helpCode(st.last));
  async function send() {
    btn.disabled = true; last.replaceChildren(); out.replaceChildren(busy(t("help_sending")));
    try {
      const r = await api("/api/help/send", {});
      if (r.ok) { out.replaceChildren(helpCode(r)); }
      else out.replaceChildren(msg("bad", t("help_err_" + r.error) || t("help_err_server_error")));
    } catch (e) { out.replaceChildren(msg("bad", t("help_err_server_error"))); }
    btn.disabled = false; btn.textContent = t("help_again");
  }
  shell(t("m_help"), [h("div", { class: "card" }, h("p", {}, t("help_d")), h("div", { class: "row" }, btn)), out, last], { home: true });
}
function helpSettings() {
  const f = field(t("help_url"), { value: "", id: "help-url" });
  const out = h("div", {});
  api("/api/help").then((st) => { f.input.value = st.url; }).catch(() => 0);
  async function save(url) {
    try { const st = await api("/api/help/url", { url }); f.input.value = st.url; out.replaceChildren(msg("ok", t("help_url_saved"))); }
    catch (e) { out.replaceChildren(msg("bad", e.message === "bad_url" ? t("help_url_bad") : e.message)); }
  }
  sub(t("m_help"), [h("p", { class: "dim" }, t("help_url_d")), f.el, out,
    h("div", { class: "row" }, h("button", { class: "btn primary", id: "help-url-save", onclick: () => save(f.input.value) }, t("save")),
      h("button", { class: "btn", onclick: () => save("") }, t("help_default")))]);
}

/* ---------------------------------------------------- system updates ---- */
// v6 A/B. The box's own train (v6) updates by itself at night; another train (v7) only through
// "Upgrade to v7" and its confirmation here, or Arkab's page, or alnasl-upgrade.txt on the SD card.
let UPD_TIMER = null;
function updPage() {
  // v7.7: opened from the stylus menu: the same page and the same calls, bigger buttons, no address field to type in
  const stylus = qget("from") === "compact";
  const holder = h("div", { id: "upd", class: stylus ? "upd-stylus" : null }, busy("..."));
  const urlF = field(t("upd_url"), { value: "", id: "upd-url" });
  const urlOut = h("div", {});
  async function saveUrl(url) {
    try { const st = await api("/api/system/url", { url }); urlF.input.value = st.index_url || ""; urlOut.replaceChildren(msg("ok", t("help_url_saved"))); }
    catch (e) { urlOut.replaceChildren(msg("bad", e.message === "bad_url" ? t("help_url_bad") : e.message)); }
  }
  const urlCard = h("details", { class: "card", id: "upd-url-card" }, h("summary", {}, t("upd_url")), h("p", { class: "dim small" }, t("upd_url_d")), urlF.el, urlOut,
    h("div", { class: "row" }, h("button", { class: "btn primary", id: "upd-url-save", onclick: () => saveUrl(urlF.input.value) }, t("save")),
      h("button", { class: "btn", onclick: () => saveUrl("") }, t("help_default"))));
  sub(t("upd"), stylus ? [holder] : [holder, urlCard]);
  let first = true;
  const errText = (e) => t("upd_err_" + e.message) !== "upd_err_" + e.message ? t("upd_err_" + e.message) : e.message;
  async function draw() {
    if (!document.body.contains(holder)) { clearInterval(UPD_TIMER); UPD_TIMER = null; return; }
    let s;
    try { s = await api("/api/system"); } catch (e) { holder.replaceChildren(msg("bad", e.message)); return; }
    if (first) { urlF.input.value = s.index_url || ""; first = false; }
    const cards = [];
    const ver = s.version ? "v" + s.version : "?";
    cards.push(h("div", { class: "card" }, h("dl", { class: "kv" },
      h("dt", {}, t("upd_this")), h("dd", { id: "upd-version" }, ver + "  ", h("span", { class: "pill" }, s.train || "?"), s.slot ? h("span", { class: "dim small" }, "  " + t("upd_slot") + " " + s.slot) : null),
      h("dt", {}, t("upd_checked")), h("dd", {}, s.checked_at || t("upd_never")),
      h("dt", {}, t("upd_last")), h("dd", { id: "upd-last" }, s.last_result
        ? [h("span", { class: "pill " + (s.last_result.outcome === "ok" ? "ok" : s.last_result.outcome === "rolled_back" || s.last_result.outcome === "failed" ? "bad" : "") },
            t("upd_r_" + s.last_result.outcome)), " " + s.last_result.when, h("div", { class: "dim small" }, s.last_result.note)]
        : t("upd_none_yet"))),
      s.ab && s.updates_on ? h("p", { class: "note" }, tf("upd_rule", s.train)) : null));
    const freezeCb = h("input", { type: "checkbox", id: "upd-freeze", checked: !!s.updates_frozen, onchange: async () => {
      freezeCb.disabled = true;
      try { await api("/api/system/freeze", { frozen: freezeCb.checked }); draw(); }
      catch (e) { out.replaceChildren(msg("bad", errText(e))); freezeCb.disabled = false; }
    } });
    cards.push(h("div", { class: "card", id: "upd-freeze-card" },
      h("label", { class: "sw" },
        h("div", { class: "grow" },
          h("div", {}, t("upd_freeze"), " ", s.updates_frozen ? h("span", { class: "pill warn" }, t("upd_frozen_badge")) : null),
          h("div", { class: "dim small" }, t("upd_freeze_d"))),
        freezeCb)));
    if (!s.ab) { cards.push(msg("warn", t("upd_not_ab"))); holder.replaceChildren(...cards); return; }
    if (!s.updates_on) cards.push(msg("warn", t("upd_off") + (s.off_reason ? " (" + s.off_reason + ")" : "")));
    const out = h("div", { id: "upd-out" });
    if (s.request_error) out.replaceChildren(msg("warn", t("upd_err_" + s.request_error)));
    if (s.trial) {
      cards.push(msg("warn", tf("upd_trial", s.trial.version || "?")));
    } else if (s.busy) {
      const ph = t("upd_ph_" + s.phase) !== "upd_ph_" + s.phase ? t("upd_ph_" + s.phase) : s.phase;
      const pct = s.progress != null ? s.progress : null;
      cards.push(h("div", { class: "card", id: "upd-busy" }, h("p", {}, h("span", { class: "spin" }), ph + (pct != null ? " " + pct + "%" : "")),
        pct != null ? h("div", { class: "pbar" }, h("i", { style: "width:" + pct + "%" })) : null));
    } else if (s.updates_on) {
      const chk = h("button", { class: "btn", id: "upd-check", onclick: async () => {
        chk.disabled = true; out.replaceChildren(busy(t("upd_checking")));
        try { await api("/api/system/check", {}); await sleep(2500); } catch (e) { out.replaceChildren(msg("bad", errText(e))); }
        draw();
      } }, t("upd_check"));
      const same = s.available;
      const own = h("div", { class: "card" });
      if (s.phase === "staged") own.append(msg("ok", t("upd_ph_staged")));
      if (same) {
        own.append(h("p", {}, h("b", {}, tf("upd_newer", same.version))), same.notes ? h("p", { class: "dim small" }, same.notes) : "",
          h("div", { class: "row" }, h("button", { class: "btn primary", id: "upd-install", onclick: () => confirmDlg(tf("upd_install_q", same.version), t("upd_install_d"),
            t("upd_yes_install"), () => api("/api/system/install", { confirm: "INSTALL" })) }, t("upd_install")), chk));
      } else own.append(s.check_error ? "" : h("p", {}, t("upd_uptodate")), h("div", { class: "row" }, chk));
      // a check that failed found nothing out: "up to date" would be a guess
      if (s.check_error) own.prepend(h("div", { id: "upd-check-error" }, msg("warn", t("upd_check_failed") + " " + s.check_error)));
      cards.push(own);
      if (s.offer) {
        const o = s.offer;
        cards.push(h("div", { class: "card offer", id: "upd-offer" }, h("h2", {}, tf("upd_offer", o.train)), h("p", { class: "dim" }, t("upd_offer_d")),
          o.notes ? h("p", { class: "small" }, o.notes) : null,
          h("button", { class: "btn primary", id: "upd-upgrade", onclick: () => confirmDlg(tf("upd_upgrade_q", o.train), tf("upd_upgrade_d", "v" + o.version, o.train),
            tf("upd_yes_upgrade", o.train), () => api("/api/system/upgrade", { train: o.train, confirm: "UPGRADE" })) }, tf("upd_upgrade", o.train))));
      } else if (s.offer_blocked) {
        cards.push(msg("warn", tf("upd_blocked", "v" + (Number(String(s.train).slice(1)) + 1), s.offer_blocked)));
      }
    }
    cards.push(out);
    holder.replaceChildren(...cards);
    function confirmDlg(q, d, yes, call) {
      const o2 = h("div", {});
      const b = h("button", { class: "btn primary" + (stylus ? " stylus" : ""), id: "upd-confirm", onclick: async () => {
        b.disabled = true;
        try { await call(); close(); await sleep(1500); draw(); } catch (e) { o2.replaceChildren(msg("bad", errText(e))); b.disabled = false; }
      } }, yes);
      const close = modal([h("h2", {}, q), h("p", { class: "dim" }, d), h("div", { class: "row" }, b, h("button", { class: "btn" + (stylus ? " stylus" : ""), id: "upd-cancel", onclick: () => close() }, t("cancel"))), o2]);
    }
  }
  clearInterval(UPD_TIMER);
  UPD_TIMER = setInterval(draw, 3000);
  draw();
}

function settings(sub) {
  const subs = { network: netPage, keyboard: kbdPage, services: svcPage, display: dispPage, help: helpSettings, updates: updPage,
    printers: printersPage, sound: soundPage, touch: touchPage, pin: pinPage, screens: screensPage, remote: remotePage };
  if (!sub || !subs[sub]) {
    const r = roleNow();
    const roleTiles = [];
    if (r === "polis") roleTiles.push(tile(t("printers"), t("printers_tile"), () => go("/settings/printers")));
    if (r === "nunki") {
      roleTiles.push(
        tile(t("sound"), t("sound_tile"), () => go("/settings/sound")),
        tile(t("scr"), t("scr_tile"), () => go("/settings/screens"))
      );
    }
    return shell(t("settings"), [
      h("h2", { class: "menu-sec-h", id: "settings-std-h" }, t("s_sec_std")),
      h("div", { class: "grid", id: "settings-std" },
        tile(t("network"), "", () => go("/settings/network")),
        tile(t("keyboard"), "", () => go("/settings/keyboard")),
        tile(t("services"), "", () => go("/settings/services")),
        tile(t("display"), "", () => go("/settings/display")),
        tile(t("pin"), t("pin_tile"), () => go("/settings/pin")),
        tile(t("upd"), t("upd_tile"), () => go("/settings/updates")),
        tile(t("rm"), t("rm_tile"), () => go("/settings/remote")),
        tile(t("m_help"), "", () => go("/settings/help")),
        S.touch === "xpt2046" ? tile(t("touch"), t("touch_tile"), () => go("/settings/touch")) : null),
      roleTiles.length ? h("h2", { class: "menu-sec-h", id: "settings-role-h" }, tf("s_sec_role", ROLE_NAME[r])) : null,
      roleTiles.length ? h("div", { class: "grid", id: "settings-role" }, ...roleTiles) : null,
      h("p", { class: "dim", id: "role-now", style: "margin-top:22px" }, tf("role_now", ROLE_NAME[modeNow()])),
      h("div", { class: "row" }, h("button", { class: "btn sm", onclick: rerun }, t("rerun")),
        h("button", { class: "btn sm", id: "mode-open", onclick: modeDialog }, t("role_change")),
        h("button", { class: "btn sm danger", id: "reset-open", onclick: resetDialog }, t("reset")))], { home: true });
  }
  subs[sub](false);
}
// Erase the box back to new (alnasl-reset). No typing on a touch screen: the button is held for 3 s,
// a bar fills while it is; letting go before the end cancels. Then the boot screen shows the steps.
function resetDialog() {
  const HOLD = 3000;
  const out = h("div", {});
  const bar = h("i", {});
  const btn = h("button", { class: "btn danger hold", id: "reset-hold" }, bar, h("span", {}, t("reset_hold")));
  let timer = null;
  const start = (e) => {
    e.preventDefault();
    if (timer || btn.disabled) return;
    bar.style.transition = "width " + HOLD + "ms linear"; bar.style.width = "100%";
    timer = setTimeout(fire, HOLD);
  };
  const stop = () => {
    if (!timer) return;
    clearTimeout(timer); timer = null;
    bar.style.transition = "width .2s ease"; bar.style.width = "0";
  };
  async function fire() {
    timer = null; btn.disabled = true;
    try { await api("/api/reset", { confirm: "RESET" }); location.href = "/screen"; }
    catch (e) { out.replaceChildren(msg("bad", e.message)); btn.disabled = false; bar.style.width = "0"; }
  }
  btn.addEventListener("pointerdown", start);
  ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => btn.addEventListener(ev, stop));
  btn.addEventListener("contextmenu", (e) => e.preventDefault());  // a long touch is not a right click here
  const close = modal([h("h2", {}, t("reset")), h("p", {}, t("reset_d")), h("p", { class: "dim small" }, t("reset_keep")),
    h("div", { class: "row" }, btn, h("button", { class: "btn", onclick: () => close() }, t("cancel"))), out]);
}
// What this box is. The role is a file; the switch is that file and a restart (the boot screen shows it).
function roleItem(id, sel, onpick) {
  return h("button", { class: "item" + (sel ? " sel" : ""), id: "role-" + id, onclick: onpick },
    h("span", { class: "grow", style: "white-space:normal" }, h("strong", {}, ROLE_NAME[id]), h("br"), h("span", { class: "dim" }, t("role_" + id + "_d"))));
}
function modeDialog(then) {
  const now = modeNow();
  let to = null;
  const out = h("div", {});
  const ask = h("div", {});
  const list = h("div", { class: "list" }, MODE_CHOICES.map((id) => {
    const it = roleItem(id, id === now, () => {
      [...list.children].forEach((c) => c.classList.remove("sel")); it.classList.add("sel");
      to = id === now ? null : id;
      ask.replaceChildren(...(to ? [h("p", {}, tf("role_switch_d", ROLE_NAME[now], ROLE_NAME[to]))] : []));
      yes.disabled = !to;
    });
    return it;
  }));
  const yes = h("button", { class: "btn primary", id: "mode-yes", disabled: true, onclick: async () => {
    if (!to) return;
    yes.disabled = true;
    try { await api("/api/mode", { mode: to, confirm: "SWITCH", by: "menu" }); location.href = "/screen"; }
    catch (e) { out.replaceChildren(msg("bad", errText(e))); yes.disabled = false; }
  } }, t("role_yes"));
  const close = modal([h("h2", {}, t("role_change")), list, ask,
    h("div", { class: "row" }, yes, h("button", { class: "btn", id: "mode-cancel", onclick: () => { close(); if (typeof then === "function") then(); } }, t("cancel"))), out]);
}
async function rerun() { await api("/api/reopen", {}); sessionStorage.setItem("wizstep", "0"); sessionStorage.removeItem("wizmode"); WMODE = null; go("/setup"); }
function sub(title, body, back) {
  // v7.4.1: a page opened from the compact screen's menu goes back there, not to Settings it never came through.
  const back_to = qget("from") === "compact" ? [menuPath(), t("back"), goBack] : ["/settings", t("settings"), go];
  shell(title, [h("p", {}, h("button", { class: "btn sm", id: "sub-back", onclick: () => back_to[2](back_to[0]) }, "← " + back_to[1])), h("h1", {}, title), body], { home: true, back: back_to });
}

/* ---------------------------------------------------------- keyboard ----- */
function kbdPage(wiz, nav) {
  const cur = (S.keyboard && S.keyboard.KBD_ID) || "be";
  const status = h("div", {});
  const test = field(t("kbd_test"), { value: "" });
  const list = h("div", { class: "list" }, S.layouts.map((l) => {
    const it = h("button", { class: "item" + (l.id === cur ? " sel" : ""), onclick: async () => {
      try {
        await api("/api/keyboard", { layout: l.id, restart_kiosk: !wiz });
        S.keyboard.KBD_ID = l.id;
        [...list.children].forEach((c) => c.classList.remove("sel")); it.classList.add("sel");
        status.replaceChildren(msg("ok", wiz ? t("kbd_saved_w") : t("kbd_saved")));
      } catch (e) { status.replaceChildren(msg("bad", e.message)); }
    } }, h("span", { class: "grow" }, l.label), l.id === "be" ? h("span", { class: "pill" }, LANG === "nl" ? "standaard" : "default") : null);
    return it;
  }));
  const body = [h("p", { class: "dim" }, t("keyboard_d")), list, status, wiz ? null : test.el];
  if (wiz) return body;
  sub(t("keyboard"), body);
}

/* ---------------------------------------------------------- services ----- */
function svcPage(wiz) {
  const sv = S.services;
  // The role's own app is not switched here, except Alnasl (as in v6); the screen is every role's.
  const defs = (wiz ? canonRole(WMODE) : roleNow()) === "alnasl" ? [["alnasl", "s_alnasl", "s_alnasl_d"], ["kiosk", "s_kiosk", "s_kiosk_d"]] : [["kiosk", "s_kiosk", "s_kiosk_d"]];
  const boxes = {};
  const warn = h("div", {});
  const status = h("div", {});
  const rows = defs.map(([id, a, b]) => {
    boxes[id] = h("input", { type: "checkbox", checked: sv[id] && sv[id].enabled, onchange: showWarn });
    return h("label", { class: "sw" }, h("div", { class: "grow" }, h("div", {}, t(a)), h("div", { class: "dim small" }, t(b))), boxes[id]);
  });
  function showWarn() {
    const w = [];
    if (!boxes.kiosk.checked) w.push(msg("warn", t("kiosk_warn")));
    warn.replaceChildren(...w);
  }
  const saveBtn = h("button", { class: "btn primary", onclick: save }, wiz ? t("next") : t("save"));
  async function save() {
    try {
      const body = { kiosk: boxes.kiosk.checked };
      if (boxes.alnasl) body.alnasl = boxes.alnasl.checked;
      S.services = await api("/api/services", body);
      status.replaceChildren(msg("ok", t("kbd_saved_w")));
      return true;
    } catch (e) { status.replaceChildren(msg("bad", e.message)); return false; }
  }
  const body = [h("p", { class: "dim" }, t("services_d")), h("div", { class: "card" }, rows), warn, status, wiz ? null : saveBtn];
  showWarn();
  if (wiz) { body.save = save; return body; }
  sub(t("services"), body);
}

/* ---------------------------------------------------------- printers ----- */
// Polis prints through CUPS; this page is CUPS's printer list, as small as it can be (docs/v7-plan.md).
async function printersPage() {
  const list = h("div", {});
  const status = h("div", {});
  const usb = h("div", {});
  async function draw(r) {
    try { r = r || await api("/api/printers"); } catch (e) { status.replaceChildren(msg("bad", errText(e))); return; }
    const act = (path, name, okText) => async () => {
      try { const j = await api(path, { name }); status.replaceChildren(msg("ok", okText || t("sound_saved"))); if (j.printers) draw(j); }
      catch (e) { status.replaceChildren(msg("bad", errText(e))); }
    };
    put(list,
      r.cups ? null : msg("warn", t("printer_cups_off")),
      r.printers.length ? h("div", { class: "list" }, r.printers.map((p) => {
        const stCls = p.state === "disabled" ? "bad" : "ok";
        const stLbl = TX.en["printer_st_" + p.state] ? t("printer_st_" + p.state) : p.state;
        const reasons = Array.isArray(p.reasons) ? p.reasons : [];
        const jobs = Number(p.jobs || 0);
        return h("div", { class: "item wrap", id: "printer-" + p.name },
          h("span", { class: "grow" },
            h("strong", {}, p.name), " ",
            h("span", { class: "pill " + stCls }, stLbl), " ",
            p.default ? h("span", { class: "pill" }, t("printer_default")) : null, " ",
            jobs > 0 ? h("span", { class: "pill warn" }, tf("printer_jobs", jobs)) : null,
            reasons.length ? [" ", ...reasons.map((rs) => h("span", { class: "pill bad" }, rs))] : null,
            h("br"), h("span", { class: "dim small" }, p.uri)),
          h("span", { class: "row" },
            h("button", { class: "btn sm", onclick: act("/api/printers/test", p.name, t("printer_test_sent")) }, t("printer_test")),
            p.state === "disabled" || reasons.length
              ? h("button", { class: "btn sm primary", onclick: act("/api/printers/resume", p.name, t("printer_resumed")) }, t("printer_resume"))
              : h("button", { class: "btn sm", onclick: act("/api/printers/resume", p.name, t("printer_resumed")) }, t("printer_resume")),
            h("button", { class: "btn sm", onclick: act("/api/printers/clear", p.name, t("printer_cleared")) }, t("printer_clear")),
            p.default ? null : h("button", { class: "btn sm", onclick: act("/api/printers/default", p.name) }, t("printer_make_default")),
            h("button", { class: "btn sm danger", onclick: act("/api/printers/remove", p.name) }, t("printer_remove"))));
      }))
        : h("p", { class: "dim" }, t("printers_none")));
  }
  const addr = field(t("printer_addr"), { value: "", id: "printer-addr" });
  const name = field(t("printer_name"), { value: "", id: "printer-name" });
  const addBtn = h("button", { class: "btn primary", id: "printer-add", onclick: async () => {
    addBtn.disabled = true; status.replaceChildren(busy(t("adding")));
    try { const r = await api("/api/printers/add", { address: addr.input.value.trim(), name: name.input.value.trim() }); closeOsk(); status.replaceChildren(msg("ok", t("sound_saved"))); draw(r); }
    catch (e) { status.replaceChildren(msg("bad", errText(e))); }
    addBtn.disabled = false;
  } }, t("add"));
  const usbBtn = h("button", { class: "btn", id: "printer-usb-scan", onclick: async () => {
    usb.replaceChildren(busy(t("printer_usb_scan")));
    try {
      const r = await api("/api/printers/usb");
      usb.replaceChildren(r.usb.length ? h("div", { class: "list" }, r.usb.map((u) => h("button", { class: "item", onclick: async () => {
        status.replaceChildren(busy(t("adding")));
        try { draw(await api("/api/printers/add", { usb: u })); status.replaceChildren(msg("ok", t("sound_saved"))); } catch (e) { status.replaceChildren(msg("bad", errText(e))); }
      } }, h("span", { class: "grow" }, decodeURIComponent(u.slice(6).split("?")[0])), h("span", { class: "pill" }, t("add")))))
        : h("p", { class: "dim" }, t("printer_usb_none")));
    } catch (e) { usb.replaceChildren(msg("bad", errText(e))); }
  } }, t("printer_usb_scan"));
  sub(t("printers"), [h("p", { class: "dim" }, t("printers_d")), list, status,
    h("div", { class: "card" }, h("h2", {}, t("printer_add")), addr.el, name.el, addBtn),
    h("div", { class: "card" }, h("h2", {}, t("printer_usb")), usbBtn, usb)]);
  draw();
}

/* ------------------------------------------------------------- sound ----- */
async function soundPage() {
  const status = h("div", {});
  let r;
  try { r = await api("/api/sound"); } catch (e) { sub(t("sound"), [msg("bad", errText(e))]); return; }
  const outs = r.outputs.length ? r.outputs : [];
  const list = h("div", { class: "list" }, outs.map((o) => {
    const it = h("button", { class: "item" + (o === r.output ? " sel" : ""), id: "out-" + o, onclick: async () => {
      try { r = await api("/api/sound", { output: o }); [...list.children].forEach((c) => c.classList.remove("sel")); it.classList.add("sel"); status.replaceChildren(msg("ok", t("sound_saved"))); }
      catch (e) { status.replaceChildren(msg("bad", errText(e))); }
    } }, h("span", { class: "grow" }, t("out_" + o)));
    return it;
  }));
  const val = h("b", {}, r.volume + "%");
  const vol = h("input", { type: "range", min: "0", max: "100", step: "5", value: String(r.volume), id: "volume", class: "range",
    oninput: () => { val.textContent = vol.value + "%"; },
    onchange: async () => { try { r = await api("/api/sound", { volume: Number(vol.value) }); status.replaceChildren(msg("ok", t("sound_saved"))); } catch (e) { status.replaceChildren(msg("bad", errText(e))); } } });
  const test = h("button", { class: "btn primary", id: "sound-test", onclick: async () => {
    try { await api("/api/sound/test", {}); status.replaceChildren(msg("ok", t("sound_testing"))); } catch (e) { status.replaceChildren(msg("bad", errText(e))); }
  } }, t("sound_test"));
  sub(t("sound"), [h("p", { class: "dim" }, t("sound_d")), outs.length ? list : msg("warn", t("sound_none")),
    h("div", { class: "card" }, h("h2", {}, t("volume")), h("div", { class: "row" }, vol, val)), h("div", { class: "row" }, test), status]);
}

/* ------------------------------------------------------- hall screens -- */
// v7.5 (docs/nunki-displays.md): Nunki's hall screens from the box's own screens, through Nunki's local API (the
// server proxies it: /api/nunki). Live / Pause / Black and the tournament per hall screen, Nunki's sound on or off
// and the box's volume. Asked again every three seconds; a Nunki that is down or too old is said plainly.
const NK_MODES = ["live", "paused", "black"];
function nkBack() { return qget("from") === "compact" ? [menuPath(), t("back"), goBack] : [menuPath(), t("menu")]; }
function nkReason(reason) { return t({ down: "nk_down", old: "nk_old", refused: "nk_refused" }[reason] || "nk_bad"); }
// source changes: a 404 means a Nunki before 0.8.0, a refusal carries Nunki's own sentence (shown as text, never as HTML)
function nkSrcReason(r) { return r.reason === "old" ? t("nk_src_old") : r.reason === "refused" && r.message ? r.message : nkReason(r.reason); }
async function nunkiPage() {
  const back = nkBack();
  const holder = h("div", { id: "nk-state" }, busy("..."));
  const status = h("div", { id: "nk-msg" });
  const sound = h("div", { class: "card nk-sound", id: "nk-sound" });
  let last = null, tab = null, state = null;
  const act = async (path, body) => {
    try {
      const r = await api(path, body);
      status.replaceChildren(r.ok ? "" : msg("bad", nkReason(r.reason)));
    } catch (e) { status.replaceChildren(msg("bad", errText(e))); }
    draw();
  };
  const setSource = async (sc, source, url) => {
    try {
      const r = await api("/api/nunki/source", url ? { screen: sc, source, url } : { screen: sc, source });
      status.replaceChildren(r.ok ? "" : msg("bad", nkSrcReason(r)));
    } catch (e) { status.replaceChildren(msg("bad", errText(e))); }
    draw();
  };
  const pickWeb = (sc, st) => {
    const url = h("input", { type: "url", id: "nk-" + sc + "-url", class: "nk-url", placeholder: t("nk_src_url"), value: st.screens[sc].url || "",
      autocomplete: "off", autocapitalize: "off", spellcheck: "false", inputmode: "none", onfocus: () => openOsk(url), onclick: () => openOsk(url) });
    const shut = () => { closeOsk(); close(); };
    const close = modal([h("h2", {}, tf("nk_src_pick", sc.slice(-1))), url,
      h("div", { class: "row" },
        h("button", { class: "btn primary", id: "nk-" + sc + "-url-set", onclick: () => { const v = url.value.trim(); shut(); setSource(sc, "web", v || null); } }, t("nk_src_set")),
        h("button", { class: "btn", onclick: () => shut() }, t("cancel")))]);
    url.focus();
  };
  const pickTournament = (sc, st) => {
    const close = modal([h("h2", {}, tf("nk_pick", sc.slice(-1))),
      h("div", { class: "list nk-list" },
        h("button", { class: "item" + (st.screens[sc].tournament == null ? " sel" : ""), onclick: () => { close(); act("/api/nunki/tournament", { screen: sc, id: null }); } },
          h("span", { class: "grow" }, t("nk_auto"))),
        st.tournaments.map((x) => h("button", { class: "item" + (String(x.id) === String(st.screens[sc].tournament) ? " sel" : ""),
          onclick: () => { close(); act("/api/nunki/tournament", { screen: sc, id: x.id }); } },
          h("i", { class: "dot " + (x.connected ? "ok" : "bad") }), h("span", { class: "grow" }, x.name)))),
      h("div", { class: "row" }, h("button", { class: "btn", onclick: () => close() }, t("cancel")))]);
  };
  const screenCard = (sc, st) => {
    const s = st.screens[sc];
    const tour = st.tournaments.find((x) => String(x.id) === String(s.tournament));
    return h("div", { class: "card nk-screen", id: "nk-" + sc },
      h("h2", {}, tf("nk_screen", sc.slice(-1))),
      h("div", { class: "seg" }, NK_MODES.map((m) => h("button", { class: "btn" + (s.mode === m ? " on" : "") + (m === "black" ? " nk-black" : ""),
        id: "nk-" + sc + "-" + m, onclick: () => act("/api/nunki/screen", { screen: sc, mode: m }) }, t("nk_" + m)))),
      s.source ? h("div", { class: "seg nk-src", id: "nk-" + sc + "-src" },
        h("button", { class: "btn" + (s.source === "hall" ? " on" : ""), id: "nk-" + sc + "-hall", onclick: () => setSource(sc, "hall") }, t("nk_src_hall")),
        // a web page already set is switched back to as it is; with none (or when it is the page now) the address is asked
        h("button", { class: "btn" + (s.source === "web" ? " on" : ""), id: "nk-" + sc + "-web",
          onclick: () => (s.url && s.source !== "web" ? setSource(sc, "web") : pickWeb(sc, st)) }, t("nk_src_web")),
        // v7.7: OpenResults' live boards of this screen's tournament (Nunki 0.9.0); which boards: the Live boards wizard
        h("button", { class: "btn" + (s.source === "boards" ? " on" : ""), id: "nk-" + sc + "-boards", onclick: () => setSource(sc, "boards") }, t("nk_src_boards"))) : null,
      s.source === "web" && s.url ? h("p", { class: "dim small nk-url-line" }, s.url) : null,
      s.source === "boards" ? h("p", { class: "dim small nk-url-line", id: "nk-" + sc + "-boards-line" },
        (s.boards ? tf("lb_sel", s.boards) : t("lb_sel_all")) + (s.boards_url ? "" : "  |  " + t("lb_nores"))) : null,
      h("button", { class: "btn nk-tour", id: "nk-" + sc + "-tour", onclick: () => pickTournament(sc, st) },
        h("span", { class: "dim" }, t("nk_tour") + ": "), tour ? tour.name : t("nk_auto")));
  };
  async function draw() {
    let r;
    try { r = await api("/api/nunki"); } catch (e) { r = { ok: false, reason: "down" }; }
    if (location.pathname !== "/nunki" || !$("#modal").hidden) return;
    if (!r.ok) { holder.replaceChildren(msg("bad", nkReason(r.reason))); last = null; return; }
    state = r.state;
    const key = JSON.stringify(state);
    if (key === last) return;
    last = key;
    render(state);
  }
  // A tall screen shows every hall screen and the sound under each other. A panel has no room for that: a tab per
  // hall screen, and one for the rest.
  function render(st) {
    const conn = st.tournaments.filter((x) => x.connected).length;
    const names = Object.keys(st.screens).sort();
    const line = h("p", { class: "dim small nk-line", id: "nk-line" }, tf("nk_status", st.version || "?", conn, st.tournaments.length),
      st.countdown ? "  |  " + t("nk_countdown") : "");
    const one = st.two_screens ? null : h("p", { class: "dim small" }, t("nk_one"));
    const boards = h("div", { class: "row" }, h("button", { class: "btn", id: "nk-liveboards",
      onclick: () => go("/liveboards" + (qget("from") === "compact" ? "?from=compact" : "")) }, t("lb")));
    const audio = h("div", { class: "row nk-audio" }, h("span", {}, t("nk_sound")),
      h("div", { class: "seg" },
        h("button", { class: "btn" + (st.audio ? " on" : ""), id: "nk-audio-on", onclick: () => act("/api/nunki/audio", { enabled: true }) }, t("nk_on")),
        h("button", { class: "btn" + (st.audio ? "" : " on"), id: "nk-audio-off", onclick: () => act("/api/nunki/audio", { enabled: false }) }, t("nk_off"))));
    if (!short()) { put(holder, line, h("div", { class: "nk-screens" }, names.map((sc) => screenCard(sc, st))), one, boards, audio); return; }
    if (tab !== "more" && !names.includes(tab)) tab = names[0];
    const tabBtn = (id, label) => h("button", { class: "tab" + (tab === id ? " on" : ""), id: "nk-tab-" + id, onclick: () => { tab = id; render(state); } }, label);
    put(holder,
      h("div", { class: "tabs nk-tabs" }, names.map((sc) => tabBtn(sc, tf("nk_screen", sc.slice(-1)))), tabBtn("more", t("nk_more"))),
      tab === "more" ? [boards, audio, sound, one, line] : [screenCard(tab, st), st.countdown ? line : null]);
  }
  // the box's volume (alnasl-sound), once: a slider redrawn under a finger is a slider nobody can use
  api("/api/sound").then((r) => {
    const val = h("b", {}, r.volume + "%");
    const vol = h("input", { type: "range", min: "0", max: "100", step: "5", value: String(r.volume), id: "nk-volume", class: "range",
      oninput: () => { val.textContent = vol.value + "%"; },
      onchange: () => api("/api/sound", { volume: Number(vol.value) }).catch((e) => status.replaceChildren(msg("bad", errText(e)))) });
    sound.replaceChildren(h("div", { class: "row" }, h("span", {}, t("volume")), vol, val));
  }).catch(() => sound.remove());
  shell(t("nk"), [holder, short() ? null : sound, status], { home: true, back });
  draw();
  PAGE_TIMER = setInterval(draw, 3000);
}

/* ------------------------------------------------------ screen wizard -- */
// v7.5: which layout a nunki box's monitors get, which monitor is which, how each is turned, and which tournament
// each broadcast shows. One page, four numbered steps; Save restarts the screens (AlnaslSetup.Server.Displays).
function layPicture(lay) {
  const jobs = { auto: ["manage", "hall1"], single: ["hall1", null], manage: ["manage", "hall1"], mirror: ["hall1", "hall1"], two: ["hall1", "hall2"] }[lay];
  return h("div", { class: "lay-pic" }, jobs.map((j) => h("div", { class: "lay-mon" + (j ? " " + j : " dark") }, j ? t("job_" + j) : "")));
}
async function screensPage() {
  let r;
  try { r = await api("/api/displays"); } catch (e) { sub(t("scr"), [msg("bad", errText(e))]); return; }
  if (r.role !== "nunki") { sub(t("scr"), [msg("warn", t("scr_only"))]); return; }
  const cfg = Object.assign({}, r.config);
  const status = h("div", { id: "scr-msg" });
  const conn = r.connected.map((c) => c.label).join(", ") || t("scr_none");
  const lays = h("div", { class: "lay-grid", id: "scr-layouts" });
  const drawLays = () => lays.replaceChildren(...r.layouts.map((l) => h("button", { class: "lay" + (cfg.layout === l ? " sel" : ""), id: "lay-" + l,
    onclick: () => { cfg.layout = l; drawLays(); } }, layPicture(l), h("div", { class: "t" }, t("lay_" + l)), h("div", { class: "d dim small" }, t("lay_" + l + "_d")))));
  drawLays();
  const ident = h("button", { class: "btn", id: "scr-identify", onclick: async () => {
    ident.disabled = true;
    await api("/api/displays/identify", {}).catch(() => 0);
    setTimeout(() => { ident.disabled = false; }, 8000);
  } }, t("scr_ident"));
  const swap = h("button", { class: "btn" + (cfg.swap ? " on" : ""), id: "scr-swap", onclick: () => { cfg.swap = !cfg.swap; swap.classList.toggle("on", cfg.swap); } }, t("scr_swap"));
  const rotSel = (k) => h("select", { id: "scr-" + k, onchange: (e) => { cfg[k] = e.target.value; } },
    r.rotations.map((x) => h("option", { value: x, selected: cfg[k] === x }, t("rot_" + x))));
  // the tournaments are Nunki's own setting: asked and set through its API, only when it answers
  const tours = h("div", { id: "scr-tours" }, busy("..."));
  const pick = {};
  api("/api/nunki").then((n) => {
    if (!n.ok) { tours.replaceChildren(msg("warn", t("scr_tour_later"))); return; }
    const st = n.state;
    tours.replaceChildren(...["hdmi1", "hdmi2"].filter((sc) => st.screens[sc]).map((sc) => {
      pick[sc] = st.screens[sc].tournament;
      return h("label", { class: "f" }, h("span", {}, tf("nk_screen", sc.slice(-1))),
        h("select", { id: "scr-tour-" + sc, onchange: (e) => { pick[sc] = e.target.value === "" ? null : st.tournaments.find((x) => String(x.id) === e.target.value).id; } },
          h("option", { value: "", selected: pick[sc] == null }, t("nk_auto")),
          st.tournaments.map((x) => h("option", { value: String(x.id), selected: String(x.id) === String(pick[sc]) }, x.name))));
    }));
  }).catch(() => tours.replaceChildren(msg("warn", t("scr_tour_later"))));
  const save = h("button", { class: "btn primary", id: "scr-save", onclick: async () => {
    save.disabled = true;
    try {
      for (const [sc, id] of Object.entries(pick)) await api("/api/nunki/tournament", { screen: sc, id }).catch(() => 0);
      await api("/api/displays", cfg);
      status.replaceChildren(msg("ok", t("scr_saved")));
    } catch (e) { status.replaceChildren(msg("bad", errText(e))); save.disabled = false; }
  } }, t("scr_save"));
  const connected = h("p", { class: "dim", id: "scr-conn" }, tf("scr_conn", conn));
  const fallback = r.plan && r.plan.fallback ? msg("warn", t("scr_fallback")) : null;
  const layCard = h("div", { class: "card" }, h("h2", {}, t("scr_1")), lays);
  const whichCard = h("div", { class: "card" }, h("h2", {}, t("scr_2")), h("p", { class: "dim small" }, t("scr_ident_d")), h("div", { class: "row" }, ident, swap));
  const turnCard = h("div", { class: "card" }, h("h2", {}, t("scr_3")), h("div", { class: "row" },
    h("label", { class: "f" }, h("span", {}, "HDMI 0"), rotSel("rotate1")), h("label", { class: "f" }, h("span", {}, "HDMI 1"), rotSel("rotate2"))));
  const tourCard = h("div", { class: "card" }, h("h2", {}, t("scr_4")), tours);
  const foot = h("div", { class: "row scr-foot" }, save);
  if (!short()) { sub(t("scr"), [connected, fallback, layCard, whichCard, turnCard, tourCard, foot, status]); return; }
  // a panel: the same cards behind three tabs, Save under all of them. Hidden, not rebuilt: a choice made stays.
  const panes = [["scr_t1", [layCard]], ["scr_t2", [connected, fallback, whichCard, turnCard]], ["scr_t3", [tourCard]]]
    .map(([k, kids]) => [k, h("div", { class: "scr-pane" }, kids)]);
  const tabs = h("div", { class: "tabs scr-tabs" });
  const show = (key) => {
    panes.forEach(([k, el]) => { el.hidden = k !== key; });
    put(tabs, panes.map(([k]) => h("button", { class: "tab" + (k === key ? " on" : ""), id: k.replace("_", "-"), onclick: () => show(k) }, t(k))));
  };
  show("scr_t1");
  sub(t("scr"), [tabs, panes.map(([, el]) => el), foot, status]);
}

/* ------------------------------------------------- live boards on HDMI -- */
// v7.7 (docs/nunki-displays.md, "Live boards on HDMI"): a wizard for the touch panel (480x320, big targets, no typing):
// tournament -> what each monitor shows (the first N boards, a range, the same as screen 1, Nunki's broadcast, off)
// -> a resolution per monitor -> summary -> Done. All of it applies live (AlnaslSetup.Server.LiveBoards): Nunki frames
// OpenResults' follow-the-round projector page, the kiosk lays its windows out again without a restart, and a new
// resolution comes back by itself unless Keep is pressed within 15 seconds.
const LB_COUNTS = [1, 2, 4, 6, 8, 12, 16];
const lbLast = (sel) => Math.max(0, ...String(sel || "").split(",").map((x) => Number(x.split("-").pop()) || 0));
const lbRange = (a, n) => (n <= 1 ? String(a) : a + "-" + (a + n - 1));
function lbWhat(s) {
  if (!s) return t("lb_off");
  if (s.show === "boards") return s.boards ? tf("lb_sel", s.boards) : t("lb_sel_all");
  return t({ hall: "lb_hall", mirror: "lb_same", off: "lb_off" }[s.show]);
}
let LB_COUNT = null;
function lbKeep(seconds, back) {
  let left = seconds;
  const n = h("b", { id: "lb-left" }, String(left));
  const close = modal([h("h2", {}, t("lb_keep_q")), h("p", {}, t("lb_keep_d"), " ", n, " ", t("seconds")),
    h("div", { class: "row lb-nav" },
      h("button", { class: "btn primary lb-big", id: "lb-keep", onclick: async () => { stop(); await api("/api/liveboards/keep", {}).catch(() => 0); goBack(back); } }, t("keep")),
      h("button", { class: "btn lb-big", id: "lb-undo", onclick: async () => { stop(); await api("/api/liveboards/undo", {}).catch(() => 0); lbDone(t("lb_reverted"), back); } }, t("revert")))]);
  // the server goes back by itself whatever happens here; this only says so
  const stop = () => { clearInterval(LB_COUNT); LB_COUNT = null; close(); };
  clearInterval(LB_COUNT);
  LB_COUNT = setInterval(() => { left -= 1; n.textContent = String(Math.max(0, left)); if (left <= 0) { stop(); lbDone(t("lb_reverted"), back); } }, 1000);
}
function lbDone(text, back) {
  shell(t("lb"), [msg("ok", text), h("div", { class: "row lb-nav" }, h("button", { class: "btn primary lb-big", id: "lb-back", onclick: () => goBack(back) }, t("back")))], { home: true });
}
async function liveBoardsPage() {
  const back = menuPath();
  const backBtn = [back, t("back"), goBack];
  let r;
  try { r = await api("/api/liveboards"); } catch (e) { shell(t("lb"), [msg("bad", errText(e))], { home: true, back: backBtn }); return; }
  const d = r.displays;
  if (d.role !== "nunki") { shell(t("lb"), [msg("warn", t("not_nunki"))], { home: true, back: backBtn }); return; }
  const nk = r.nunki.ok ? r.nunki.state : null;
  if (!nk) { shell(t("lb"), [msg("bad", nkReason(r.nunki.reason))], { home: true, back: backBtn }); return; }
  // which monitor is screen 1: the kiosk's own order (swap included); its modes from the kernel
  const outs = (d.plan.outputs || []).map((o) => Object.assign({}, o, { modes: ((d.connected || []).find((c) => c.connector === o.connector) || {}).modes || [] }));
  const two = outs.length >= 2;
  const scrName = (i) => tf("lb_scr", i + 1, outs[i] ? outs[i].label : "HDMI " + i);
  // the wizard starts from what the screens show now
  const cur = (sc) => { const s = nk.screens[sc]; return s && s.source === "boards" ? { show: "boards", boards: s.boards || "" } : { show: "hall", boards: "" }; };
  const lay = d.config.layout;
  const W = {
    tour: (nk.screens.hdmi1 || {}).tournament ?? null,
    s: [cur("hdmi1"), !two ? null : lay === "mirror" ? { show: "mirror", boards: "" } : lay === "single" ? { show: "off", boards: "" } : cur("hdmi2")],
    modes: [d.config.mode1 || "auto", d.config.mode2 || "auto"],
  };
  let step = 0;
  const status = h("div", { id: "lb-msg" });
  const pick = (on, id, label, fn, extra) => h("button", { class: "btn lb-opt" + (on ? " on" : "") + (extra ? " " + extra : ""), id, onclick: () => { fn(); draw(); } }, label);
  function rangeDialog(i) {
    const start = i === 0 ? 1 : lbLast(W.s[0] && W.s[0].show === "boards" ? W.s[0].boards : "") + 1;
    let [a, b] = (W.s[i].show === "boards" && /^\d+-\d+$/.test(W.s[i].boards)) ? W.s[i].boards.split("-").map(Number) : [start, start + 3];
    const va = h("b", { class: "lb-num", id: "lb-from" }), vb = h("b", { class: "lb-num", id: "lb-to" });
    const show = () => { va.textContent = String(a); vb.textContent = String(b); };
    const step1 = (which, dlt) => () => {
      if (which === "a") { a = Math.min(999, Math.max(1, a + dlt)); if (b < a) b = a; } else { b = Math.min(999, Math.max(a, b + dlt)); }
      show();
    };
    const row = (label, which, v) => h("div", { class: "row lb-step" }, h("span", { class: "grow" }, label),
      h("button", { class: "btn lb-pm", id: "lb-" + which + "-minus", onclick: step1(which, -1) }, "−"), v,
      h("button", { class: "btn lb-pm", id: "lb-" + which + "-plus", onclick: step1(which, 1) }, "+"));
    show();
    const close = modal([h("h2", {}, scrName(i)), row(t("lb_from"), "a", va), row(t("lb_to"), "b", vb),
      h("div", { class: "row lb-nav" },
        h("button", { class: "btn primary lb-big", id: "lb-range-ok", onclick: () => { W.s[i] = { show: "boards", boards: a === b ? String(a) : a + "-" + b }; close(); draw(); } }, t("lb_ok")),
        h("button", { class: "btn lb-big", onclick: () => close() }, t("cancel")))]);
  }
  function screenStep(i) {
    const s = W.s[i];
    const start = i === 0 ? 1 : lbLast(W.s[0] && W.s[0].show === "boards" ? W.s[0].boards : "") + 1;
    const counts = LB_COUNTS.map((n) => { const sel = lbRange(start, n); return pick(s.show === "boards" && s.boards === sel, "lb-" + i + "-n" + n, String(n), () => { W.s[i] = { show: "boards", boards: sel }; }); });
    const hall = pick(s.show === "hall", "lb-" + i + "-hall", t("lb_hall"), () => { W.s[i] = { show: "hall", boards: "" }; });
    const joined = short() && i === 0;
    return [h("h2", {}, scrName(i)), h("p", { class: "dim small" }, t("lb_how")),
      h("div", { class: "lb-grid lb-counts-" + i, id: "lb-" + i + "-counts" }, counts,
        i === 0 ? pick(s.show === "boards" && s.boards === "", "lb-0-all", t("lb_all"), () => { W.s[0] = { show: "boards", boards: "" }; }) : null,
        h("button", { class: "btn lb-opt" + (s.show === "boards" && /-/.test(s.boards) && !counts.some((c) => c.classList.contains("on")) ? " on" : ""), id: "lb-" + i + "-range", onclick: () => rangeDialog(i) }, t("lb_range")),
        joined ? hall : null),
      joined ? null : h("div", { class: "lb-grid lb-other" },
        i === 1 ? pick(s.show === "mirror", "lb-1-mirror", t("lb_same"), () => { W.s[1] = { show: "mirror", boards: "" }; }) : null,
        hall,
        i === 1 ? pick(s.show === "off", "lb-1-off", t("lb_off"), () => { W.s[1] = { show: "off", boards: "" }; }) : null),
      h("p", { class: "lb-now", id: "lb-" + i + "-now" }, lbWhat(s))];
  }
  const resAsked = (i) => outs[i] && (i === 0 || (W.s[1] && W.s[1].show !== "off" && W.s[1].show !== "mirror"));
  // The steps there are to take now: no resolution to choose without a monitor, and on a panel one monitor's at a time.
  function stepList() {
    const res = [0, 1].filter(resAsked);
    return ["tour", "s0"].concat(two ? ["s1"] : [], !res.length ? [] : short() ? res.map((i) => "res" + i) : ["res"], ["sum"]);
  }
  function resStep(which) {
    return [h("h2", {}, t("lb_res")), ...which.filter(resAsked).map((i) => h("div", { class: "lb-res", id: "lb-res-" + i },
      h("p", { class: "dim small" }, scrName(i)),
      h("div", { class: "lb-grid" },
        pick(W.modes[i] === "auto", "lb-res-" + i + "-auto", tf("lb_automode", outs[i].modes[0] || "?"), () => { W.modes[i] = "auto"; }),
        outs[i].modes.map((m) => pick(W.modes[i] === m, "lb-res-" + i + "-" + m, m, () => { W.modes[i] = m; })))))];
  }
  function sumStep() {
    const tour = W.tour == null ? null : nk.tournaments.find((x) => String(x.id) === String(W.tour));
    const nores = (tour && !tour.results) || (W.tour == null && nk.tournaments.length && nk.tournaments.every((x) => !x.results));
    const line = (i) => h("li", { id: "lb-sum-" + i }, h("b", {}, scrName(i) + ": "), lbWhat(W.s[i]),
      resAsked(i) ? ", " + (W.modes[i] === "auto" ? tf("lb_automode", outs[i].modes[0] || "?") : W.modes[i]) : "");
    return [h("h2", {}, t("lb_sum")), h("ul", { class: "lb-sum" },
      h("li", {}, h("b", {}, t("nk_tour") + ": "), tour ? tour.name : t("lb_auto")),
      line(0), two ? line(1) : null),
      nores ? msg("warn", t("lb_nores_d")) : null];
  }
  function tourStep() {
    return [h("h2", {}, t("lb_s_tour")), h("div", { class: "list lb-tours" },
      h("button", { class: "item lb-item" + (W.tour == null ? " sel" : ""), id: "lb-t-auto", onclick: () => { W.tour = null; draw(); } },
        h("span", { class: "grow" }, t("lb_auto")), h("span", { class: "dim small" }, t("lb_auto_d"))),
      nk.tournaments.map((x) => h("button", { class: "item lb-item" + (String(x.id) === String(W.tour) ? " sel" : ""), id: "lb-t-" + x.id, onclick: () => { W.tour = x.id; draw(); } },
        h("i", { class: "dot " + (x.connected ? "ok" : "bad") }), h("span", { class: "grow" }, x.name), x.results ? null : h("span", { class: "dim small" }, t("lb_nores"))))),
      nk.tournaments.length ? null : msg("warn", t("lb_none"))];
  }
  async function done(btn) {
    btn.disabled = true;
    status.replaceChildren(busy(t("lb_applying")));
    let res;
    try {
      // a monitor whose resolution was not asked (off, or the same as screen 1) keeps the one it has
      const modes = [W.modes[0], resAsked(1) ? W.modes[1] : d.config.mode2 || "auto"];
      res = await api("/api/liveboards", { tournament: W.tour, screens: W.s.filter(Boolean), modes });
    } catch (e) { status.replaceChildren(msg("bad", errText(e))); btn.disabled = false; return; }
    const warn = (res.nunki || []).map((p) => tf("lb_nunki", p.screen === "hdmi2" ? 2 : 1, p.reason === "refused" && p.message ? p.message : nkReason(p.reason)));
    if (warn.length) { status.replaceChildren(...warn.map((w) => msg("bad", w))); btn.disabled = false; if (!res.pending) return; }
    if (res.pending) lbKeep(res.confirm_seconds, back);
    else lbDone(res.restart ? t("lb_restart") : t("lb_applied"), back);
  }
  function draw() {
    const steps = stepList();
    step = Math.min(step, steps.length - 1);
    const k = steps[step];
    const body = k === "tour" ? tourStep() : k === "s0" ? screenStep(0) : k === "s1" ? screenStep(1) :
      k === "sum" ? sumStep() : resStep(k === "res" ? [0, 1] : [Number(k.slice(3))]);
    const last = step === steps.length - 1;
    const nextBtn = h("button", { class: "btn primary lb-big", id: last ? "lb-done" : "lb-next", onclick: (e) => (last ? done(e.currentTarget) : (step++, draw())) }, last ? t("lb_done") : t("next"));
    const ident = two && (k === "s0" || k === "s1") ?
      h("button", { class: "btn sm lb-ident", id: "lb-identify", onclick: () => api("/api/displays/identify", {}).catch(() => 0) }, t("scr_ident")) : null;
    shell(t("lb"), [
      h("div", { class: "lb-head" }, h("span", { class: "dim small", id: "lb-step" }, (step + 1) + " / " + steps.length),
        short() ? null : ident),
      h("div", { class: "lb-body" }, body), status,
      h("div", { class: "row lb-nav" },
        h("button", { class: "btn lb-big", id: "lb-prev", onclick: () => (step === 0 ? goBack(back) : (step--, draw())) }, step === 0 ? t("cancel") : t("back")),
        short() ? ident : null, nextBtn)],
    { home: true, back: backBtn });
  }
  draw();
  // the kiosk had to start again for a new resolution (this panel with it): the question is still open, ask it again
  if (d.pending && d.pending.pending) lbKeep(d.pending.seconds_left, back);
}

/* ------------------------------------------------------ remote access -- */
// v7.5 (docs/remote-access.md): opt-in Tailscale. Start -> a login link as a big QR code -> the owner logs in on a
// phone -> connected. Leave logs out and wipes the key. The page asks the box every three seconds.
async function remotePage() {
  const holder = h("div", { id: "rm-state" }, busy("..."));
  const status = h("div", { id: "rm-msg" });
  let last = null;
  const act = async (btn, path, body) => {
    if (btn) btn.disabled = true;
    try {
      const r = await api(path, body);
      status.replaceChildren(r.ok === false ? msg("bad", t(r.error || "error")) : "");
    } catch (e) { status.replaceChildren(msg("bad", errText(e))); }
    last = null; draw();
  };
  const leaveBtn = () => h("button", { class: "btn danger", id: "rm-leave", onclick: () => {
    const close = modal([h("p", {}, t("rm_leave_q")), h("div", { class: "row" },
      h("button", { class: "btn danger", id: "rm-leave-yes", onclick: async (e) => { close(); await act(null, "/api/remote/leave", { confirm: "LEAVE" }); status.replaceChildren(msg("ok", t("rm_left"))); } }, t("rm_leave")),
      h("button", { class: "btn", onclick: () => close() }, t("cancel")))]);
  } }, t("rm_leave"));
  const newBtn = (primary) => { const b = h("button", { class: "btn" + (primary ? " primary" : ""), id: "rm-new", onclick: () => act(b, "/api/remote/new-code", {}) }, t("rm_new")); return b; };
  function view(r) {
    if (!r.available) return [msg("warn", t("rm_none"))];
    switch (r.state) {
      case "off": {
        const b = h("button", { class: "btn primary", id: "rm-start", onclick: () => act(b, "/api/remote/start", {}) }, t("rm_start"));
        return [h("p", {}, tf("rm_off_d", ROLE_PORT[roleNow()])), h("div", { class: "row" }, b)];
      }
      case "starting": return [busy(t("rm_starting")), h("div", { class: "row" }, leaveBtn())];
      case "login": return [h("div", { class: "rm-login", id: "rm-login" }, qrCanvas(r.rows || []),
        h("div", { class: "rm-side" }, h("p", {}, t("rm_scan")), h("p", { class: "rm-url", id: "rm-url" }, r.url),
          r.stale ? msg("warn", t("rm_stale")) : null, h("div", { class: "row" }, newBtn(r.stale), leaveBtn())))];
      case "no_internet": return [msg("bad", t("rm_noinet")), h("div", { class: "row" }, newBtn(true), leaveBtn())];
      case "approve": return [msg("warn", t("rm_approve")), h("div", { class: "row" }, leaveBtn())];
      case "connected": return [h("div", { class: "card", id: "rm-connected" }, h("h2", {}, h("span", { class: "pill ok" }, t("rm_conn"))),
        h("dl", { class: "kv" }, h("dt", {}, t("rm_ip")), h("dd", { id: "rm-ip" }, r.ip || "-"),
          h("dt", {}, t("rm_dns")), h("dd", { id: "rm-dns" }, r.dns_name || "-"),
          r.tailnet ? [h("dt", {}, t("rm_net")), h("dd", {}, r.tailnet)] : null),
        h("p", { class: "dim small" }, t("rm_ssh"))), h("div", { class: "row" }, leaveBtn())];
      default: return [msg("warn", t("rm_stopped")), h("div", { class: "row" }, newBtn(true), leaveBtn())];
    }
  }
  async function draw() {
    let r;
    try { r = await api("/api/remote"); } catch (e) { return; }
    if (location.pathname !== "/settings/remote" || !$("#modal").hidden) return;
    const key = JSON.stringify(r);
    if (key === last) return;
    last = key;
    holder.replaceChildren(...view(r));
  }
  sub(t("rm"), [holder, status]);
  draw();
  PAGE_TIMER = setInterval(draw, 3000);
}

/* --------------------------------------------------------------- pin ----- */
// The box's access PIN (alnasl-pin): what a browser elsewhere in the hall types to get into this box's app. Shown
// here because this is the box's own screen. Changed here, in the app's own settings or on the SD card; never removed.
async function pinPage() {
  const status = h("div", { id: "pin-status" });
  let r;
  try { r = await api("/api/pin"); } catch (e) { sub(t("pin"), [msg("bad", errText(e))]); return; }
  const now = h("div", { class: "pin-now", id: "pin-now" }, r.pin || t("pin_none"));
  const f = field(t("pin_new"), { type: "password", id: "pin-input", maxlength: "64", autocomplete: "new-password" });
  const eye = h("button", { class: "btn sm", id: "pin-show", onclick: () => {
    f.input.type = f.input.type === "password" ? "text" : "password"; eye.textContent = t(f.input.type === "password" ? "show" : "hide");
  } }, t("show"));
  const done = (x) => {
    if (x.pin) now.textContent = x.pin;
    f.input.value = ""; closeOsk();
    status.replaceChildren(msg("ok", tf("pin_saved", ROLE_NAME[canonRole(r.role) || "alnasl"])));
  };
  const act = (btn, body) => async () => {
    btn.disabled = true;
    try { done(await api("/api/pin", body())); } catch (e) { status.replaceChildren(msg("bad", errText(e))); }
    btn.disabled = false;
  };
  const save = h("button", { class: "btn primary", id: "pin-save" }, t("save"));
  save.onclick = act(save, () => ({ pin: f.input.value }));
  const rnd = h("button", { class: "btn", id: "pin-random" }, t("pin_random"));
  rnd.onclick = act(rnd, () => ({ new: true }));
  sub(t("pin"), [h("div", { class: "card pin-card" }, h("div", { class: "dim small" }, t("pin_now")), now, rnd),
    h("div", { class: "row pin-row" }, f.el, eye, save), status, h("p", { class: "dim small pin-d" }, t("pin_d"))]);
}

/* ----------------------------------------------------------- display ----- */
function dispPage() {
  const sel = h("select", {}, [75, 100, 125, 150, 200, 250].map((v) => h("option", { value: v, selected: String(v) === String(S.scale) }, v + " %")));
  const st = h("div", {});
  const resCard = h("div", { class: "card", id: "res-card" }, busy("..."));
  sub(t("display"), [h("div", { class: "card" }, h("label", { class: "f" }, h("span", {}, t("scale")), sel), h("p", { class: "note" }, t("scale_note")),
    h("button", { class: "btn primary", onclick: async () => { try { await api("/api/scale", { scale: Number(sel.value) }); S.scale = sel.value; st.replaceChildren(msg("ok", t("kbd_saved"))); } catch (e) { st.replaceChildren(msg("bad", e.message)); } } }, t("save"))), st, resCard]);
  resolutionCard(resCard);
}
// Resolution: the list is what the connected screen reports; a change is live, then confirmed within a
// few seconds or undone by the box itself (the server owns the timer, so a black screen still comes back).
async function resolutionCard(card) {
  let r;
  try { r = await api("/api/resolution"); } catch (e) { card.replaceChildren(msg("bad", e.message)); return; }
  if (r.pending) resKeepDialog(r.seconds_left || r.confirm_seconds, () => resolutionCard(card));
  if (r.forced) { card.replaceChildren(h("h2", {}, t("res")), h("p", { class: "dim", id: "res-forced" }, t("res_forced"))); return; }
  if (!r.modes.length) { card.replaceChildren(h("h2", {}, t("res")), h("p", { class: "dim" }, t("res_none"))); return; }
  const sel = h("select", { id: "res-select" }, [h("option", { value: "auto", selected: r.setting === "auto" }, t("res_auto") + (r.preferred ? " - " + r.preferred : "")),
    ...r.modes.map((m, i) => h("option", { value: m, selected: r.setting === m }, m + (i === 0 ? " (" + t("res_pref") + ")" : "")))]);
  const out = h("div", {});
  const go1 = h("button", { class: "btn primary", id: "res-apply", onclick: async () => {
    go1.disabled = true; out.replaceChildren(busy(t("res_applying")));
    try {
      const j = await api("/api/resolution", { mode: sel.value });
      out.replaceChildren();
      if (j.pending) resKeepDialog(j.confirm_seconds, () => resolutionCard(card)); else out.replaceChildren(msg("ok", t("res_later")));
    } catch (e) { out.replaceChildren(msg("bad", e.message)); }
    go1.disabled = false;
  } }, t("res_apply"));
  card.replaceChildren(h("h2", {}, t("res")), h("label", { class: "f" }, h("span", {}, t("res_current") + ": " + (r.setting === "auto" ? t("res_auto") : r.setting) + (r.connector ? "  (" + r.connector + ")" : "")), sel),
    h("p", { class: "note" }, t("res_note")), go1, out);
}
function resKeepDialog(secs, redraw) {
  let left = secs; const cd = h("b", { id: "res-countdown" }, left + t("seconds"));
  let done = false;
  const finish = (fn) => { if (done) return; done = true; clearInterval(timer); close(); fn && fn(); };
  const timer = setInterval(() => { left -= 1; cd.textContent = Math.max(left, 0) + t("seconds"); if (left <= -3) finish(redraw); }, 1000);
  const close = modal([h("h2", {}, t("res_keep_q")), h("p", { class: "dim" }, t("res_keep_d") + " ", cd),
    h("div", { class: "row" },
      h("button", { class: "btn primary", id: "res-keep", onclick: async () => { await api("/api/resolution/confirm", {}).catch(() => 0); finish(redraw); } }, t("keep")),
      h("button", { class: "btn", id: "res-undo", onclick: async () => { await api("/api/resolution/undo", {}).catch(() => 0); finish(redraw); } }, t("revert")))]);
}

/* ------------------------------------------------------ touch screen ----- */
// v7.3: a small stylus screen, on the pins or a 3.5-inch HDMI one (alnasl-screen.txt). v7.5: five crosses, one at a time; where the stylus landed goes
// to the box, which works out the calibration and uses it at once (no restart); Keep saves it on the data partition, Undo goes back.
async function touchPage() {
  const card = h("div", { class: "card", id: "touch-card" }, busy("..."));
  sub(t("touch"), card);
  let r;
  try { r = await api("/api/touch"); } catch (e) { card.replaceChildren(msg("bad", e.message)); return; }
  if (r.touch !== "xpt2046") { card.replaceChildren(h("p", { class: "dim" }, t("touch_off"))); return; }
  const out = h("div", { id: "touch-out" });
  const ok = r.status === "ready";
  const reset = r.stored ? h("button", { class: "btn", id: "touch-reset", onclick: async () => {
    try { await api("/api/touch/reset", {}); out.replaceChildren(msg("ok", t("touch_reset_done"))); } catch (e) { out.replaceChildren(msg("bad", e.message)); }
  } }, t("touch_reset")) : null;
  card.replaceChildren(h("p", { class: "dim" }, t("touch_d")),
    msg(ok ? "ok" : "bad", TX.en["touch_st_" + r.status] ? t("touch_st_" + r.status) : r.status),
    h("p", { class: "dim small" }, tf("touch_now", r.rotate, r.mode, t("touch_src_" + (r.source || "default")))),
    h("div", { class: "row" }, ok ? h("button", { class: "btn primary", id: "touch-cal", onclick: () => calibrator(out) }, t("touch_cal")) : null, reset),
    out);
}
// v7.5: five crosses (near the four corners, and the middle), then "Try it": the box uses the result at once, without
// restarting anything, and a test pad shows a dot where the stylus lands. Keep saves it (kept across reboots); Undo, or 20 seconds
// of nothing, puts the earlier one back. The crosses are 48 px, the buttons 44 px: a stylus on 3.5 inches is not a mouse.
function calibrator(out) {
  const TGT = [[0.15, 0.15], [0.85, 0.15], [0.85, 0.85], [0.15, 0.85], [0.5, 0.5]];
  const samples = [];
  const cross = h("div", { class: "calib-x" });
  const hint = h("div", { class: "calib-hint" });
  const ov = h("div", { class: "calib", id: "touch-calib" }, cross, hint);
  let timer = 0, last = -1e9;
  const place = () => { const [x, y] = TGT[samples.length]; cross.style.left = (x * 100) + "%"; cross.style.top = (y * 100) + "%"; hint.textContent = tf("touch_tap_n", samples.length + 1, TGT.length); };
  const close = () => { clearTimeout(timer); ov.remove(); };
  const idle = () => { clearTimeout(timer); timer = setTimeout(() => { close(); out.replaceChildren(msg("bad", t("touch_timeout"))); }, 30000); };
  ov.addEventListener("pointerdown", async (e) => {
    e.preventDefault();
    if (samples.length >= TGT.length) return;
    if (e.timeStamp - last < 500) return;   // a resistive panel bounces; one tap is one tap
    last = e.timeStamp;
    const [x, y] = TGT[samples.length];
    samples.push([x, y, e.clientX / window.innerWidth, e.clientY / window.innerHeight]);
    if (samples.length < TGT.length) { place(); idle(); return; }
    clearTimeout(timer);
    hint.textContent = t("touch_saving"); cross.style.display = "none";
    let r;
    try { r = await api("/api/touch/calibrate", { samples }); }
    catch (err) { close(); out.replaceChildren(msg("bad", err.message)); return; }
    tryPad(ov, hint, out, r);
  });
  document.body.append(ov); place(); idle();
}
function tryPad(ov, hint, out, r) {
  let left = r.seconds || 20, tick = 0, done = false;
  const dot = h("div", { class: "calib-dot" });
  const text = h("div", { class: "calib-hint calib-try" });
  const say = () => { text.textContent = tf("touch_try", left); };
  const finish = (m) => { done = true; clearInterval(tick); ov.remove(); out.replaceChildren(m); };
  const keep = h("button", { class: "btn primary calib-btn", id: "touch-keep", onclick: async () => {
    try { await api("/api/touch/keep", {}); finish(msg("ok", t("touch_kept"))); } catch (e) { finish(msg("bad", e.message)); }
  } }, t("touch_keep"));
  const undo = h("button", { class: "btn calib-btn", id: "touch-undo", onclick: async () => {
    try { await api("/api/touch/undo", {}); finish(msg("ok", t("touch_undone"))); } catch (e) { finish(msg("bad", e.message)); }
  } }, t("touch_undo"));
  const bar = h("div", { class: "calib-bar" }, undo, keep);
  hint.remove();
  ov.append(dot, text, bar);
  say();
  ov.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".calib-bar")) return;
    e.preventDefault();
    dot.style.left = e.clientX + "px"; dot.style.top = e.clientY + "px"; dot.style.display = "block";
  });
  ov.addEventListener("pointermove", (e) => {
    if (e.buttons && !e.target.closest(".calib-bar")) { dot.style.left = e.clientX + "px"; dot.style.top = e.clientY + "px"; }
  });
  tick = setInterval(() => {
    left -= 1;
    if (left > 0) { say(); return; }
    // The box puts the earlier calibration back by itself when the time is up; the page only has to say so.
    if (!done) finish(msg("ok", t("touch_undone")));
  }, 1000);
}

/* ----------------------------------------------------------- network ----- */
let NETTAB = null;
function netPage(wiz) {
  const holder = h("div", {});
  const tabs = h("div", { class: "tabs" });
  const defs = [["status", t("status")], ["wifi", t("wifi")], ["ip", t("ip_settings")]];
  if (NETTAB === null) {  // first draw after a (re)load: the address, then sessionStorage, say which tab was open
    let want = qget("tab");
    try { want = want || sessionStorage.getItem("nettab"); } catch (e) { /* storage may be unavailable */ }
    NETTAB = defs.some(([id]) => id === want) ? want : "status";
  }
  async function draw() {
    try { sessionStorage.setItem("nettab", NETTAB); } catch (e) { /* ignore */ }
    qset({ tab: NETTAB });
    tabs.replaceChildren(...defs.map(([id, label]) => h("button", { class: "tab" + (NETTAB === id ? " on" : ""), onclick: () => { NETTAB = id; draw(); } }, label)));
    holder.replaceChildren(busy("..."));
    try {
      holder.replaceChildren(await ({ status: tabStatus, wifi: tabWifi, ip: tabIp })[NETTAB](draw));
    } catch (e) { holder.replaceChildren(msg("bad", e.message)); }
  }
  draw();
  const body = [tabs, holder];
  if (wiz) return body;
  sub(t("network"), body);
}
function ifaceLine(name, d, wifi) {  // a radio has no cable to be missing
  if (!d.present) return [name, t("not_present")];
  if (d.hotspot) return [name, [h("span", { class: "pill warn" }, t("hotspot_on")), " " + d.hotspot]];
  const parts = [];
  parts.push(h("span", { class: "pill " + (d.link ? "ok" : "bad") }, d.link ? t("link_up") : t(wifi ? "link_down_wifi" : "link_down")));
  parts.push(" " + (d.addresses.join(", ") || t("no_ip")));
  if (d.ssid) parts.push("  " + d.ssid + " (" + d.rssi + " dBm)");
  return [name, parts];
}
async function tabStatus(redraw) {
  const [n, tm] = await Promise.all([api("/api/net"), api("/api/time").catch(() => null)]);
  const rows = [ifaceLine(t("ethernet"), n.eth0), ifaceLine(t("wifi"), n.wlan0, true), [t("gateway"), n.eth0.gateway || n.wlan0.gateway || "-"],
    [t("dns"), n.dns.join(", ") || "-"]];
  const hn = field(t("hostname"), { value: n.hostname });
  const hst = h("div", {});
  let timeCard = null;
  if (tm) {
    const tzF = field(t("time_tz"), { value: tm.timezone || "UTC", id: "time-tz" });
    const ntpF = field(t("time_ntp"), { value: tm.ntp || "", id: "time-ntp" });
    const tst = h("div", {});
    const syncPill = tm.ntp_synced === true
      ? h("span", { class: "pill ok" }, t("time_synced"))
      : tm.ntp_synced === false ? h("span", { class: "pill warn" }, t("time_unsynced")) : null;
    timeCard = h("div", { class: "card", id: "time-card" },
      h("h2", {}, t("time_title"), " ", syncPill),
      tzF.el, ntpF.el, h("p", { class: "note" }, t("time_ntp_note")),
      h("button", { class: "btn sm primary", id: "time-save", onclick: async () => {
        try {
          const r = await api("/api/time", { timezone: tzF.input.value.trim(), ntp: ntpF.input.value.trim() });
          tzF.input.value = r.timezone || tzF.input.value;
          ntpF.input.value = r.ntp || "";
          tst.replaceChildren(msg("ok", t("time_saved")));
        } catch (e) { tst.replaceChildren(msg("bad", errText(e))); }
      } }, t("save")), tst);
  }
  return h("div", {}, h("div", { class: "card" }, h("dl", { class: "kv" }, rows.map(([k, v]) => [h("dt", {}, k), h("dd", {}, v)]))),
    h("div", { class: "card" }, hn.el, h("p", { class: "note" }, t("hostname_note")),
      h("button", { class: "btn sm primary", onclick: async () => { try { await api("/api/hostname", { hostname: hn.input.value }); hst.replaceChildren(msg("ok", t("kbd_saved_w"))); } catch (e) { hst.replaceChildren(msg("bad", e.message)); } } }, t("save")), hst),
    timeCard,
    n.eth0.link && n.eth0.addresses.length && WIZ ? msg("ok", t("eth_fine")) : null);
}
async function tabWifi(redraw) {
  const wrap = h("div", {});
  const saved = await api("/api/wifi/saved");
  const results = h("div", {});
  const form = h("div", {});
  const country = field(t("country"), { value: saved.country, maxlength: "2" });
  function scanProblem(r) {
    const why = { no_interface: "scan_why_nointerface", supplicant_failed: "scan_why_supplicant", scan_rejected: "scan_why_rejected", no_results: "scan_why_no_results" }[r.reason] || "no_nets";
    return h("div", { class: "msg warn" }, h("p", {}, h("b", {}, t("scan_none"))), h("p", { class: "small" }, t(why)),
      r.detail ? h("details", { open: true }, h("summary", {}, t("scan_details")), h("pre", { class: "raw" }, r.detail)) : null,
      h("div", { class: "row" }, h("button", { class: "btn sm primary", onclick: scan }, t("try_again")),
        h("button", { class: "btn sm", onclick: async () => { await leaveToDiag(); } }, t("open_diag"))));
  }
  async function leaveToDiag() { go("/diag"); }
  // v7.8: the saved networks sit under the results; while a scan runs they are hidden (the scanning line is all
  // there is), so the list does not jump down and up as the results arrive. savedBox is made below.
  let savedBox = null;
  async function scan() {
    if (savedBox) savedBox.hidden = true;
    results.replaceChildren(busy(t("scanning")));
    try {
      const r = await api("/api/wifi/scan");
      if (!r.available && !r.reason) { results.replaceChildren(msg("warn", t("no_wifi"))); return; }
      if (!r.networks.length) { results.replaceChildren(scanProblem(r)); return; }
      results.replaceChildren(h("div", { class: "list" }, r.networks.map((n) =>
        h("button", { class: "item", onclick: () => connectForm(n.ssid, n.secured, false) }, bars(n.signal),
          h("span", { class: "grow" }, n.ssid), h("span", { class: "pill" }, n.band + " GHz"),
          n.saved ? h("span", { class: "pill ok" }, t("saved")) : null, h("span", { class: "pill" }, n.secured ? t("secured") : t("open_net"))))));
    } catch (e) { results.replaceChildren(msg("bad", e.message)); }
    finally { if (savedBox) savedBox.hidden = false; }
  }
  function connectForm(ssid, secured, hidden) {
    const name = field(t("network_name"), { value: ssid || "" });
    const pw = field(t("passphrase"), { type: "password" });
    const hid = h("input", { type: "checkbox", checked: hidden });
    const out = h("div", {});
    const go1 = h("button", { class: "btn primary", onclick: async () => {
      go1.disabled = true; out.replaceChildren(busy(t("connecting")));
      try {
        const r = await api("/api/wifi/connect", { ssid: name.input.value, passphrase: secured || hidden ? pw.input.value : "", hidden: hid.checked, country: country.input.value || "BE" });
        if (r.ok) { out.replaceChildren(msg("ok", r.ip ? t("connected_to") + " " + name.input.value + " (" + r.ip + ")" : t("wifi_ok_noip"))); closeOsk(); setTimeout(redraw, 2500); }
        else if (r.reason === "hotspot_handover") { out.replaceChildren(msg("warn", t("hs_handover"))); closeOsk(); }
        else { out.replaceChildren(msg("bad", { wrong_passphrase: t("err_wrong"), rejected: t("err_rejected"), not_found: t("err_nf"), supplicant_failed: t("err_supp") }[r.reason] || t("error"))); go1.disabled = false; }
      } catch (e) { out.replaceChildren(msg("bad", e.message)); go1.disabled = false; }
    } }, t("connect"));
    form.replaceChildren(h("div", { class: "card" }, h("h2", {}, hidden ? t("hidden_net") : ssid), hidden ? name.el : null,
      secured || hidden ? pw.el : null, hidden ? h("label", { class: "sw" }, h("div", { class: "grow" }, t("hidden_net")), hid) : null,
      h("div", { class: "row" }, go1, h("button", { class: "btn", onclick: () => { form.replaceChildren(); closeOsk(); } }, t("cancel"))), out));
    if (hidden) hid.checked = true;
    (hidden ? name.input : secured ? pw.input : go1).focus();
    form.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  const savedList = saved.saved.length ? [h("h2", { style: "margin-top:20px", id: "saved-head" }, t("saved_nets")), h("div", { class: "list" }, saved.saved.map((n) =>
    h("div", { class: "item", style: "cursor:default" }, h("span", { class: "grow" }, n.ssid), h("span", { class: "pill" }, n.secured ? t("secured") : t("open_net")),
      h("button", { class: "btn sm", onclick: async () => { await api("/api/wifi/forget", { ssid: n.ssid }).catch(() => 0); redraw(); } }, t("forget")))))] : [];
  // v7.4.1: one short row on the small panel (Scan, Hidden, country, Save), so the saved networks fit under it
  wrap.append(h("div", { class: "row", id: "wifi-bar", style: "margin-bottom:14px" },
    h("button", { class: "btn primary", onclick: scan }, S.compact ? t("scan_short") : t("scan")),
    h("button", { class: "btn", onclick: () => connectForm("", true, true) }, S.compact ? t("hidden_short") : t("hidden_net")),
    h("div", { style: "width:120px" }, country.el), h("button", { class: "btn sm", onclick: async () => { await api("/api/wifi/country", { country: country.input.value }).catch(() => 0); } }, t("save"))),
    form, results, savedBox = h("div", { id: "saved-networks" }, ...savedList));
  return wrap;
}
async function tabIp(redraw) {
  const n = await api("/api/net");
  const cards = ["eth0", "wlan0"].filter((i) => n[i].present).map((iface) => {
    const c = n[iface].config;
    const mode = h("select", {}, h("option", { value: "dhcp", selected: c.mode === "dhcp" }, t("dhcp")), h("option", { value: "static", selected: c.mode === "static" }, t("static_ip")));
    const a = field(t("address") + " (192.168.1.50/24)", { value: c.address || (n[iface].addresses[0] || "") });
    const g = field(t("gateway"), { value: c.gateway || n[iface].gateway || "" });
    const d = field(t("dns"), { value: (c.dns || []).join(" ") || n.dns.join(" ") });
    const box = h("div", {}, a.el, g.el, d.el);
    const out = h("div", {});
    const sync = () => { box.style.display = mode.value === "static" ? "" : "none"; };
    mode.addEventListener("change", sync); sync();
    return h("div", { class: "card" }, h("h2", {}, iface === "eth0" ? t("ethernet") : t("wifi")), h("label", { class: "f" }, mode), box,
      h("button", { class: "btn primary", onclick: async () => {
        try { const r = await api("/api/net/set", { iface, mode: mode.value, address: a.input.value, gateway: g.input.value, dns: d.input.value }); closeOsk(); confirmNet(iface, r.confirm_seconds, redraw); }
        catch (e) { out.replaceChildren(msg("bad", e.message)); }
      } }, t("apply")), out);
  });
  return h("div", {}, cards);
}
function confirmNet(iface, secs, redraw) {
  let left = secs; const cd = h("b", {}, left + t("seconds"));
  const timer = setInterval(() => { left -= 1; cd.textContent = left + t("seconds"); if (left <= 0) { clearInterval(timer); close(); setTimeout(redraw, 4000); } }, 1000);
  const close = modal([h("h2", {}, t("keep_q")), h("p", { class: "dim" }, t("keep_d") + " ", cd),
    h("div", { class: "row" },
      h("button", { class: "btn primary", onclick: async () => { clearInterval(timer); await api("/api/net/confirm", { iface }).catch(() => 0); close(); redraw(); } }, t("keep")),
      h("button", { class: "btn", onclick: () => { clearInterval(timer); close(); /* unconfirmed: the server reverts by itself */ setTimeout(redraw, 63000); } }, t("revert")))]);
}

/* ------------------------------------------------------------ wizard ---- */
const STEPS = ["welcome", "mode", "keyboard", "network", "services", "finish"];
let WMODE = null;  // the choice of the role step ("mode", as in v6); only sent (and applied) at the end of the wizard
// The step after `step`; only an Alnasl (or spare) box has the Services step (Alnasl on or off, the screen on or off).
function stepAfter(step) { let n = step + 1; if (canonRole(WMODE) !== "alnasl" && STEPS[n] === "services") n++; return n; }
function stepBefore(step) { let n = step - 1; if (canonRole(WMODE) !== "alnasl" && STEPS[n] === "services") n--; return n; }
function wizard(step) {
  if (WMODE === null) WMODE = canonMode(sessionStorage.getItem("wizmode")) || modeChosen();
  sessionStorage.setItem("wizstep", String(step));
  if (location.pathname === "/setup") qset({ step: String(step) });
  const name = STEPS[step];
  const dots = h("div", { class: "steps" }, STEPS.map((_, i) => h("i", { class: i <= step ? "on" : "" })));
  const nav = (next, nextLabel, onNext) => h("div", { class: "foot" },
    step > 0 ? h("button", { class: "btn", onclick: () => wizard(stepBefore(step)) }, t("back")) : h("span"),
    h("button", { class: "btn primary", onclick: async () => { if (onNext && !(await onNext())) return; next(); } }, nextLabel));
  let body;
  if (name === "welcome") {
    body = [h("h1", {}, t("welcome")), h("p", { class: "dim" }, t("welcome_d")), hotspotCard(),
      nav(() => wizard(stepAfter(step)), t("next"))];
  } else if (name === "mode") {
    const choice = (id) => {
      const it = roleItem(id, WMODE === id, () => {
        WMODE = id; sessionStorage.setItem("wizmode", id);
        [...list.children].forEach((c) => c.classList.remove("sel")); it.classList.add("sel");
      });
      return it;
    };
    const list = h("div", { class: "list" }, MODE_CHOICES.map(choice));
    body = [h("h1", {}, t("role_title")), h("p", { class: "dim" }, t("role_d")), list, nav(() => wizard(stepAfter(step)), t("next"))];
  } else if (name === "keyboard") {
    body = [h("h1", {}, t("keyboard")), kbdPage(true), nav(() => wizard(stepAfter(step)), t("next"))];
  } else if (name === "network") {
    body = [h("h1", {}, t("network")), netPage(true), nav(() => wizard(stepAfter(step)), t("next"))];
  } else if (name === "services") {
    const sb = svcPage(true);
    body = [h("h1", {}, t("services")), sb, nav(() => wizard(stepAfter(step)), t("next"), sb.save)];
  } else {
    const change = WMODE !== modeNow();
    body = [h("div", { class: "center", style: "padding:50px 0" }, h("h1", {}, t("done_title")),
      h("p", { class: "dim" }, change && WMODE !== "alnasl" ? t("done_" + WMODE + "_d") : tf("done_d", ROLE_NAME[WMODE])),
      h("button", { class: "btn primary", id: "wiz-finish", onclick: async () => {
        LEAVING = true;
        // The role goes with the last request: a box that lost power half way must not come back as something else.
        // A change of role restarts the box (the other app takes over at boot); the same role just opens its page.
        const r = await api("/api/finish", { mode: WMODE }).catch(() => ({}));
        sessionStorage.removeItem("wizstep"); sessionStorage.removeItem("wizmode");
        if (r.reboot) { modal([busy(t("restart_now"))]); location.href = "/screen"; return; }
        modal([busy(tf("open_alnasl", ROLE_NAME[WMODE]))]); await sleep(4500); location.href = "/";
      } }, change ? t("restart_now") : tf("open_alnasl", ROLE_NAME[WMODE])))];
  }
  shell(t("first_run"), [dots, ...body], {});
}

route();
