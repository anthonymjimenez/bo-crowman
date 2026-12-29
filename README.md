[![Bo Crowman on the rooftops of Marrowgate](art/key-art/banner_960x240.png)](https://anthonymjimenez.github.io/bo-crowman/)

# Bo Crowman

**[Play Chapter One](https://anthonymjimenez.github.io/bo-crowman/)** · [Download v0.3.0](https://github.com/anthonymjimenez/bo-crowman/releases/tag/v0.3.0) · [Finish a v0.1.2 save](https://anthonymjimenez.github.io/bo-crowman/v0.1.2/)

Three parcels left. Rent is due Sunday. By dawn, the Gilded Perch will be gone.

Bo is a courier. Mags has a camera and a plan. If they can get inside the hotel tonight, they might sell enough copies of *Crowbar Quarterly* to keep Bo in his flat.

[![Rookery Row in the rain](media/row.png)](https://anthonymjimenez.github.io/bo-crowman/) [![Bo and Mags take a turn at the Gilded Perch](media/waltz.png)](https://anthonymjimenez.github.io/bo-crowman/)

## Thursday · v0.3.0

Mags takes a picture of Bo on his delivery round. Pick how he reacts and look for her first print in the darkroom on Friday. The portrait takes no film from your roll. You can keep it on the wall at home, beside the window portrait, or save a copy from the album.

![Thursday, photographed by Mags](media/thursday.png) ![Looking down from the tannery catwalk](media/catwalk.png)

All 13 maps have new details to find on foot. Watch the hotel lights break up in the water, follow the pipes into the basement and look down through the tannery grating. Try **V** to hide the prompts while walking.

## Start here

Open the game on a computer in Chrome or Firefox. Choose **New game** to start the Thursday round. Follow the dots to the umbrella stall on the right. **X** walks toward the objective and **E** starts the conversation.

**First look • Ballroom** puts you beside Mags without affecting a save. Press **P** and give the room a few seconds. Try taking a picture before she walks in, mid-step, or after she stops.

![The ballroom through Bo's viewfinder](media/first.png) ![Mags crossing the frame](media/entering.png)

| Action | Keys |
| --- | --- |
| Walk, follow the trail, show or hide it | Arrows or WASD, X, G |
| Hide or restore the walking interface | V |
| Talk, use something, confirm | E or Enter |
| Hop a gap, run, sneak | Space with a direction, hold Shift, C |
| Look ahead, use the torch | Hold Alt and a direction, L |
| Caw, throw a pebble, eat a rice cake | Q, F, R |
| Raise or lower the camera | P |
| Change subjects, zoom where available, toggle flash | Tab, Z, F |
| Take a picture | Enter or click |
| Align two pictures, steady them, confirm | Arrows, T, Enter |
| Inspect a print with the lens | Arrows or pointer, then Enter |
| Open the journal, map and prints | Tab |
| Save the Thursday portrait from the album | P |
| Pause, save, go back | Esc |
| Open the record player from the title | M |

## Make a paper

Your first picture teaches you how to hold an old photo up to the same place today. After that you have five frames to spend at the hotel. Three extra shots stay in reserve for the story. You can head downstairs early. The contact sheet will show the pictures you left behind.

Develop your film on the left side of the Nest. At the desk, choose three prints and decide which belongs on the front. Paste a copy on Rookery Row. Walk back to your first wall on Saturday to see what the neighbours made of your cover. Each new posting earns a few Marks. Save a bare wall for the second issue.

In Issue One, keep the three pieces of evidence together. Add up to three other prints, then press **P** to choose the cover. On a finished issue **P** saves a 1152 × 1600 PNG. Browse the pages with the arrows. You can return to published issues from the journal.

![A printed copy of Crowbar Quarterly](media/issue-zero.png)

## Sound and saves

*Marrowgate* plays around town. *Featherfoot* is the original *Bojack Crowman* game mix. It fades in when Bo sneaks in a guarded room and fades out when he stops, runs, hides, opens the camera or leaves. The record player lets you switch this track off. Settings also control voices, effects, reduced flashes, camera speed and assistance.

The game saves in the current browser. Use Esc before closing. Online and offline copies have separate saves. Continue picks up v0.2.0 saves. If you passed the stall in that version, the game uses the portrait of Bo looking at Mags. If you already developed your first roll, look in the album. For a game started online in v0.1.2, open the [previous build](https://anthonymjimenez.github.io/bo-crowman/v0.1.2/) in the same browser and profile.

For offline play, download [Bo-Crowman-v0.3.0.html](https://github.com/anthonymjimenez/bo-crowman/releases/download/v0.3.0/Bo-Crowman-v0.3.0.html). The single file includes the game, pictures, fonts and audio.

## Build and test

Python 3.10 or newer builds the game with the standard library. The browser runs the JavaScript on a 320 × 180 canvas.

```sh
git clone https://github.com/anthonymjimenez/bo-crowman.git
cd bo-crowman
python3 build.py
node tests/offline.cjs
```

The build creates `Play Bo Crowman.html`, `Bo Crowman - web.zip` and `site/`. The [Pages branch](https://github.com/anthonymjimenez/bo-crowman/tree/gh-pages) also retains the previous build under `v0.1.2/`.

| Files | What to edit |
| --- | --- |
| [data/chapter.json](data/chapter.json) | Speaker, dialogue and optional portrait expression, keyed by scene |
| [art/new-art/](art/new-art/) | Camera views, street layers, rooms, paper pieces and lettering |
| [art/level-maps/data/](art/level-maps/data/) | Floor plans, lighting and patrols |
| [scenery.js](scripts/scenery.js) | Architecture, reflections, rain and changes to the street after publication |
| [thursday.js](scripts/thursday.js) | Portraits, the darkroom reveal and character animation |
| [scripts/](scripts/) | Playable route, photography, print layout, encounters and rendering |
| [audio/](audio/) and [data/clips.txt](data/clips.txt) | Game mixes, source takes and clips selected for the build |
| [tests/](tests/) | Route simulation, real keyboard, audio and PNG checks |

The offline simulation uses Node 20 or newer. It covers the chapter, photo choices, routes, rent outcomes and save recovery. Run `node tests/browser.cjs` with Playwright and Chrome installed. Run `node tests/firefox.cjs` with Firefox installed. Set `FIREFOX` to its executable if needed. Set `STILLS` to a directory to capture scenes during the Chrome test.

[Report a bug](https://github.com/anthonymjimenez/bo-crowman/issues/new) with the room, last action, expected result and browser.
