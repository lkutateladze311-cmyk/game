LUMA//LINE 4   /   MOBILE EDITION
=================================

PLAY ON YOUR PHONE
1. Extract the ZIP on a Windows PC with Node.js installed. Node.js 24
   supports both optional launchers. Use a trusted private Wi-Fi network.
2. Connect your iPhone or Android phone to the same Wi-Fi as the PC.
3. Double-click Play-on-Phone.cmd. Scan the QR code in the browser window
   with the phone camera. You can also enter the printed phone link.
4. Leave the terminal open while playing. Press Ctrl+C there when done.
   This starts a local preview on port 8790. Other devices on the network
   can open the game. The preview only serves the standalone game.
   The account server and your computer's files are not shared.

If no window opens, visit http://127.0.0.1:8790/phone on the PC.
If multiple codes appear, use the Wi-Fi adapter address. If none appear,
use Enter a different Wi-Fi address and type your PC’s private IPv4 address
from Wi-Fi settings on the PC to create a code.
Guest networks may isolate devices. Use a network that allows connections
between your own devices. For macOS or Linux use node phone.cjs from the
extracted folder. The QR code is created locally without a third-party site.

For a permanent phone shortcut, serve the Editable-Project web files over
HTTPS. On iPhone, open the URL in Safari and use Share > Add to Home Screen.
On Android, use the browser's Install or Add to Home Screen option where
available. Open the hosted game once online to cache the files. The local
HTTP preview is for playing on Wi-Fi. It does not provide offline install.

TOUCH CONTROLS
Tap anywhere on the game to jump. In portrait, keep a thumb on the large
pad below the course. Tap when the mint triangle reaches the outlined box.
Pink means tap the ring again. Gold pads bounce you automatically.
In flight, hold to climb and release to descend. Tap to flip the ball.
Jump over red boss pulses. Stay low for violet pulses.

Rotating during a run pauses it. Tap Resume for a three-second countdown.
Swipe across Stages and Skins to change pages. Stages > Ranks lets you go
straight to any of the six difficulty ranges. Use Practice on locked stages.
Tap Pause during practice to change speed from 100% down to 25%.
Tap Set flag to save your exact practice position. Automatic checkpoints
replace that flag. Try Arcade > Effects for Battery saver and optional
vibration where available. Reduced motion disables vibration and particles.

THE CAMPAIGN
Easy         01-15      84-98 BPM       Timing, lifts, rings and jumps
Normal       16-30     100-114 BPM      Gravity, flight and mirrored lanes
Hard         31-50     116-136 BPM      Mixed mechanics and tighter spacing
Expert       51-70     137-157 BPM      Offbeat jumps and faster switches
Insane       71-90     158-178 BPM      Dense sequences and narrow gates
Impossible   91-100    180-189 BPM      Ten final tracks and the Emperor

These are base tempos. Speed gates temporarily increase the tempo.
A gold crown requires all three stars, every regular shard and accurate
timing on all jump and ring cues in one campaign clear. Secret gems are
optional. Each stage's first crown awards 100 XP.
Use Arcade > Modes > Classic for the original version 3 courses.


PLAY OFFLINE
Extract the ZIP. Double-click index.html in the top folder. That one file
contains the full offline game, artwork, level data and synthesized music.
Keep it in the same place and use the same browser for local progress.
The optional server is only needed for network features.

Space, W, Up, click or tap to jump. Hold to repeat. In flight, hold to
rise and release to dive. Tap pink rings in midair. Gold pads launch you.
Mint arrows mark takeoff. In ball mode, tap to switch surfaces.
In a boss encounter, jump over red pulses and stay low under violet ones.
Gold ledges lead to secret gems. Jump again from the ledge for 8 shards.

P pauses and resumes with a countdown. R retries. M toggles sound.
F toggles fullscreen where supported. On the Stages screen, use the
arrow keys to browse and Page Up or Page Down to move five stages.
Practice works on locked stages. Pause to change speed down to 25%.
C sets or clears a practice flag. The next checkpoint replaces it.
Practice and editor tests give no campaign rewards.

ARCADE
Choose the gold Arcade button on the main screen.
Modes     Daily run, Endless, Hardcore, Time trial, Ghost and Classic
Profile   Three local slots, daily gift, statistics and save backups
Badges    50 milestones
Effects   Trails, crash styles and reduced motion
Editor    Place a tile every four beats. Tap or drag a tile onto the grid.
          Pick the BPM, difficulty label, skyline and tint, then playtest.
          Export a JSON copy before replacing your draft.
Community Optional accounts, backups, scores and shared stages

The campaign has 100 fixed courses in 10 chapters. The first 30 have
individual teaching charts. Stages 31 to 90 mix authored patterns on fixed
seeds. The final 10 have dedicated sequences. Every fifth stage includes
a timed boss encounter. Each stage
has three stars. There are 45 additional secret gems across the campaign.
Each five-stage page has a playable entry. Practice any other stage freely.

Endless gets faster each round. Hardcore gives three lives for a full
chapter. Manual retries consume lives. Time trials compare clear times
at selectable playback speeds because forward movement follows the music.
Ghost displays your previous campaign or Ghost run on that stage.
The daily stage and gift reset at midnight UTC.

BACKUPS
Use Arcade > Profile > Export save before changing device, browser, web
address or folder. Restore save imports the JSON into the current slot.
Ghost recordings and editor drafts are separate.
When upgrading, existing campaign stars, best percentages, unlocks, XP and
cosmetics carry over where saved data is accessible. Version 3 ghost runs
and time-trial records are separate because all courses have changed.
Use the same phone link to keep local saves, or export a backup before
changing networks. The preview link depends on your computer's IP address. Existing older saves
are read when the browser makes them available at the same location.
Private browsing or disabled storage can prevent progress from persisting.
File play and server play can use different saves. Transfer via JSON.

EDIT, HOST OR INSTALL
Editable-Project contains separate HTML, CSS and JavaScript sources.
Changes there affect its own index.html. The top-level offline version
is a standalone snapshot. No browser dependencies or external assets
are needed. For static hosting, upload the contents of Editable-Project
except server.cjs. Use HTTPS for installation on supported browsers.
Open the hosted game once online, then use the browser's Install or
Add to Home Screen option if available. When updating hosted files,
change the cache version in sw.js and close old tabs.

OPTIONAL PRIVATE COMMUNITY SERVER
Use Node.js 24 or newer. On Windows double-click Start-Community.cmd.
Or open a terminal inside Editable-Project and run
    node server.cjs
Open http://127.0.0.1:8787 in your browser. Press Ctrl+C to stop.
Accounts belong to this server. Save your account key privately.
There is no key recovery. Signing in is temporary. Save to server and
Restore are manual. Both players must follow each other to send challenges.
The community database lives in .lumaline under your user home folder.

This server listens locally by default. No public service is deployed.
Players must connect to the same host to share content. The scoreboard
accepts player-reported totals. For a public release, arrange HTTPS,
moderation, backups, abuse prevention and independent score validation.
A reverse proxy can set LUMA_ORIGIN to the exact external origin without
a trailing slash. HOST, PORT and LUMA_DATA configure the listener and data.
Test touch input, audio latency, device performance and installation on
your target hardware before releasing.
