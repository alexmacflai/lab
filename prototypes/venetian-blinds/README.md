---
title: Venetian blinds
description: An empty wall lit through venetian blinds, following the time and weather where the visitor is.
date: 2026-12-11
listed: false
tags: Realism, Light, Weather
---

# Venetian blinds

An empty plaster wall, lit through a window with venetian blinds just out of view. The light follows the visitor's own day: where the sun is, how warm its light is and what the sky is doing. It is the background for a hero whose brand, copy and purpose are still open, so the title and menu are placeholders.

The sun's position comes from the date, time and an approximate location. Its colour runs from about 2,000 K at the horizon to 5,600 K high in the sky, and it weakens through more air near the horizon. A clear sky casts sharp stripes that soften the further they fall from the window. Passing clouds dim the sun for a few seconds at a time. Overcast skies, fog, rain and snow leave only a faint glow where the window is. After dusk, a street light outside throws its own stripes, and in a thunderstorm lightning flashes through the blinds.

The room is imagined, not modelled on the visitor's home. Its window faces the equator, so the sun crosses it during the day. The sun's direction is bent gently into the room, and its height is capped at 40°, so the light stays on the wall. The blinds tilt through the day so their shadows always cover about half of each gap.

## How to use

- Open the page. It reads the time and time zone from the browser, then asks two services with no permission prompt: [GeoJS](https://www.geojs.io/) for a city-level location from the visitor's IP address, and [Open-Meteo](https://open-meteo.com/) for the current weather there.
- If the location lookup fails, the time zone gives a rough location instead. If the weather lookup fails, the sky is clear.
- Press `D`, or select **Preview** in the corner, to try another time, date, sky or place. **Play a day** runs 24 hours in 40 seconds. **Back to now** returns to the live time, place and weather. **Hide page content** shows the wall alone.
- The preview panel also shows the live values: place and where it came from, local time, sky, sun height and bearing, sunlight colour and how much direct sun gets through.

With reduced motion requested, clouds don't drift and there is no lightning. Without WebGL, a short message replaces the wall.

The room's dimensions, the slats, the street light and how soft the shadows are live in `ROOM` at the top of `light.js`. Each kind of sky is in `CONDITIONS` in `weather.js`.
