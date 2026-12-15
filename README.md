# Prompt Jam

**[Play Prompt Jam in your browser](https://rareskey.github.io/prompt-jam/)**

You have seven days to make a game with Byte, a tiny AI teammate who lives in a CRT. Pick a card or type a prompt. Try “A ghost racing through a neon city collecting hearts.” Watch the preview change on Byte's screen.

[![Byte at a desk beside a sleeping orange cat at sunset](assets/studio.png)](https://rareskey.github.io/prompt-jam/)

## From idea to arcade

Choose a hero, world and ability, then try your build on day five. Remix the level, change the loot or ask Byte for an edit. Use your playtest score to pick an upgrade, name your game and launch it. **Save game** downloads a standalone HTML copy of your creation.

| Game | Goal | Controls |
| --- | --- | --- |
| Platformer | Collect items as they grow back | A and D or arrow keys to move, Space to jump |
| Space Racer | Grab loot and dodge meteors | Drag or use the up and down arrows |
| Cozy Farm | Plant, water and harvest | Tap plots or use arrow keys and Space |

Use the on-screen controls on a phone. Press **P** to pause a round or **M** to mute the studio.

## Offline play and privacy

Download [index.html](https://raw.githubusercontent.com/RaresKeY/prompt-jam/main/index.html) with **Save page as**, then open the file in a browser. The game includes its own art, code and sound effects.

Byte is a simulated AI that matches your words to built-in options. The game processes prompts locally, saves your choices and progress in browser storage when available, and uses no analytics or AI service. GitHub Pages serves the initial page.

## Build and test

Run `python tools/build.py` from the repository root to rebuild `index.html`. This step uses the Python standard library. Run `python tests/check.py` with PySide6 QtWebEngine installed for the offscreen browser tests.

The [project guide](specs/_readme.md) covers the design, artwork and verification steps.
