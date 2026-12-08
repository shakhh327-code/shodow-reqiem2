# SHADOW REQUIEM: ECHOES OF ASTRA
### An original anime-inspired action RPG prototype
**Written by SEPEHR KHORAMI — known as KOI**

## What's in this build
- Third-person 3D scene with atmospheric lighting, fog, ruins, trees, a star field and a broken spire.
- Mobile touch joystick and combat buttons; keyboard controls for desktop testing.
- Sword attacks, an area astral ability, dash, enemy encounters, XP and level progression.
- Story scenes with Persian dialogue and English subtitles.
- Quest progression, save/continue using browser local storage.
- Installable PWA shell for Android browsers.

## Run locally
A modern browser and an internet connection are required for the Three.js module and Google Fonts CDN.
Use a local static server (not `file://`), for example:
```bash
python -m http.server 8000
```
Open `http://localhost:8000`.

## Publish with GitHub Pages
1. Create a GitHub repository and upload the contents of this folder.
2. Open **Settings → Pages**.
3. Select the branch and root folder, then save.
4. Open the published HTTPS address on Android Chrome and use **Install app / Add to Home screen**.

## Controls
- Desktop: WASD / arrows to move, J attack, K astral ability, Space dash, E interact, Esc pause.
- Android: left virtual joystick; right-side buttons.

## Important scope & honest status
This is a playable vertical-slice prototype, not a finished commercial AAA game. The 3D characters and environment are procedural placeholder meshes, the world is a compact chapter area rather than a fully populated open world, and the story currently contains the opening chapter beats rather than a complete novel-length campaign. The game has not been tested on every Android device. The Three.js module is loaded from a CDN, so the first load needs internet access. The service worker caches the local app shell but does not bundle the Three.js library.

A review score of 80–90/100 cannot be promised by code delivery alone. Reaching that target requires original character/environment assets, animation, voice and sound design, more chapters and quests, boss AI, balancing, accessibility, device profiling, QA and player testing.

## Credits
**Story & creative direction: SEPEHR KHORAMI (KOI)**
Project title: SHADOW REQUIEM: ECHOES OF ASTRA
