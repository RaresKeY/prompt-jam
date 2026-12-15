# Prompt Jam

**[Play Prompt Jam in your browser](https://rareskey.github.io/prompt-jam/)**

You have seven days to make a game with Byte, a tiny AI teammate who lives in a CRT. Pick a card or type a prompt. Try “A ghost racing through a neon city collecting hearts.” Watch the preview change on Byte's screen.

[![Byte at a desk beside a sleeping orange cat at sunset](assets/studio.png)](https://rareskey.github.io/prompt-jam/)

## Enter the Sunset Jam

Playtest on day five, choose an upgrade, then name your entry on day seven. Win the most fans over four rounds against four simulated rivals.

- **Promote each demo.** Post a clip for guaranteed fans or promise a high score for a bigger reward. Promotions take place within the game.
- **Play your creation.** Your score earns fans. Check the standings and your fan breakdown after each round.
- **Release updates.** Choose one of three upgrades between rounds. Look for the heart marking a fan request. Fulfilling it earns 20 extra fans in your next demo.

Tap **Save** beside your entry or **Save game** after the final. Choose **Open game page** to play that release outside the jam. **Copy game link** keeps its current upgrades, even if you start a new game. **Export HTML file** saves a separate file for a computer browser.

| Game | Goal | Controls |
| --- | --- | --- |
| Platformer | Collect items as they grow back | A and D or arrow keys to move, Space to jump |
| Space Racer | Grab loot and dodge meteors | Drag or use the up and down arrows |
| Cozy Farm | Plant, water and harvest | Tap plots or select with arrows and press Space |

Use the on-screen controls on a phone. Press **F** for native fullscreen where supported, **P** to pause a round or **M** to mute the studio.

## Install and play offline

To install the studio, open [Prompt Jam](https://rareskey.github.io/prompt-jam/). To install an individual game, open its game page first. On iPhone, paste the game link into Safari if you started inside another app. Tap **Share → Add to Home Screen**, turn on **Open as Web App** if shown, then tap **Add**. In other browsers, choose **Install app** if shown or use the browser's install menu.

Already downloaded a game? [Open a saved HTML game](https://rareskey.github.io/prompt-jam/?open) in Safari and select your file. Prompt Jam reads the game settings locally. Once the game's title appears, follow the same Home Screen steps.

Launch the installed app online once to let it cache the game. The **?** menu in the studio shows **Ready offline** when caching finishes.

You can also download [index.html](https://raw.githubusercontent.com/RaresKeY/prompt-jam/main/index.html) with **Save page as** and open the file in a browser.

Byte is a simulated AI that matches your words to built-in options. The game processes prompts locally, saves your choices and progress in browser storage when available, and uses no analytics or AI service. GitHub Pages serves the game files. A game link includes a numeric code for the gameplay choices and the game title after `#`. Anyone with the link can see the title and play that version. Your prompts and standings stay on your device.

## Build and test

Run `python tools/build.py` from the repository root to rebuild `index.html` and `sw.js`. This step uses the Python standard library. Run `python tests/check.py` with PySide6 QtWebEngine installed for the offscreen browser tests.

The [project guide](specs/_readme.md) covers the design, artwork and verification steps.
