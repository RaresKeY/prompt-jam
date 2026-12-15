# Prompt Jam

**[Play Prompt Jam in your browser](https://rareskey.github.io/prompt-jam/)**

Start a bedroom game studio with $160, three prep days and Byte, a tiny AI teammate who lives in a CRT. Research an idea, build and play it, then use the proceeds to fund your next game.

[![Byte at a desk beside a sleeping orange cat at sunset](assets/studio.png)](https://rareskey.github.io/prompt-jam/)

## Plan a season

1. **Check the Market.** Choose a genre to see which themes are hot. An original pairing earns a discovery bonus. Audiences tire of repeat releases. A first-place finish also sparks interest in that theme next season.
2. **Train Byte in the Lab.** Spend cash and prep days on themes, genres, gameplay mechanics, art or market predictions. Research finishes instantly. New mechanics and effects equip automatically. You can switch them between jams.
3. **Choose a free jam.** Sunset is a good starting point. Moonlight pays more and has tougher competition. Meet the featured theme for 22% extra appeal. Neon Expo and World Cup unlock as your studio earns fame.
4. **Build in seven days.** Pick a card or type a prompt. Try “A ghost racing through a neon city collecting hearts.” Use **All genres** on day one and **All themes** on day three to browse unlocked ideas. Playtest on day five, pick an upgrade, then name the game on day seven.

## Compete in four rounds

- **Promote each demo.** Post a clip for guaranteed fans or promise a high score for a bigger reward. Promotions take place within the game.
- **Play your creation.** Your score earns fans. Check the standings and your fan breakdown after each round.
- **Release updates.** Choose one of three upgrades between rounds. Look for the heart marking a fan request. Fulfilling it earns 20 extra fans in your next demo.

Even last place pays. Spend earnings in **Studio** on ad campaigns and permanent upgrades. Check **Library** for playable releases, reviews, lifetime earnings and a sequel button. A rematch is for practice. Choose **Next season** to earn again.

Tap **Save** beside your entry or **Save game** after the final. Choose **Open game page** to play that release outside the jam. **Copy game link** keeps its current upgrades, even if you start a new game. **Export HTML file** saves a separate file for a computer browser.

| Game | Goal | Controls |
| --- | --- | --- |
| Platformer | Collect items as they grow back | A and D or arrow keys to move, Space to jump |
| Space Racer | Grab loot and dodge meteors | Drag or use the up and down arrows |
| Cozy Farm | Plant, water and harvest | Tap plots or select with arrows and press Space |
| Puzzle | Clear connected groups of matching tiles | Tap groups or select with arrows and press Space |
| Survival | Dodge falling meteors and collect loot | Drag or use left and right |
| RPG | Defeat rivals and level up | Tap Cast, Guard or Heal, or use left, up and right |

Use the on-screen controls on a phone. Press **F** for native fullscreen where supported, **P** to pause a round or **M** to mute the studio.

## Install and play offline

To start over, open **? → Reset career → Delete career**. This permanently clears the career and game library in that browser or installed app. **Restart jam** keeps your studio and library.

To install the studio, open [Prompt Jam](https://rareskey.github.io/prompt-jam/). To install an individual game, open its game page first. On iPhone, paste the game link into Safari if you started inside another app. Tap **Share → Add to Home Screen**, turn on **Open as Web App** if shown, then tap **Add**. In other browsers, choose **Install app** if shown or use the browser's install menu.

Already downloaded a game? [Open a saved HTML game](https://rareskey.github.io/prompt-jam/?open) in Safari and select your file. Prompt Jam reads the game settings locally. Once the game's title appears, follow the same Home Screen steps.

Launch the installed app online once to let it cache the game. The **?** menu in the studio shows **Ready offline** when caching finishes.

You can also download [index.html](https://raw.githubusercontent.com/RaresKeY/prompt-jam/main/index.html) with **Save page as** and open the file in a browser.

Byte is a simulated AI that matches your words to built-in options. The game processes prompts locally, saves your choices and progress in browser storage when available, and uses no analytics or AI service. GitHub Pages serves the game files. A game link includes a numeric code for the gameplay choices and the game title after `#`. Anyone with the link can see the title and play that version. Your prompts and standings stay on your device. Career progress and the library live in this browser’s local storage. Clearing site data removes them. Save individual releases as files or links to keep them separately.

## Build and test

Run `python tools/build.py` from the repository root to rebuild `index.html` and `sw.js`. This step uses the Python standard library. Run `python tests/check.py` with PySide6 QtWebEngine installed for the offscreen browser tests.

The [project guide](specs/_readme.md) covers the design, artwork and verification steps.
