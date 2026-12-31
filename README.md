# Bo Crowman

**Crowman Tries to Cut It · Chapter One · v0.7.0**

[Play Chapter One](https://anthonymjimenez.github.io/bo-crowman/) · [Try showing a photo](https://anthonymjimenez.github.io/bo-crowman/friday/) · [Download v0.7.0](https://github.com/anthonymjimenez/bo-crowman/releases/tag/v0.7.0)

[![Bo carrying a parcel past Ma’s Tea and the Lint Trap as a taxi crosses Rookery Row](media/rookery-v07.png)](https://anthonymjimenez.github.io/bo-crowman/)

Thursday on Rookery Row. Bo delivers parcels and takes pictures when he can get a camera. He has eighty Marks in a tea tin, exactly enough for rent. Then Ma gives him a letter.

On Sunday at four, Kit can put fifty copies of *Crowbar Quarterly* in front of the whole street. The rent is due at six.

## Play

Play in your browser or open the standalone HTML download in Chrome or Firefox. The download runs offline. Pick **New game**, choose one of three envelopes and start Thursday. **Continue** opens your envelopes. The game saves in your browser. Keep using the same file in the same browser profile. If browser storage is unavailable, a warning appears and the session lasts until the tab closes.

This edition uses separate saves. To finish a web save from v0.6, [open the previous chapter](https://anthonymjimenez.github.io/bo-crowman/v0.6.0/) in the same browser and profile. For offline saves, use the [previous release](https://github.com/anthonymjimenez/bo-crowman/releases/tag/v0.6.0) at the original file location.

| What to do | Keyboard |
| --- | --- |
| Walk, move faster, tiptoe, hop | Arrows or WASD, Shift, C, Space |
| Talk, use, advance | E or Enter |
| Answer Mags | Two separate taps of E or Enter |
| Follow the next stop, map, list | X, M, Tab |
| Camera, move the frame, zoom, shutter | P, arrows, Z or −, Enter |
| Pictures, change place, inspect | I, Tab, Enter |
| Show the selected print to someone on the Row | G while choosing or inspecting a picture |
| Hide pencil marks or turn the card | T |
| Choose a page, place a print, lift it | Arrows, Enter, R |
| Fill empty pages, finish laying out the issue | A, K |
| Save a close-up or the finished magazine as a PNG | B |
| Pause, cancel or step back | Esc |

Click a stop to walk there. Click a choice or a hint to use it. Settings includes text speed, size, flashes, shaking, separate volume controls, a single-press alternative to holds and key bindings. A standard gamepad layout is included. A keyboard gives access to every shortcut.

## Take the pictures around

Open the [Friday preview](https://anthonymjimenez.github.io/bo-crowman/friday/) or its offline HTML file. It starts with the upside-down puddle and Mrs Pell. Press Enter to walk over, then E to continue. Esc backs up to the album if you want to choose another photo. Reload to reset the preview. It keeps all changes in memory and leaves normal save slots alone.

On Friday, wipe Ma’s window and hold a picture up to the glass. At the Lint Trap, pass two different prints down the row. When someone asks to look, use the arrows and Enter to pick the actual photograph. You can offer another. You can also approach people on the street or choose a print first in Pictures.

The album keeps the names of the people who saw each print. Once you have several readers, try showing someone a second picture. Different people notice different things. The magazine remembers your framing, and some of those conversations come back at the meeting. Showing the same photograph to the same person over and over earns no extra sales.

The Perch has more photographs than Bo needs. Try the water on the floor or play a note on the piano. In the tannery, listen before you move. In the tower, take your time. Nothing in the chapter runs on a real-world deadline.

On Friday, lay out three hotel photographs including the ballroom. On Sunday add two tannery views. The two skylines go together in the middle. Pick a cover and an optional back page. **A** fills gaps. **K** moves on when the pages are ready. You can read your issue again after the ending. **V** from Credits opens the art book.

## Make another writing pass

[The editable script](data/whole-city.csv) holds dialogue, camera thoughts, answers, letters and reactions. The numbered IDs follow the expanded manuscript. The remaining lines have names. Filter by Scene or Speaker, change Line and optionally Pose, then save as UTF-8 CSV.

- Keep the ID column unchanged. Leave the amount marker in the answer about the van job.
- For Bo, Ma and Mags use plain, listening, warm, looking away, worried or tired.
- Entries beginning with `show.` belong to a reader and a subject. `answer.` entries are player choices.
- Printed signs, the rent notice and other lettering drawn directly into an illustration are part of the artwork. Action hints live with the scenes.
- The four supplied recordings are The Round, Two Cups, The Press and Frame Twelve. The Perch ballroom and the March sequence leave space for rain, footsteps, the train and the clicks.

## Build and test

Python 3.10+ with its standard library is enough to build the game. Node 20+ runs the simulation.

```sh
python3 build.py
node tests/offline.cjs
```

The build writes **Play Bo Crowman.html**, **Try showing a photo.html**, **Bo Crowman - web.zip** and both web pages in **site/**. Earlier version folders are left alone. All game data, including the art and music, is embedded.

Rookery Row uses the original 320 × 180 pixel art. The game draws the shop lettering, menus, photographs and type on a 1920 × 1080 canvas. The art book preserves all 180 illustrations and design boards from the rework, including alternate versions of scenes.

```sh
node tests/browser.cjs
node tests/firefox.cjs
```

The Chrome test requires Playwright and Chrome. The Firefox check uses an isolated profile and a temporary loopback server. Set FIREFOX to the executable outside a standard macOS installation. Run `python3 build.py --classic` to rebuild the previous chapter in separate files. The three test commands also accept `--classic`.

| Project files | Contents |
| --- | --- |
| [press/chapter.js](press/chapter.js) | Four days, queues, story branches, income and the ending |
| [press/walk.js](press/walk.js) | Street, interiors, interaction points, traversal and footsteps |
| [press/marrowgate.js](press/marrowgate.js) | Original shopfronts, animated traffic, interiors, portraits and scene lighting |
| [press/photos.js](press/photos.js) | Framing, sharing, printing, page selection and exports |
| [press/scenes.js](press/scenes.js) | Dialogue, timed beats and hands-on actions |
| [press/menus.js](press/menus.js) and [press/controls.js](press/controls.js) | Menu drawing, input and settings |
| [press/core.js](press/core.js) | Drawing, sound, persistence and scene playback |
| [Art catalogue](art/whole-city/art.json) | Source names for the 180 WebP illustrations, menu boards and figure sheets |
| [art/prints/](art/prints/) | Thursday poses, print club, factory yard and ballroom detail from the previous game. After a classic build, run `node tools/export-plates.cjs` with Chrome and Playwright to render them again. |
| [classic_build.py](classic_build.py), [scripts/](scripts/) and [data/chapter.csv](data/chapter.csv) | Previous edition |
