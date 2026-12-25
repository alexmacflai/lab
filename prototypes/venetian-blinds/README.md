---
title: Venetian blinds
description: An empty wall lit through venetian blinds, following the time and weather where the visitor is.
date: 2026-12-11
status: published
tags: Realism, Light, Weather
---

# Venetian blinds

An empty plaster wall, lit through a window with venetian blinds just out of view. The light follows the visitor's own day: where the sun is, how warm its light is and what the sky is doing. It is the hero of a product page for a made-up blinds maker, made to test whether a background like this adds anything to a real product. Only the wall moves: the name, menu, headline and controls stay still.

The sun's position comes from the date, time and an approximate location. Its colour runs from about 2,000 K at the horizon to 5,600 K high in the sky, and it weakens through more air near the horizon. A clear sky casts sharp stripes that soften the further they fall from the window. Passing clouds dim the sun for a few seconds at a time. Overcast skies, fog, rain and snow leave only a faint glow where the window is.

At night the moon shines through the blinds as a faint, cool light, from where it really is that night and as strong as its phase allows. The line under the menu then names the moon's phase and where to look for it, or says it hasn't risen, has set or is behind the clouds. Street lights across the road come on a little after sunset. Their output never changes: they only seem to grow as the sky darkens. In a thunderstorm the sun is hidden and lightning is the only hard light, every 2 to 5 seconds. Four flashes in ten reach the ground: low in the sky, each from its own direction, a faint leader, then one to three blinding strokes 30 to 100 ms apart, sometimes held by a glow. A bolt is a tall line of light, so its slat stripes are soft while the window bar stays sharp. The other flashes stay in the cloud and only light the sky. Real ground flashes average three to five strokes; three keeps within three flashes a second.

The room is imagined, not modelled on the visitor's home. Its window faces the equator, so the sun crosses it during the day. The sun's direction is bent gently into the room, and its height is eased: winter suns stay low and summer suns climb, but never above 36°, so the light stays on the wall. The slats hold the angle they are set to, so a light that doesn't move, like the street light, casts the same stripes all night. Only the moving sun and moon change how much the slats block.

## How to use

- Open the page. It reads the time and time zone from the browser, then asks two services with no permission prompt: [GeoJS](https://www.geojs.io/) for a city-level location from the visitor's IP address, and [Open-Meteo](https://open-meteo.com/) for the current weather there.
- If the location lookup fails, the time zone gives a rough location instead. If the weather lookup fails, the sky is clear.
- Two controls hang from the logo, as on real blinds. Drag the cord with the tassel down to raise the blinds and up to lower them. Drag the wand sideways to twist the slats. Moving the pointer past them sets them swaying. With the keyboard, tab to either one and use the arrow keys.
- The pill above the headline reads **Live** when the wall shows your real time and weather, and **Preview** when it doesn't. Select it to open a panel just below it, where you can choose a time, date, weather or place, to **Play a day** (24 hours in 40 seconds) or to go **Back to live**.
- The first screen also shows the top of the shop: a grid of 12 blinds, each drawn in CSS from its colour and slat width. It shows three columns and three rows, dropping to two columns and then one on smaller screens, so 9, 6 or 3 blinds. Scrolling up to the grid fades the hero and the wall out to white, draws the cords up into the logo and fades the shop heading in. The menu stays at the top throughout. Scrolling back reverses it, and the cords swing a little as they drop. The wall stops drawing once it has faded out.
- On small screens the menu links fold into a button on the right of the bar.
- Press `D`, or select **Dev** in the corner, for the developer panel. It switches between three name and headline options, and between the cord and wand, two cords, or no controls. It also has every setting, **Hide page content**, and live values: place and where it came from, local time, sky, sun height and bearing, sunlight colour, how much direct sun gets through, the moon's phase and height, and whether the street lights are on.

With reduced motion requested, clouds don't drift, the blinds move at once and there is no lightning, whose flashes fill the screen. Without WebGL, a short message replaces the wall.

The room's dimensions, the slats, the street light and how soft the shadows are live in `ROOM` at the top of `light.js`. Each kind of sky is in `CONDITIONS` in `weather.js`, the name and headline options are in `brand.js`, and the products are in `BLINDS` in `shop.js`.
