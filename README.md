[![Bo Crowman on the rooftops of Marrowgate. Sneak. Snap. Publish.](art/key-art/banner_960x240.png)](https://anthonymjimenez.github.io/bo-crowman/)

# Bo Crowman

**[Play in your browser](https://anthonymjimenez.github.io/bo-crowman/)** · [Download v0.1.1](https://github.com/anthonymjimenez/bo-crowman/releases/tag/v0.1.1) · [Report a bug](https://github.com/anthonymjimenez/bo-crowman/issues/new)

The Gilded Perch Hotel comes down at dawn. Tonight, Bo and Mags are sneaking in for one last roll of film. Somewhere below the ballroom, they find a door older than the hotel.

You play Bo, a crow who photographs the places Marrowgate is about to lose. Get past the night watch, choose what to take or leave, and turn your photographs into *Crowbar Quarterly*.

## Your first night

Open the game on a desktop or laptop in Chrome or Firefox. Select **New game** and press **Enter**. To play offline, download [Bo-Crowman-v0.1.1.html](https://github.com/anthonymjimenez/bo-crowman/releases/download/v0.1.1/Bo-Crowman-v0.1.1.html) and open it in your browser.

Follow the gold trail through the gate. At the broken floor, line up with the three yellow arrows, face up and tap **Space**. Inside the ballroom, press **P** to raise your camera. Story photographs always work, even on an empty roll.

| Action | Controls |
| --- | --- |
| Open the record player from the title screen | M or click the turntable |
| Walk | WASD, arrow keys or click a destination |
| Interact or confirm | E or Enter |
| Sneak, run, hop | C, hold Shift, Space |
| Peek | Hold Alt and a direction |
| Raise or lower the camera | P or right click |
| Aim, cycle subjects, zoom | Arrow keys, Tab, Z |
| Take a photo | Enter or left click |
| Flashlight, caw, throw a pebble, eat | L, Q, F, R |
| Toggle flash while framing | F |
| Open the journal or toggle the trail | Tab or G |
| Pause or go back | Esc |

**Saving** uses one slot in your browser. Choose **Esc → Save and quit** before leaving. Return to the same address and browser profile to continue. The online and offline copies have separate saves. Clearing site data can erase progress.

## Soundtrack

Press **M** on the title screen to listen. You can also use **Settings → Record player** or walk up to the turntable at the Nest and press **E**.

With **Follow location** on, *Bojack Crowman* plays on the title screen and through the hotel and tannery. The beat keeps going as you change rooms. *Marrowgate* fades in at the Nest and around the neighborhood. Music softens during dialogue and while framing a shot.

Choose a record to keep it playing everywhere. **Lift needle** mutes the music and **Drop needle** restores your volume. Choose **Follow location** to go back to the automatic soundtrack. Your browser remembers the selection.

## What's in v0.1.1

The prologue and Chapter 1, *Rust and Salvage*, span 13 maps. You can enter the hotel two ways and the tannery four ways. Photograph a guard to learn their patrol, or use evidence to talk your way out of a Standoff.

Back at the Nest, develop your film and put together two issues of *Crowbar Quarterly*. Your first selection becomes the cover. Choose **Save PNG** on the finished spread to keep a copy.

<details>
<summary>See an issue exported from the game · contains prologue clues</summary>

![Issue zero of Crowbar Quarterly, with the Gilded Perch ballroom on the cover](media/issue-zero.png)

</details>

This prototype is designed for keyboard and mouse. Dialogue, companion movement and climbing are still being refined. AI tools assisted with art, writing, programming and the track *Marrowgate*.

## Build from source

The game runs on a 320 × 180 HTML canvas with JavaScript and native browser audio. Python 3.10 or newer packages the game with its standard library.

```sh
git clone https://github.com/anthonymjimenez/bo-crowman.git
cd bo-crowman
python3 build.py
```

Open `Play Bo Crowman.html` locally. The build also produces `Bo Crowman - web.zip` for static hosting and `site/` for the [GitHub Pages branch](https://github.com/anthonymjimenez/bo-crowman/tree/gh-pages).

| Path | Contents |
| --- | --- |
| [scripts/](scripts/) | Movement, guard behavior, story, photography, publishing and rendering |
| [audio/](audio/) | Game mixes of *Bojack Crowman* and *Marrowgate* |
| [data/](data/) | Subjects, items, opponents, equipment and tuning values |
| [art/level-maps/data/](art/level-maps/data/) | Floor plans, connections, lighting and patrol routes |
| [tests/](tests/) | Simulated and browser playthroughs |

## Test a build

Run `node tests/offline.cjs` with Node 20 or newer after building. The simulation checks the story route, all entrances, save recovery, both issues, Standoffs, record selection and ending conditions.

For the browser checks, run `node tests/browser.cjs` with Playwright and Google Chrome installed. Run `node tests/firefox.cjs` with Firefox installed. Both tests check playback, transitions and muting. Set `FIREFOX` to the executable path if it differs from the default macOS location.

When reporting a problem, include the browser, room, last action and what happened. A screenshot of the field journal map helps locate the exact spot.
