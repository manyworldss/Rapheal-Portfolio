# Rapheal Suber: Portfolio

My portfolio site. I'm a UX engineer and product designer with a background in human factors. The home page looks like a handheld game console, and each case study is a cartridge you put in it. On a phone, the phone is the console.

Projects, in order: Birk Metrics, Prox, Runa, Reach, Celio, and Meg’s Creations.

## Preview

```sh
python3 -m http.server 4173
```

Open http://localhost:4173. The page runs from local files. Only the fonts come from Google.

## Edit and build

Install the one build tool the first time:

```sh
npm install --prefix scripts
```

Then, after any change:

```sh
node scripts/build-standalone.js
```

Don't edit the HTML files at the root by hand. The build writes `index.html`, the case study pages, and the small redirects that keep old links working. It stops with a list if a page points to a file that isn't there.

- `ui_kits/portfolio/work.jsx`: every project, in cartridge order. The home page, the shelf of cartridges, and the case study pages all read from it, so a fact only has to change in one place.
- `ui_kits/portfolio/site.jsx`: the menu and its pixel drawings, the footer links, and the email address. Every page reads from it. The drawings are plain text, one letter per pixel, so you can redraw them right there.
- `ui_kits/portfolio/sections.jsx`: the menu, the home screen, the cartridges, and the game.
- `ui_kits/portfolio/phone.jsx`: the same pages on a phone, with a screen on top and buttons that work under it.
- `ui_kits/portfolio/currently.jsx`: the daily pick and the shelf of films, series, books, and records.
- `ui_kits/portfolio/covers.jsx`: draws the covers on the shelf in pixels, and plays the previews.
- `ui_kits/portfolio/app.jsx`: About, Currently, and Contact.
- `scripts/build-project-pages.js`: the case study template.
- `js/top-bar.js`: the pause screen, which is the menu on a phone, and the dark mode switch. Opening it pauses the game, the films, and the moving pictures. Every page uses it.
- `js/light.js`: the green light. It lights up the pixels on a screen and moves the console from page to page.
- `js/reader.js`: a case study on a phone, one chapter at a time.
- `css/project-console.css` and `js/project-console.js`: case study styles, the film player, the moving pictures, and the larger view for screenshots.
- `tokens/`: colors, type, and console styles. The console's own colors are the first lines of `tokens/console.css`. Green is the light of the console, and orange means press this. Dark comes first, because that's how the site opens. Light is for anyone who picks it, and it's remembered. `tokens/phone.css` is how the site looks on a phone.
- `scripts/build-cursors.js`: the cursors. The drawings are plain text too, one letter per pixel. The build turns them into `tokens/cursor.css`.
- `scripts/build-standalone.js`: page title, description, and social tags.
- `favicon.svg` and `assets/home-screen.png`: the icon in a tab, and the one you get when you add the site to a phone's Home Screen.

`package.json` lives in `scripts/` on purpose. The root has to stay a plain static folder for Railway.

`assets/Rapheal-Suber-Resume.pdf` is the resume linked from home, About, and Contact. Replace the file to update it.

## Adding a project

Add a record to `work.jsx`, a 1400 × 636 cartridge image in `assets/work/cards/`, and a 1200 × 630 social image in `assets/og/` named after the project's `id`. Then build.

Show whole screens in both images. The site never crops them.

A screenshot can carry numbered `notes`. Each one says where its number sits and which part of the picture it's about, in percent, once for the full picture and once for the phone version. The Birk record in `work.jsx` is the example.

A screenshot can also have a `night` version for dark mode, and a `live` page that shows the same screen and plays it in place. The live page sits on top of the screenshot. The screenshot is what people see until the page loads, when motion is off, and in the larger view, so the two have to start on the same screen. If the live page changes, take the screenshots again.

A chapter can have `looks`: the same screen in a few themes, side by side. Their films play together under one Pause button, so make them the same length. The Runa record is the example.

When a design changes, use `changes`: the old screen next to the new one, and why it changed. The old one is always marked “Old design” and faded, so nobody takes it for the current one. If a screen didn't ship, say so with a `tag`, like the Prox record does. After every update to an app, go through its pictures here and look for any that are out of date.

## Adding to the shelf

Add the title to `SHELF` in `currently.jsx`. To make it a daily pick too, add it to `FEATURED` with a note.

Its picture goes in `assets/shelf/`, named after the title: `The Thing` is `the-thing.webp`. It's gray, 200 × 300, or 240 × 240 for a record. The site turns it into pixels. Without one it gets a drawing made of letters, and the build tells you which titles are missing theirs.

To let people play it, add a line to `CLIP_OF`. For a film or a show, that's the ID of the trailer on YouTube and the name of the channel. Only use the channel of whoever put it out. For a record, it's the album's number from its Apple Music link. Nothing loads from YouTube or Apple until someone presses play.

## Images

- Birk Metrics: captured from `demo/birk/`, a redesigned version of the tool with the same steps and a made up log. Every customer, supplier, and row is fictional. Never add real company data. The four pictures on its page are the prototype itself, and `demo/birk/picture.js` says what each one plays. The screenshots and the film each come in day and night. `demo/birk/CREDITS.md` lists the fonts and icons it uses.
- Prox: captured from `demo/prox/`, a newer looking version of my onboarding prototype with the same flow and made up data. The older one is `demo/prox-onboarding-demo.html`. `demo/prox/CREDITS.md` lists the pictures, icons, and font it uses.
- Runa: real screens from the newest build, in light and dark, taken in the iPhone simulator with a made up week. The films are recordings from the same place, with the waits cut short and the end faded into the start. The two marked “Old design” (`old-arc.webp` and `old-card.webp`) are from older builds. I drew the camera cutout on the still pictures, and set the clock on `old-card.webp` to 7:30, the moment it shows.
- Reach: the live prototype, with synthetic patients.
- Celio: real screens from the app, in light and dark. Its own build takes them in the iPhone simulator. The films are screen recordings from the same place, cut shorter. The dark one of the questions is made of three screenshots. `demo/celio/` is a playable copy of the app for the web, with its own guide and story, and the “Hear the card” part of the case study plays inside it. AI made the voice and the translations, so the page has to keep saying that. `demo/celio/CREDITS.md` lists the fonts it uses.
- The shelf: small gray versions of the real posters and covers, from The Movie Database, Wikipedia, and Open Library. They belong to the people who made them, and each title links to where you can find it. The middle of My Beautiful Dark Twisted Fantasy is in larger pixels because the painting shows nudity.
- Meg’s Creations: the site itself, with sample pots, prices, and a sample request. I added the 9:41 status bar and the camera cutout. Swap these for her real pieces when they’re in. Don't show the back of her business card.

## Interaction

The console holds one cartridge. Press one on the shelf and the two trade places. You can also drag one in with a mouse, or use the arrow keys. Press the one that's in to open its case study. On a phone, the pad picks, A opens, and B goes back. You can also tap anything on the screen, or swipe to the next chapter of a case study. Screenshots open larger in a dialog that closes with Escape. The Birk pictures play one at a time while they're on screen, and each one has a Pause button. The theme choice is remembered. Motion is off when the system asks for reduced motion.
