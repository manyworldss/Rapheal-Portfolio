# Rapheal Suber: Portfolio

My portfolio site. I'm a UX engineer and product designer with a background in human factors. The home page looks like a handheld game console, and each case study is a cartridge you push into it.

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

- `ui_kits/portfolio/work.jsx`: every project, in cartridge order. The home page, the cartridge dock, and the case study pages all read from it, so a fact only has to change in one place.
- `ui_kits/portfolio/site.jsx`: the menu and its pixel drawings, the footer links, and the email address. Every page reads from it. The drawings are plain text, one letter per pixel, so you can redraw them right there.
- `ui_kits/portfolio/sections.jsx`: the menu, the home screen, the cartridge dock, and the game.
- `ui_kits/portfolio/currently.jsx`: the daily pick and the shelf of films, series, books, and records.
- `ui_kits/portfolio/app.jsx`: About, Currently, and Contact.
- `scripts/build-project-pages.js`: the case study template.
- `js/top-bar.js`: the pause screen, which is the menu on a phone, and the dark mode switch. Opening it pauses the game, the films, and the moving pictures. Every page uses it.
- `css/project-console.css` and `js/project-console.js`: case study styles, the film player, the moving pictures, and the larger view for screenshots.
- `tokens/`: colors, type, and console styles. The console's own colors are the first lines of `tokens/console.css`. Dark comes first, because that's how the site opens. Light is for anyone who picks it, and it's remembered.
- `scripts/build-standalone.js`: page title, description, and social tags.

`package.json` lives in `scripts/` on purpose. The root has to stay a plain static folder for Railway.

`assets/Rapheal-Suber-Resume.pdf` is the resume linked from home, About, and Contact. Replace the file to update it.

## Adding a project

Add a record to `work.jsx`, a 1400 × 636 cartridge image in `assets/work/cards/`, and a 1200 × 630 social image in `assets/og/` named after the project's `id`. Then build.

Show whole screens in both images. The site never crops them.

A screenshot can carry numbered `notes`. Each one says where its number sits and which part of the picture it's about, in percent, once for the full picture and once for the phone version. The Birk record in `work.jsx` is the example.

A screenshot can also have a `night` version for dark mode, and a `live` page that shows the same screen and plays it in place. The live page sits on top of the screenshot. The screenshot is what people see until the page loads, when motion is off, and in the larger view, so the two have to start on the same screen. If the live page changes, take the screenshots again.

## Images

- Birk Metrics: captured from `demo/birk/`, a redesigned version of the tool with the same steps and a made up log. Every customer, supplier, and row is fictional. Never add real company data. The four pictures on its page are the prototype itself, and `demo/birk/picture.js` says what each one plays. The screenshots and the film each come in day and night. `demo/birk/CREDITS.md` lists the fonts and icons it uses.
- Prox: captured from `demo/prox/`, a newer looking version of my onboarding prototype with the same flow and made up data. The older one is `demo/prox-onboarding-demo.html`. `demo/prox/CREDITS.md` lists the pictures, icons, and font it uses.
- Runa: the pictures and films from the README in Runa's own repository, with a made up week. The "Before" screen is from an earlier build.
- Reach: the live prototype, with synthetic patients.
- Celio: real screens from the app, with fictional text. I set the status bars to 9:41 and finished the bottom edge where a screenshot stopped mid box.
- Meg’s Creations: the site itself, with sample pots, prices, and a sample request. I added the 9:41 status bar and the camera cutout. Swap these for her real pieces when they’re in. Don't show the back of her business card.

## Interaction

The cartridge dock works with touch, a mouse, and the arrow keys. Press a loaded cartridge again to open its case study. Screenshots open larger in a dialog that closes with Escape. The Birk pictures play one at a time while they're on screen, and each one has a Pause button. The theme choice is remembered. Motion is off when the system asks for reduced motion.
