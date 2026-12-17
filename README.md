# Sprouts and Lands: Official Promotional Website

The promotional website for **Sprouts and Lands**, a cozy, whimsical pixel-art adventure by Mosslight Studio. The game is fictional and was made up for a website challenge.

**Live site:** https://24f2008293.github.io/merry_quest/

## Game information

| | |
|---|---|
| Release date | 24 February 2027 |
| Release time | 3:30 PM IST |
| Platforms | Steam and Epic Games Store |
| Price | Free |
| Genre | Cozy Pixel-Art Adventure |
| Mode | Single Player |

## What's on the site

- **Hero:** The official logo, a tagline and calls to action, with a slideshow of the promo artwork. All five companions walk back and forth across the bottom of the screen. Tap one to make it hop and speak.
- **About:** The game's world, premise and core loop (plant, water, grow, explore).
- **Character showcase:** Pick any of the five companions (Lily, Bob, Bat, Honey and Twinkle). For each one you can:
  - switch between front, side and walk poses
  - play a walking animation
  - tap them to make them jump and speak
  - move the mouse across the scene and watch them turn to face it
- **Game features:** Cards for all four key features. The Grow & Nurture card has a small garden you can plant, water and harvest.
- **Environments:** A large preview of all four regions. It advances on its own and you can also use the thumbnails, arrows or a swipe.
- **Gameplay gallery:** A 3D carousel with a full-screen lightbox. You can move through it with the keyboard (← → Esc) or by swiping.
- **Seed Catcher mini-game:** A canvas game you play as your chosen companion. Catch seeds, sun seeds and rainbow seeds, dodge logs, build combos, and try to beat your best score, which is saved in localStorage. It works with mouse, touch or the keyboard, and pauses itself when you scroll away.
- **Release info:** A live countdown to 24 Feb 2027, 3:30 PM IST, plus the date, time, platforms and price.
- **Pre-booking system:** Runs entirely in the browser, with no backend.
  - It checks the full name, email format, platform choice (Steam or Epic Games Store) and confirmation box.
  - Every successful pre-booking gets a unique booking ID, such as `SNL-7KQ2MX`.
  - Bookings are saved in `localStorage` under the key `sproutsAndLands.bookings.v1`, so they are still there after the browser is closed and reopened.
  - After booking, a confirmation screen shows the ID and lets you copy it.
  - The **Find my booking** tab looks up a booking by its ID.
- **Footer:** Branding, navigation, game info, social link placeholders and copyright.

**Extra animation and interaction:**
- Falling leaves, drifting clouds, mouse parallax and a rotating tagline in the hero
- A vine-shaped scroll progress bar
- A pixel-sparkle trail behind the cursor, and sparkle bursts when you click
- 3D tilt cards with glare, ripple and magnetic buttons, and titles that wave on hover
- Fireflies at night, a flipping countdown, and confetti when you finish a booking
- On desktop, a walking buddy follows your cursor and becomes whichever companion you picked. It can be turned off.

The layout adapts to large desktops, laptops, tablets and phones down to 360 px. It has a mobile menu, swipeable carousels, touch controls and reduced-motion support.

## Tech stack

- HTML5, CSS3 and vanilla JavaScript (ES2020). No frameworks and no build step.
- The fonts come from the asset pack: **Minecraft** for titles and **DM Serif Text** for body text.
- The images were converted to WebP and resized to load faster.
- Hosted on GitHub Pages.

## Run locally

```bash
git clone https://github.com/24f2008293/merry_quest.git
cd merry_quest
python3 -m http.server 8000
```

Then open http://localhost:8000. You can also open `index.html` directly in a browser.

## Project structure

```
index.html      page markup (all sections)
style.css       styles, animations, responsive rules
script.js       interactions, gallery, countdown, pre-booking logic
fx.js           ambient effects, particles, tilt, walking buddy
game.js         Seed Catcher mini-game
assets/
  img/          logo, promo art, environments, gameplay (WebP)
  chars/        character poses: <name>-front|side|walk.webp
  icons/        icons cropped from the UI reference sheet
  fonts/        Minecraft, DM Serif Text
```

## Note

The pre-booking system is a simulation. Bookings are stored only in the browser that made them, so you can look one up only in the same browser and on the same device. No emails are sent and no payment is taken.
