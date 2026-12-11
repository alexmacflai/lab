---
title: Venetian blinds
description: An empty wall lit through venetian blinds, following the time and weather where the visitor is.
date: 2026-12-11
listed: false
tags: Realism, Light, Weather
---

# Venetian blinds

An empty plaster wall, lit through a window with venetian blinds just out of view. The light follows the visitor's own day: where the sun is, how warm its light is and what the sky is doing. It is the background for a hero whose brand, copy and purpose are still open, so the title and menu are placeholders.

The sun's position comes from the date, time and an approximate location. Its colour runs from about 2,000 K at the horizon to 5,600 K high in the sky, and it weakens through more air near the horizon. A clear sky casts sharp stripes that soften the further they fall from the window. Passing clouds dim the sun for a few seconds at a time. Overcast skies, fog, rain and snow leave only a faint glow where the window is.

At night the moon shines through the blinds as a faint, cool light, from where it really is that night and as strong as its phase allows. The line under the menu then names the moon's phase and where to look for it, or says it hasn't risen, has set or is behind the clouds. Street lights across the road come on a little after sunset. Their output never changes: they only seem to grow as the sky darkens. In a thunderstorm, lightning strikes every few seconds, each one from its own direction, as a flicker, then two or three blinding strokes through the blinds. Some flashes stay in the clouds and only light the sky.

The room is imagined, not modelled on the visitor's home. Its window faces the equator, so the sun crosses it during the day. The sun's direction is bent gently into the room, and its height is eased: winter suns stay low and summer suns climb, but never above 36°, so the light stays on the wall. The slats hold the angle they are set to, so a light that doesn't move, like the street light, casts the same stripes all night. Only the moving sun and moon change how much the slats block.

## How to use

- Open the page. It reads the time and time zone from the browser, then asks two services with no permission prompt: [GeoJS](https://www.geojs.io/) for a city-level location from the visitor's IP address, and [Open-Meteo](https://open-meteo.com/) for the current weather there.
- If the location lookup fails, the time zone gives a rough location instead. If the weather lookup fails, the sky is clear.
- Press `D`, or select **Preview** in the corner, to try another time, date, sky or place. **Play a day** runs 24 hours in 40 seconds. **Back to now** returns to the live time, place and weather. **Hide page content** shows the wall alone.
- **Slats** tilts the slats from 80° down to 80° up (shut either way), starting at 8° down, and **Blinds** raises them, folding the slats at the top. Both move smoothly to the new setting.
- The preview panel also shows the live values: place and where it came from, local time, sky, sun height and bearing, sunlight colour, how much direct sun gets through, the moon's phase and height, and whether the street lights are on.

With reduced motion requested, clouds don't drift, the blinds move at once and there is no lightning, whose flashes fill the screen. Without WebGL, a short message replaces the wall.

The room's dimensions, the slats, the street light and how soft the shadows are live in `ROOM` at the top of `light.js`. Each kind of sky is in `CONDITIONS` in `weather.js`.
