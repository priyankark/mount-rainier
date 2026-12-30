# Mount Rainier Hiking Simulator

A first- or third-person hike around the [Skyline Trail at Paradise](https://www.nps.gov/mora/planyourvisit/skyline-trail.htm). Travel through wildflower meadows, climb the rocky switchbacks to Panorama Point, traverse High Skyline and return past Myrtle Falls. This is a day hike below the summit. A run takes a few minutes.

[![A hiker at the Skyline trailhead facing Mount Rainier](docs/trailhead.jpg)](https://rainier-hike.vercel.app/)

[Play on Vercel](https://rainier-hike.vercel.app/) or open the built HTML in a WebGL 2 browser for offline play. Compete for the highest score by finishing promptly, using your supplies well and taking well-timed photos. The top ten is online only.

Each successful photo reveals a short field note about its subject. The photo journal pairs the image with its note, estimated trail elevation for new captures and a National Park Service source. The notes also work offline.

The Photos button opens your current hike and a collection of best shots across replays. The browser keeps a compact copy per subject in local storage on this device. Choose a photo to save a JPEG. Download full-size shots from This Hike before you restart. The leaderboard receives no images.

## On the trail

- Press V to switch between following your hiker and seeing through their eyes. Drag in first person to look around. F faces the trail again.
- Press M to open an aerial map, current position and elevation profile. The map reflects your decisions at Glacier Vista and Golden Gate. Your device location is never requested.
- Press Y or tap the prompt to step aside and let a hiker pass. Each of the three encounters awards 30 points once.
- Watch clouds drift over Rainier. For a mountain photo, wait for the clear-summit cue and center the camera for 60 extra points. Each subject contributes just its highest score to the run.
- Hold W to walk, S to backtrack and Shift to run. Use A or D to steer around mud, slush, wet stones and scree and to choose a route. The arrow keys work too.
- Space or the Hike button toggles auto-hike. It stops near new photo subjects. Hit Space again to resume. Tap a hazard warning to dodge it on touchscreens.
- Press 1 for trail mix at 12–40 energy to get +46 energy and 100 points. Press 2 for water. Low hydration makes each step harder. With no food, rest from the pause menu.
- P takes a bathroom break. WCs are free. Elsewhere, you can stop once the bladder gauge reaches 10%. A break costs up to 75 points and an emergency costs up to 180. Extra taps before the gauge refills cost no time or points.
- At a camera cue use C. Drag or use the arrows to line up the yellow ring with the crosshair, or press F to center. Use + and − for the lens, and Space to shoot. Catch a marmot standing for bonus points. Retaking a photo can improve your score.
- Esc pauses or backs out. Use Photos or G for the journal. The trophy opens the leaderboard. After finishing, enter a public display name to post your score or skip it and hike again.
- Each hike has two rare animals. Look for a pika or mountain goat early, followed by an elk, Cascade red fox or mountain lion. New subjects have priority. A rare photo earns 250 extra points. Center the subject, match the zoom and wait for the pose to earn 100 more.

## Landscape and sources

- [Mount Rainier National Park trail geometry](https://services1.arcgis.com/fBc8EJBxQRMcHlei/arcgis/rest/services/MORA_Trans_Transportation_V/FeatureServer/3) supplies the Skyline, Glacier Vista, High Skyline and Golden Gate lines. The resampled tracks in `src/track.js` store east, south, elevation and accumulated distance in meters. The approximate mapped lengths are 5.64 miles via High Skyline or 4.62 via Golden Gate, plus 0.08 with Glacier Vista. They differ slightly from rounded park guide distances.
- [USGS 3DEP](https://www.usgs.gov/3d-elevation-program/about-3dep-products-services) supplies the [one-third arc-second elevation tile](https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/13/TIFF/current/n47w122/USGS_13_n47w122.tif). A 513 × 641 grid concentrated around the trail and summit covers a 34 km square. `assets/relief.bin` stores heights in decimeters, unsigned 16-bit little endian. Camera height follows the smoothed terrain with a viewing offset.
- [USGS National Map imagery](https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer) covers the mountain and the north-up route map. The local origin is 46.824° N, 121.735° W. Web Mercator coordinates use a fixed local scale at that latitude. The game bundles these datasets and needs no map service during play.
- Poly Haven CC0 textures include [Rocky Trail](https://polyhaven.com/a/rocky_trail), [Rocky Terrain 02](https://polyhaven.com/a/rocky_terrain_02) and [Grass Path 2](https://polyhaven.com/a/grass_path_2).
- The foreground trail, rock ledges choice, lighting, weather, people, waterfall, structures, wildlife encounters and timing are designed for play. The distant camera uses scenic directions, with smooth turns between landmarks. The simulation is unsuitable for navigation or checking current conditions.

## Leaderboard

Vercel serves the single-file game and a Node endpoint at `/api/scores`. The API checks the signed start time, event limits, photo subjects, duplicate entries and score arithmetic. This casual game trusts client-reported actions within those limits. It doesn't authenticate players or verify gameplay frame by frame.

For a new instance, apply `db/scoreboard.sql` once to an empty Supabase project. Assign a unique password to the restricted rainier_board role. Configure `BOARD_DB` as its PostgreSQL transaction pooler URI and `RUN_SIGNING_KEY` as a separate long random secret in Vercel's server environment. The API verifies the pooler's TLS certificate using the [Supabase root CA](https://supabase.com/docs/guides/platform/ssl-enforcement). Never put credentials in browser code. Each posted result stores a random run ID, chosen display name, points and time. Ties share a rank. Names are not reserved.

## Build and test

Use Node 24 and npm. Run `npm ci` followed by `npm run dev` for the local Vite build. `npm test` runs the game logic checks. `npm run build` writes the standalone game to `dist/index.html`. `node tests/check.mjs` uses a local Chrome installation and the running dev server for camera and scene checks.

Run `node tests/fieldNotes.mjs` to check the 14 photo subjects, journal persistence and mobile layouts. Run `node tests/footsteps.mjs` to check walking, running and stopping with the new audio. Run `node tests/scenic.mjs` with the dev server up for map, camera, cloud timing, courtesy and trail checks. Run `node tests/rare.mjs` with the dev server up to check the wildlife, scoring and gallery. Run `node tests/offline.mjs` after building to exercise offline play and JPEG download. `node tests/public.mjs` checks the public UI on three screen sizes.

Three.js renders the modeled hiker, wildlife, plants, terrain, creek and trail furniture. The gear illustration was generated with OpenAI ImageGen. The instrumental and meadow ambience were created with OpenAI Sound and encoded as MP3s with short fades. Ten isolated boot steps generated with OpenAI Sound are edited into a mono WAV. Web Audio varies the steps with gait, footwear and trail surface. The HTML build includes notices for Three.js, Lucide, Anton and Manrope.

## Site traffic

The public Vercel site uses Vercel Web Analytics for page views. A visit can contribute to device, browser, country and referring site totals. The game reports its home URL without query strings or fragments. It skips analytics on local copies and previews, for Do Not Track or Global Privacy Control, and when an external referrer would disclose a path or query. The analytics integration sends no names, photos, inputs, saves or gameplay events. Blocking it does not affect play.

Vercel builds supply the public analytics routes via `VITE_VERCEL_OBSERVABILITY_CLIENT_CONFIG`. A local build with no routing configuration leaves analytics inactive.

## Player feedback

Choose **Feedback** on the title or ending screen to send a private note to the creator. Select General, Bug or Idea, then write up to 1,200 characters. The form needs a connection to send. It keeps unsent text in memory until you reload or close the game. It sends the game, category, message and a random submission ID for retries. No display name or email is required.

The browser uses the shared feedback endpoint in `src/feedback.js`. When hosting your own version, replace that endpoint with your own before publishing.
