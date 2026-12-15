# Design and runtime

The portable game runs directly from disk. Rebuild with `python tools/build.py` from the project root. Edit sources in `src/`. The two original typefaces in `assets/` can be regenerated with `python tools/font.py` using fontTools and woff2_compress. No library or remote service is required to play.

Byte uses local intent matching and a library of characters, palettes, abilities and game rules. Free text can suggest combinations. Visible choices always work without typing. A seven-day run includes a test and four scored demos. Failure in the test informs the next suggestion and leaves the launch available. Players can revisit earlier days or begin a fresh game. The final build supports free play and export.

Render the studio edge to edge with interface and speech controls in separate layers. Adapt the stage and controls for phones. The screen preview and full arcade game share a fixed logical pixel canvas and the same game configuration. Support pointer, touch and keyboard controls, pause and mute. Short event sounds use local oscillators on user interaction. Never start sound on page load.

## Build decisions

Select a jam from the career desk. The first four days select a genre, a hero, a theme and an ability. The genre and theme pickers expose the full learned catalog. Prompt matching uses the same unlocks. Hover over the options to preview different heroes and scenery. Day 5 lets you switch loot, cycle through five level layouts, or prompt Byte for a revision before the 20-second test. A second ability and a title complete the build. Each competition demo lasts 30 seconds before time upgrades. The test target is 6 points. Each genre has a starting target and round increment. Platformer and Space Racer use 12 and 2, Cozy Farm 16 and 4, Puzzle 30 and 9, Survival 10 and 2, and RPG 12 and 3. Export includes current gameplay choices and updates. Scores, rankings and prior builds stay on the device.

## Jam competition

The entry competes with four to six simulated games, depending on the event. The title, hero and genre seed rival fan counts and fan requests. Each completed round adds 20 fans plus 64 times the score-to-target ratio, rounded and capped at 96 extra fans. Apply the [market multiplier and event reach](career.md) to that base audience. Posting a clip earns 15 fans. Streaming pays 32 at the target. A challenge pays 50 at 140% of the target, rounded up. A heart marks the update worth 20 extra fans at the following demo. Ties share the same position.

After rounds one to three, release one permanent update per round. Each update changes the playable build and later exports. Leaving before a demo ends awards nothing. Replay after round four leaves the standings unchanged. A rematch resets fans and updates to the original day-seven entry for practice. Pay the studio and archive the game only once per competitive final. Previous saves with a launch score enter the standings after round one.

## Installed app

The manifest and service worker use project-relative paths. The worker preloads the game, manifest and icons, limits caching to those paths and uses the network first for navigation. Build hashes rotate the cache without clearing progress. Generate icons with `python tools/icons.py` before rebuilding if the design changes. The fullscreen button and F key request browser fullscreen on the document, including during arcade play and in exported games.

Save opens a choice of a dedicated game page, a link to that page or an explicit HTML export. The hosted studio uses the static manifest. Each game page derives a standalone manifest from the same template with the release URL as its launch target. The title appears in the fragment and falls back to a generated name if removed. The page runs independently of the studio save. Installation requires the browser's own controls, including Share and Add to Home Screen on iPhone.

The `play` query carries a version digit (1), then one digit each for genre, hero, zone, loot, layout and both powers, followed by up to three update indices in round order. Version 2 extends the genre and theme ranges and inserts two digits before the updates to encode the mechanic and art options. Keep the option order stable when adding content. The query contains only preset choices. `?open` or the help menu opens the HTML file picker. Treat the file as text, recognize the embedded build JSON, and validate the same fields as a link. Never run imported markup or scripts. Opening a release leaves the current jam intact.

Play using the on-screen controls or keys. A and D or left and right move the platformer character. Space jumps. Steer the racer with up and down or drag on the board. Tap plots on the farm or select with arrows and use Space. P or Escape pauses a round. M mutes the studio. In Puzzle, tap connected groups of two or more tiles or select with arrows and Space. In Survival, drag or move left and right to avoid falling meteors. In RPG, select Cast, Guard or Heal with the on-screen moves or left, up and right. The sound button works in both views.

## Verification

Run `python tests/check.py` with PySide6 QtWebEngine installed to exercise the generated HTML in an isolated offscreen browser. The checks cover prompts, all six genres, career rewards, unlocks, market trends, library and sequels, layout changes, playtest navigation, pause, scoring, timers, campaign rewards, standings, upgrades, exports and rematches. Lint the scripts as a single browser program with `cat src/{sprites,app,arcade,ui,cup,career,desk,story}.js | deno lint -`. For visual review, inspect the studio at phone and desktop sizes and the game preview on the CRT. Complete a jam and open its exported file locally.

Check both Save controls, game link round trips, malformed codes and HTML import. On a hosted build, open a release with empty storage, check the manifest launch URL, start play, reload offline and return to the studio. Verify the original jam still has its progress.
