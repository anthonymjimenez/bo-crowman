# Bo Crowman

**Crowman Tries to Cut It · Chapter One · v0.8.0**

[Play Chapter One](https://anthonymjimenez.github.io/bo-crowman/) · [Show Mrs Pell a picture](https://anthonymjimenez.github.io/bo-crowman/friday/) · [Download the offline game](https://github.com/anthonymjimenez/bo-crowman/releases/tag/v0.8.0)

![Bo on Rookery Row](media/rookery-v08.png) ![Mags and Bo at the Gilded Perch](media/hotel-v08.png)

Bo has eighty Marks in a tea tin. It was enough for the rent until this morning.

Mags has a camera, a job laying out kitchens for Atlas and a fresh copy of the magazine she used to run. Its cover shows the Gilded Perch from the other side of the street. Nobody went inside. The building comes down at six.

By Sunday at four, Bo wants fifty copies of *Crowbar Quarterly* on Kit’s table. He has two hours to sell them.

## Play

Open the [game](https://anthonymjimenez.github.io/bo-crowman/) or open **Play Bo Crowman.html** in a desktop browser. Start a new game for Thursday’s deliveries. Pick **First look** to try the ballroom camera without saving. The [Friday sample](https://anthonymjimenez.github.io/bo-crowman/friday/) also leaves your chapter save alone.

The game saves on your device at room changes, story checkpoints and pause. Use the same browser and profile for **Continue**. This chapter starts a separate save. Existing saves still work in [v0.6.0](https://anthonymjimenez.github.io/bo-crowman/v0.6.0/) and [v0.7.0](https://anthonymjimenez.github.io/bo-crowman/v0.7.0/).

| Action | Keyboard |
| --- | --- |
| Walk, run, hop | Arrows or WASD, Shift, Space |
| Sneak, torch, distract | C, L, F for a pebble or Q for a call |
| Follow the trail, use a door or talk | X, then E or Enter |
| Answer two clicks | Tap E twice |
| Camera, frame, zoom, flash, shutter | P, arrows, Z, F, Enter |
| Choose another nearby subject | Tab with camera up |
| Match a photograph | Arrows or T to align, then Enter |
| Journal and map | Tab or J |
| Photographs, browse, enlarge, compare | I, left or right, Z, T |
| Show a developed print to someone nearby | G in the album, or talk to the reader |
| Select a print in the layout, keep the pages | Enter, then P |
| Save a photo or magazine as a PNG | P in the album or open issue |
| Pause or step back | Esc |
| Toggle the trail or hide the HUD | G or V while walking |

![A few Thursdays at Mags’s](media/thursdays-v08.png) ![Mrs Pell recognizes the ballroom](media/pell-v08.png)

### Making the first issue

- **Thursday** — Deliver the three parcels in any order. Jump up to Mrs Pell’s window. After tea, look at the envelopes on Bo’s desk. At Mags’s, look through *Side Door* on the bed and check the top shelf.
- **Friday** — Develop the roll. At the laundry, pass two different photos along the seats. Show your work to neighbors, meet Kit and Len, then choose three hotel pictures at home. The ballroom gets a page.
- **Saturday** — Take a route through Halvorsen’s. Pair a view of the vats with a second print. After the phone rings, find batteries and take the bus east. The tower has three approaches.
- **Sunday** — Develop both rolls. At the Union Rooms, put the two views of Marrowgate together, choose a cover and run fifty copies. Readers remember the prints you showed them. Your decisions affect how much of the rent Bo can pay.

![Kit’s press at the Union Rooms](media/union-v08.png) ![The finished first issue](media/issue-v08.png)

## Writing and art

Edit [the four-day script](data/whole-city.csv) in a spreadsheet. Keep the ID, Speaker and Pose columns intact when changing a line. The numbered rows follow the manuscript. Rows beginning with `show.` belong to a reader and a subject. The `answer.` rows are player choices. Keep the amount marker `{n}` in the answer about Dee’s job. The [earlier script](data/chapter.csv) supplies comments on discoveries, standoffs and short actions inherited from the original game.

The original pixel art supplies the city, cast, photographic subjects and UI. The new apartment, magazine spreads and letters use those same sprites, type and drawing tools. The boards in [the art catalogue](art/whole-city/art.json) remain visual references and support the archived v0.7 game.

## Build and check

Python 3 builds a self-contained HTML file, a web ZIP and the Friday sample. Node 20 or newer runs the playthrough. The Chrome test uses Playwright and a local Chrome installation. The Firefox test starts a temporary profile on loopback and accepts a FIREFOX executable path.

```sh
python3 build.py
node tests/offline.cjs
node tests/browser.cjs
node tests/firefox.cjs
python3 build.py --classic
python3 tests/art-check.py
```

The art check compares the packed image data in the full game and sample with v0.6. It excludes one unused storyboard panel. The classic build and `python3 press_build.py` write separate v0.6 and v0.7 files. Use `node tests/offline.cjs --classic` and `node tests/whole-city.cjs` to check those builds.

| Files | Contents |
| --- | --- |
| [scripts/round.js](scripts/round.js), [story.js](scripts/story.js) and [world.js](scripts/world.js) | Deliveries, Mags’s flat, exploration, travel and interaction |
| [photo.js](scripts/photo.js) and [readers.js](scripts/readers.js) | Camera, negatives and print conversations |
| [ashcombe.js](scripts/ashcombe.js) and [march.js](scripts/march.js) | The clock, the arrest and the return trip |
| [nest.js](scripts/nest.js) and [union.js](scripts/union.js) | Developing, laying out pages, sales and the ending |
| [inserts.js](scripts/inserts.js) and [interface.js](scripts/interface.js) | Paper props, screens, album and exports |
| [classic/](classic/) and [press/](press/) | Earlier versions for existing saves |
