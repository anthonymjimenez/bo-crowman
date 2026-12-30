[![Bo Crowman on the rooftops of Marrowgate](art/key-art/banner_960x240.png)](https://anthonymjimenez.github.io/bo-crowman/)

# Bo Crowman

**Chapter One · Ashcombe · v0.4.0**

**[Play Chapter One](https://anthonymjimenez.github.io/bo-crowman/)** · [Download v0.4.0](https://github.com/anthonymjimenez/bo-crowman/releases/tag/v0.4.0) · [Finish an older save](#sound-and-saves)

Bo has twelve Marks. He needs a hundred and twenty by Sunday. Mags has a camera, the Gilded Perch comes down at dawn, and somebody at Ma's might pay to see a picture of the ballroom one last time.

Take the photographs, print three issues of *Crowbar Quarterly* and find the roll of film Bo left in the clock at Ashcombe last March.

[![Rookery Row in the rain](media/row.png)](https://anthonymjimenez.github.io/bo-crowman/) [![Bo and Mags take a turn at the Gilded Perch](media/waltz.png)](https://anthonymjimenez.github.io/bo-crowman/)

## Thursday to Sunday

Mags takes a picture of Bo on his delivery round. Pick how he reacts and look for her first print in the darkroom on Friday. The portrait takes no film from your roll. You can keep it on the wall at home, beside the window portrait, or save a copy from the album.

![Thursday, photographed by Mags](media/thursday.png) ![Looking down from the tannery catwalk](media/catwalk.png)

Explore 19 maps on foot. Follow the last shift at the Perch, choose a way into the tannery, then take Hill Road up to Ashcombe. Watch for the city mural on the way to the tower. Try **V** to hide the prompts while walking.

[![The gate at Ashcombe](media/hill-road.png)](https://anthonymjimenez.github.io/bo-crowman/) [![Bo and Mags in the clock tower](media/clock-tower.png)](https://anthonymjimenez.github.io/bo-crowman/)

## Start here

Play online or download [Bo-Crowman-v0.4.0.html](https://github.com/anthonymjimenez/bo-crowman/releases/download/v0.4.0/Bo-Crowman-v0.4.0.html) and open it in Chrome or Firefox on a computer. If you have only the source files, [build the game](#build-and-test) first. Choose **New game** to start the Thursday round. Follow the dots to the umbrella stall on the right. **X** walks toward the objective and **E** starts the conversation.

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
| Open the record player and Chapter records from the title | M |

## Make a paper

Your first picture teaches you how to hold an old photo up to the same place today. After that you have five frames to spend at the hotel. Three extra shots stay in reserve for the story. You can head downstairs early. The contact sheet will show the pictures you left behind.

Develop your film on the left side of the Nest. At the desk, choose three prints for Issue Zero. A promise to keep a portrait private rules it out for print. Check the sales estimate before you settle on a cover. Paste a copy on Rookery Row, then come back on Saturday to see what a reader wrote. Each new wall pays once.

For Issue One, keep the van, letter and site dates together. Add up to three more prints. On Saturday night, pin a photo to your wall and answer the phone before heading up the hill.

For Issue Two, develop the roll you found and line up the last negative with your photograph from the gallery. Keep both views and choose at least one more picture. Your cover changes who comes to Ma’s and what they write back. Settle up before visiting the pawnshop.

In Issues One and Two, press **P** to choose a cover when the selection is ready. With a finished issue open, **P** saves a 1152 × 1600 PNG. Browse the pages with the arrows. Reopen published issues from the journal.

![A printed copy of Crowbar Quarterly](media/issue-zero.png)

## Sound and saves

Press **M** on the title screen, open **Chapter records** and choose a track with **Enter**. If the needle is lifted, drop it first. The four new records use stereo game mixes of the supplied takes.

| Take | Record | Where to listen |
| --- | --- | --- |
| 1 | The Press | The twelve-second percussion loop plays while you lay out and print Issues Zero and One. |
| 2 | Two Cups | The warm, ringing chords connect Friday tea at Ma’s to the conversation in the clock tower. |
| 3 | The Round | The beat builds into the tune on the first delivery run. It returns when you post Issue One on Saturday. |
| 4 | Frame Twelve | The brass enters as the two skylines lock together. The quieter passage carries the reveal. Listen for it again at the pawnshop. |

*Marrowgate* plays around town. The original *Bojack Crowman* mix, *Featherfoot*, only plays while Bo is sneaking past a guard. It fades when he stops sneaking, runs, hides, raises the camera or leaves. Switch it off separately at the record player.

Esc saves in the current browser. This chapter uses its own save slot. Start a new game for Ashcombe. To continue an older online save, open [v0.3.0 for Thursday and v0.2.0 saves](https://anthonymjimenez.github.io/bo-crowman/v0.3.0/) or [v0.1.2](https://anthonymjimenez.github.io/bo-crowman/v0.1.2/) in the same browser and profile. Online and offline copies have separate saves.

## Build and test

Python 3.10 or newer builds the game with the standard library. The browser runs the JavaScript on a 320 × 180 canvas.

```sh
python3 build.py
node tests/offline.cjs
```

The build creates `Play Bo Crowman.html`, `Bo Crowman - web.zip` and `site/`. The [Pages branch](https://github.com/anthonymjimenez/bo-crowman/tree/gh-pages) keeps the earlier games under `v0.3.0/` and `v0.1.2/`.

| Files | What to edit |
| --- | --- |
| [data/chapter.csv](data/chapter.csv) | Editable script in scene order. Keep IDs and choice symbols intact. Save as UTF-8 CSV and rebuild. |
| [art/new-art/](art/new-art/) | Camera views, street layers, rooms, paper pieces and lettering |
| [art/level-maps/data/](art/level-maps/data/) | Floor plans, lighting and patrols |
| [scenery.js](scripts/scenery.js) | Architecture, reflections, rain and changes to the street after publication |
| [thursday.js](scripts/thursday.js) | Portraits, the darkroom reveal and character animation |
| [ashcombe.js](scripts/ashcombe.js) and [artwork.js](scripts/artwork.js) | Character choices, Ashcombe, the skyline match and Sunday at Ma’s |
| [scripts/](scripts/) | Playable route, photography, print layout, encounters and rendering |
| [audio/](audio/) and [data/clips.txt](data/clips.txt) | Game mixes, source takes and clips selected for the build |
| [tests/](tests/) | Route simulation, real keyboard, audio and PNG checks |

The offline simulation uses Node 20 or newer. It covers the chapter, photo choices, routes, rent outcomes and save recovery. Run `node tests/browser.cjs` with Playwright and Chrome installed. Run `node tests/firefox.cjs` with Firefox installed. Set `FIREFOX` to its executable if needed. Set `STILLS` to a directory to capture scenes during the Chrome test.

[Report a bug](https://github.com/anthonymjimenez/bo-crowman/issues/new) with the room, last action, expected result and browser.
