# Yum Yum Cafeteria · Block L

Search the campus map for **YumYum canteen**, **Juiceee** or **TAR Mini Mart**. Select **Yum Yum Cafeteria** and choose **Walk from here**. From the Mini Mart, turn left under the blue campus display. Follow the aisle towards the illuminated YumYum sign. The food stalls are on the left. The juice counter is beside the end wall.

![View from the rear of the dining hall across the colored tables towards the entrance](qa/yum-yum/tables.webp)

| Entrance beside TAR Mini Mart | Looking down the main aisle |
| --- | --- |
| ![Blue campus display above the foyer](qa/yum-yum/entry.webp) | ![Colored tables and molded chairs under the ceiling fans](qa/yum-yum/hall.webp) |
| **Students ordering at Chicken Rice** | **Western and Noodles counters** |
| ![Queue at the service counter](qa/yum-yum/queue.webp) | ![Cook behind the Western stall display case](qa/yum-yum/worker.webp) |

![Juiceee kiosk, pastry cabinet and cafeteria lightbox at the far end of the hall](qa/yum-yum/kiosk.webp)

These images show the packaged QA game in Chromium at 1280 × 720, using the Lite setting and software WebGL.

## Photographs and model choices

[TAR UMT Student Affairs](https://tarc.edu.my/dsa/food-and-beverage/) groups four photographs under **Yum Yum Cafeteria (Block L, West Campus)**. Each informed part of the game.

| University photograph | Details used in the model |
| --- | --- |
| [Dining hall](https://www.tarc.edu.my/files/dsa/8527FA39-833F-4FC2-BF17-8F1A1C596C78.JPG) | Long rows of orange, yellow, green and turquoise tabletops, blue plastic chairs with cutouts, tiled columns, colored ceiling panels, recessed lights and fans |
| [Service counters](https://www.tarc.edu.my/files/dsa/BDDFAD82-26B2-4A5C-90B4-27B10535852E.JPG) | Tall dark lettering, a checkerboard floor, glass food cases, stainless tray rails and red trays. The game uses the Chicken Rice, Mixed Rice, Western, Noodles and Masakan Malaysia signs from the service and dining views. |
| [Cafeteria sign](https://www.tarc.edu.my/files/dsa/D49A504A-7ED6-4FB3-B00B-4A0BDABAB85C.JPG) | A green, orange and plum tile pattern behind outlined white lettering and a bowl with cutlery |
| [Juiceee](https://www.tarc.edu.my/files/dsa/28C40946-9CBB-4417-B384-1C11A9B657B9.jpeg) | A suspended green sign, pink citrus motif, pastry cabinet, stacked yellow trays and a large takeaway cup |

The hall, counter and sign photos date to 2016. The kiosk photo is undated. The game retains the [existing Block L footprint and walking routes](YUM-YUM-SERVICE-LIFE-2026-12-26.md). Juiceee occupies the previous Bento stall by the north wall. Its position, the distances between counters, menu prices and student routines are interpretations for the game. The photos do not establish the current layout. All sign artwork is drawn locally, and the game needs no photo downloads.

## Checks

The 40 tables and 166 chairs share the same locations in both quality settings. The 24 fans stop in reduced-motion mode. Press **T** during a walk to see the unpowered signs and empty counters in 2126.

| Block L geometry | Full | Lite |
| --- | ---: | ---: |
| Triangles | 121,017 | 88,151 |
| Draw calls before distance culling | 65 | 65 |

Run the following from the project root with Playwright and Chromium available. The browser check loads only the packaged HTML. It captures the hall, stalls, kiosk and entrance, walks up to a customer, backs away and checks that the staff and queue disappear in 2126.

```sh
node --test test/yum*.test.mjs test/block-l-*.test.mjs test/mini-mart.test.mjs
TAR_QA=1 npm run build
npm run pack
CHROMIUM_PATH=/usr/bin/chromium node scripts/yum-service-proof.cjs \
  release/TAR-UMT-The-Campus-After.html release/yum-proof
```

Use the [production packaging instructions](../README.md#build-and-test) before updating the offline game.
