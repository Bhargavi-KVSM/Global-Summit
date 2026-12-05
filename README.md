# NavAIgator — Telangana Global Summit

A mobile-friendly summit wayfinding showcase for Bharat Future City.

## Run locally

```bash
npm install
npm run dev
```

## Summit navigation

- All 10 destinations use **Gate Design** as the fixed starting point.
- Each destination has its own pre-defined route, traced from the blue path in the corresponding organiser-marked reference image.
- Select a destination in the Venue Map sidebar, then choose **Start navigation** to animate the route progressively over the supplied venue map.
- Optional voice guidance uses the browser's built-in Speech Synthesis API. Voice availability depends on the visitor's browser and device settings.
- Selecting another destination stops the current route so the wrong path is never left active.

## Route reference mapping

| Reference image | Destination |
|---|---|
| 1.jpeg | Expo Area 6 |
| 2.webp | Expo Area 2 |
| 3.webp | Expo Area 3 |
| 4.webp | Expo Area 4 |
| 5.webp | Expo Area 5 |
| 6.webp | Expo Area 1 |
| 7.jpeg | Inaugural Hall |
| 8.jpeg | Telangana Pavilion |
| 9.webp | General Dining – 1 |
| 10.jpeg | AVGC Food Court |

The route geometry is stored in `src/routeData.js`; the supplied venue floorplan is in `public/tgis-floorplan.svg`.
