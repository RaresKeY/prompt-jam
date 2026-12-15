# Design and runtime

The portable game runs directly from disk. Rebuild with `python tools/build.py` from the project root. Edit sources in `src/`. The two original typefaces in `assets/` can be regenerated with `python tools/font.py` using fontTools and woff2_compress. No library or remote service is required to play.

Byte uses local intent matching and a library of characters, palettes, abilities and game rules. Free text can suggest combinations. Visible choices always work without typing. A seven-day run includes a test and a scored launch. Failure in the test informs the next suggestion and leaves the launch available. Players can revisit earlier days or begin a fresh game. The launch can be replayed and saved as a standalone arcade file.

Render the studio edge to edge with interface and speech controls in separate layers. Adapt the stage and controls for phones. The screen preview and full arcade game share a fixed logical pixel canvas and the same game configuration. Support pointer, touch and keyboard controls, pause and mute. Short event sounds use local oscillators on user interaction. Never start sound on page load.

## Build decisions

The first four days select a game type, a hero, a world and an ability. Hover over the options to preview different heroes and scenery. Day 5 lets you switch loot, cycle through five level layouts, or prompt Byte for a revision before the 20-second test. A second ability and a title complete the build. The launch lasts 30 seconds. The time upgrade extends either round by eight seconds. Targets are 6 and 12 points. Save game on the results screen embeds the selected game rules, original sprites, type and settings into a separate HTML file.

Play using the on-screen controls or keys. A and D or left and right move the platformer character. Space jumps. Steer the racer with up and down or drag on the board. Tap plots on the farm or select with arrows and use Space. P or Escape pauses a round. M mutes the studio. The sound button works in both views.

## Verification

Run `python tests/check.py` with PySide6 QtWebEngine installed to exercise the generated HTML in an isolated offscreen browser. The checks cover prompts, all three routes, layout changes, playtest navigation, pause, upgrades, scoring and timers. Lint the scripts as a single browser program with `cat src/{sprites,arcade,ui,story}.js | deno lint -`. For visual review, inspect the studio at phone and desktop sizes and the game preview on the CRT. Complete a jam and open its exported file locally.
