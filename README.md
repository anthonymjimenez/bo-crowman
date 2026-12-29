[![Bo Crowman on the rooftops of Marrowgate](art/key-art/banner_960x240.png)](https://anthonymjimenez.github.io/bo-crowman/)

# Bo Crowman

**[Play Chapter One](https://anthonymjimenez.github.io/bo-crowman/)** · [Download v0.2.0](https://github.com/anthonymjimenez/bo-crowman/releases/tag/v0.2.0) · [Finish a v0.1.2 save](https://anthonymjimenez.github.io/bo-crowman/v0.1.2/)

Three parcels left. Rent is due Sunday. By dawn, the Gilded Perch will be gone.

Bo is a courier. Mags has a camera and a plan. If they can get inside the hotel tonight, they might sell enough copies of *Crowbar Quarterly* to keep Bo in his flat.

[![Rookery Row in the rain](media/row.png)](https://anthonymjimenez.github.io/bo-crowman/) [![The Gilded Perch through the viewfinder](media/first.png)](https://anthonymjimenez.github.io/bo-crowman/)

## Start here

Open the game on a computer in Chrome or Firefox. Choose **New game** to start the Thursday round. Follow the dots to the umbrella stall on the right. **X** walks toward the objective and **E** starts the conversation.

Short on time? **First look • Ballroom** puts you beside Mags. Press **P** and give the room a few seconds. The preview has no autosave, so you can try it without affecting a playthrough.

| Action | Keys |
| --- | --- |
| Walk, follow the trail, show or hide it | Arrows or WASD, X, G |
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
| Pause, save, go back | Esc |
| Open the record player from the title | M |

## Make a paper

Your first picture teaches you how to hold an old photo up to the same place today. After that you have five frames to spend at the hotel. Three extra shots stay in reserve for the story. You can head downstairs early. The contact sheet will show the pictures you left behind.

Develop your film on the left side of the Nest. At the desk, choose three prints and decide which belongs on the front. Paste a copy on Rookery Row. Remember where you left it.

In Issue One, keep the three pieces of evidence together. Add up to three other prints, then press **P** to choose the cover. On a finished issue **P** saves a 1152 × 1600 PNG. Browse the pages with the arrows. You can return to published issues from the journal.

![A printed copy of Crowbar Quarterly](media/issue-zero.png)

## Sound and saves

*Marrowgate* plays around town. *Featherfoot* is the original *Bojack Crowman* game mix. It fades in when Bo sneaks in a guarded room and fades out when he stops, runs, hides, opens the camera or leaves. The record player lets you switch this track off. Settings also control voices, effects, reduced flashes, camera speed and assistance.

The game saves in the current browser. Use Esc before closing. Online and offline copies have separate saves. This chapter has its own save slot. For a game started online in v0.1.2, open the [previous build](https://anthonymjimenez.github.io/bo-crowman/v0.1.2/) in the same browser and profile.

For offline play, download [Bo-Crowman-v0.2.0.html](https://github.com/anthonymjimenez/bo-crowman/releases/download/v0.2.0/Bo-Crowman-v0.2.0.html). The single file includes the game, pictures, fonts and audio.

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
| [scripts/](scripts/) | Playable route, photography, print layout, encounters and rendering |
| [audio/](audio/) and [data/clips.txt](data/clips.txt) | Game mixes, source takes and clips selected for the build |
| [tests/](tests/) | Route simulation, real keyboard, audio and PNG checks |

The offline simulation uses Node 20 or newer. It covers the chapter, photo choices, routes, rent outcomes and save recovery. Run `node tests/browser.cjs` with Playwright and Chrome installed. Run `node tests/firefox.cjs` with Firefox installed. Set `FIREFOX` to its executable if needed. Set `STILLS` to a directory to capture scenes during the Chrome test.

[Report a bug](https://github.com/anthonymjimenez/bo-crowman/issues/new) with the room, last action, expected result and browser.
