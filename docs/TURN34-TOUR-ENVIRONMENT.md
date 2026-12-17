# V22: the weather and scene panel
The visual reference shows a compact top-right status pill, with most controls
hidden until opened. Keep this convention and the existing TAR UMT physical map.

- Layer weather (clear, cloudy, after rain, monsoon rain, mist), time (day, dusk,
  night), 2026 / 2126, and 0.75× / 1× / 1.25× independently. Settings modify
  the live sky, lighting, air, water sheen and rain, not the route or player pose.
- Keep the tropical variants rather than importing the reference's snow,
  seasons, buildings, textures or prerecorded video. White-model view is not
  included. The reference image remains an inspiration only.
- Gate 1 canopy has local warm light at dusk/night. Reduced-motion mode removes
  rain streaks and uses immediate environment changes. Existing original-sky
  behavior stays neutral outside the guided mode, including optional cumulus.
- For a different location, open Map and choose a stop explicitly. Closing the
  map with Resume keeps the exact travel time and location on the guided route.
- Under the panel, 「恢复默认」 affects settings only; it never rewinds the flight.
