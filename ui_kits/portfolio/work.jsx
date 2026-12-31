/* Canonical project records.
   Order here is the order on the shelf.
   `scripts/build-standalone.js` uses the short fields for the home screen and
   the shelf. `scripts/build-project-pages.js` turns `chapters` into the
   case study pages, so every page shares one template and one set of facts.

   Chapter fields. Everything after body is drawn in the order you list it:
     title      the heading
     body       paragraphs (strings) and lists (arrays of strings)
     decisions  [{ title, desc }]
     phones     [{ src, alt, label?, caption, night? }]  phone screens, side by
                side. A film has { video, poster, still? } instead of src. `still`
                is the frame shown when motion is off. `night` is the same thing
                for dark mode: { src }, or { video, poster, still }. `island: true`
                draws the camera cutout if the picture doesn't have one. When
                there's more than one version, `tag` says which one it is, with
                a light next to it. `off: true` turns that light off, for the
                one that isn't used.
     changes    [{ title, desc, old, now }]  an old design next to the one that
                replaced it, and why it changed. `old` and `now` are screens
                like the ones in phones. The old one is always marked and faded,
                so nobody takes it for the current one.
     voice      { title, app, languages, src, night, alt, note }  a phone that
                talks. It plays the recordings of a demo on this site and shows
                that demo on top of the picture (see the Celio record and
                demo/celio/embed.js).
     screensIntro  one line above the screenshots
     screens    [{ src, alt, caption, narrow?, small?, night?, live?, notes? }]
                wider screenshots. `small` is the phone version, and `night` is
                { src, small } for dark mode. `notes` are numbers on the picture
                with their words underneath. `live` is a page on this site that
                shows the same screen and plays it by itself, on top of the
                picture (see the Birk record and demo/birk/picture.js).
     results    { title, of, rows: [{ k, v, best? }], note }  how many each one
                got right, out of the same set

   The picture at the top is one of hero, heroVideo, heroPhones, or heroScene.
   heroPhones can be films too. heroPlate, { rings, logo, alt }, puts Celio's plate
   between them.
   A heroVideo needs heroParts: where each part starts, and its name. It can
   have a heroNight, { video, poster }, for dark mode. Keep both the same length.
   heroScene is one picture for light and one for dark, each with a `small`
   version for phones.

   Links at the top of a page:
     tryUrl     something to use, shown as the main button (label: tryLabel)
     siteUrl    a website about the project
     repoUrl    the code */
const WORK = [
  {
    id: 'birk',
    title: 'Birk Metrics',
    status: 'Contract / In use',
    disciplines: ['UX Engineering', 'Human Factors', 'Internal Tools'],
    thumb: '../../assets/work/cards/birk.webp',
    caseStudyUrl: 'birk.html',
    short: 'Audit prep for an aerospace team',
    blurb: 'A tool that gets the quality team at Birk Aerosystems ready for audits. It reads their own logs, so nobody has to rebuild the numbers by hand.',
    tryUrl: 'demo/birk/index.html',
    heroVideo: '../../assets/work/birk/demo.mp4',
    heroPoster: '../../assets/work/birk/demo-poster.webp',
    heroNight: { video: '../../assets/work/birk/demo-night.mp4', poster: '../../assets/work/birk/demo-poster-night.webp' },
    // Where each part of the film starts, in seconds
    heroParts: [[0, 'Read the logs'], [9.9, 'Sort the outliers'], [39.8, 'Check and close'], [53.9, 'See the year'], [60.6, 'Make the audit PDF']],
    heroCaption: 'One month in Birk Metrics, start to finish. It’s 70 seconds long and has no sound. I redesigned the screens for this page, but the steps are the same ones the team uses. All of the data is made up.',
    meta: [
      { k: 'Role', v: 'Software Engineer (Contract)' },
      { k: 'Company', v: 'Birk Aerosystems, aerospace interiors' },
      { k: 'Period', v: 'Oct 2026 – Dec 2026' },
      { k: 'Used by', v: 'Quality staff in California and Florida' },
      { k: 'My part', v: 'Interviews, surveys, design, build, and testing' },
      { k: 'Result', v: 'Audit prep cut from an estimated 90 to 120 team hours a week to a couple of hours' },
    ],
    chapters: [
      {
        title: 'Problem',
        body: [
          'Birk Aerosystems goes through about ten audits a year. Before each one, the quality team rebuilt their on time delivery and quality numbers by hand from more than 9,000 rows of shipping, receiving, and returns data. They did it in Excel files shared by about 30 people, and audit prep took an estimated 90 to 120 team hours a week.',
          'Supplier names were spelled several different ways, and quantities used different units. The team was often still working on it the day before an audit, and they weren’t always ready.',
        ],
      },
      {
        title: 'Constraints',
        body: [[
          'There were no developers on staff, so there could be nothing to install, no server, and no terminal commands.',
          'The shipping and returns logs had to stay read only.',
          'California and Florida each had their own logs and rules, and the two could never mix.',
        ]],
      },
      {
        title: 'Approach',
        body: [
          'I interviewed and surveyed the staff who’d use it to find out where the process broke down, and designed the tool around that. I worked with the CFO and the Lead Mechanical Engineer to decide what to build. I built it with Claude one feature at a time, and tested each one before moving on.',
          'Birk Metrics is a single file that opens in Edge. It reads the two logs, matches supplier names, sorts out quantities, and works out customer and supplier delivery and quality for each month. When the months are closed, the Audit PDF page turns them into a report for the auditors.',
        ],
      },
      {
        title: 'Three big decisions',
        decisions: [
          { title: 'A person makes the final call', desc: 'When the tool can’t sort a row, it says why, suggests a fix, and leaves it to the team. Every change can be undone until the month closes.' },
          { title: 'It checks before it saves', desc: 'One site’s data never ends up in the other’s files.' },
          { title: 'It had to work after I left', desc: 'A guided tour, a manager guide, and plain messages say what to do next, so the team doesn’t need me around.' },
        ],
        screensIntro: 'Each picture is the real prototype playing one step. You can try it yourself with the button at the top.',
        screens: [
          {
            src: '../../assets/work/birk/outliers.webp', small: '../../assets/work/birk/outliers-phone.webp',
            night: { src: '../../assets/work/birk/outliers-night.webp', small: '../../assets/work/birk/outliers-phone-night.webp' },
            live: 'demo/birk/index.html?picture=outliers',
            alt: 'The Outliers step in Birk Metrics. A bar shows how November’s 163 rows were counted, and a list holds the ones that need a person. The open one asks who ORION ANODIZE is, with three rows from the log, a suggested fix, and what that fix would change.',
            caption: 'Sorting the outliers. That’s any row the tool can’t count for sure, like a name it doesn’t know or a missing date.',
            notes: [
              { text: 'The exact rows from the log, with the problem marked. Nobody has to go looking for them in Excel.', at: [43.5, 53.4], lit: [44.7, 44.3, 96.3, 62.5], small: { at: [4.1, 27.6], lit: [6.7, 19, 93.3, 36.3] } },
              { text: 'A suggested fix, with the reasons for it in plain words.', at: [43.5, 65.8], lit: [44.8, 62.6, 69.9, 85.9], small: { at: [4.1, 39.5], lit: [6.9, 36.4, 93.1, 53.7] } },
              { text: 'What the fix would change, shown before anyone picks it.', at: [97.5, 69.9], lit: [68.7, 62.6, 96.3, 85.9], small: { at: [95.9, 59.4], lit: [6.9, 52.3, 93.1, 74.5] } },
              { text: 'The choices. Skipping one is always safe.', at: [43.5, 89.1], lit: [44.7, 86.2, 96.3, 92], small: { at: [4.1, 83.4], lit: [6.7, 74.8, 93.3, 92] } },
            ],
          },
          {
            src: '../../assets/work/birk/close.webp', small: '../../assets/work/birk/close-phone.webp',
            night: { src: '../../assets/work/birk/close-night.webp', small: '../../assets/work/birk/close-phone-night.webp' },
            live: 'demo/birk/index.html?picture=close',
            alt: 'The Check and close step, with four measures for November. Customer on time delivery is 91.4%, which is 3.6 under its target, and customer quality meets its target. Next to them are stamps for each closed month and a short list of what’s ready.',
            caption: 'Checking the numbers before closing the month. Every number says what’s behind it, so a bad one is easy to explain.',
            notes: [
              { text: 'This one missed its target. It says so with an arrow and words, so nobody has to rely on the color.', at: [19.4, 28.9], lit: [19.7, 23.1, 73.8, 34.7], small: { at: [3.8, 7.4], lit: [2.6, 0.9, 97.4, 13.8] } },
              { text: 'A warning that doesn’t block anything. The month can still close, and it keeps its real number.', at: [74.5, 49.2], lit: [75.5, 45.1, 96.5, 53.4], small: { at: [4.1, 80.1], lit: [7.2, 76.8, 92.8, 83.4] } },
              { text: 'The year so far. A month gets its stamp when it’s closed.', at: [97.5, 27.9], lit: [75.5, 24.7, 96.5, 36.8], small: { at: [95.9, 57.9], lit: [7.2, 54.4, 92.8, 67.7] } },
            ],
          },
          {
            src: '../../assets/work/birk/review.webp', small: '../../assets/work/birk/review-phone.webp',
            night: { src: '../../assets/work/birk/review-night.webp', small: '../../assets/work/birk/review-phone-night.webp' },
            live: 'demo/birk/index.html?picture=review',
            alt: 'A window listing the six decisions made for November. Each one says what was decided and how far the number moved, and has its own Undo button.',
            caption: 'Before the month closes, every decision gets one more look.',
            notes: [
              { text: 'What was decided, and the row it came from.', at: [17.5, 40.2], lit: [19.1, 38.3, 52.3, 44.3], small: { at: [4.1, 29.3], lit: [6.4, 27.7, 67.1, 34.7] } },
              { text: 'How far it moved the number. This one made November look worse, and it’s still the right number.', at: [51.2, 41.3], lit: [52.6, 38.3, 72, 44.4], small: { at: [4.1, 36.6], lit: [6.4, 34, 93.6, 39.3] } },
              { text: 'Every decision has its own Undo.', at: [82.5, 41.3], lit: [72.3, 38.4, 80.9, 44.2], small: { at: [95.9, 31.2], lit: [67.1, 28.4, 93.6, 34] } },
            ],
          },
          {
            src: '../../assets/work/birk/audit.webp', small: '../../assets/work/birk/audit-phone.webp',
            night: { src: '../../assets/work/birk/audit-night.webp', small: '../../assets/work/birk/audit-phone-night.webp' },
            live: 'demo/birk/index.html?picture=audit',
            alt: 'The Audit PDF page. The settings pick the months, who it’s about, and what goes in. The report next to them shows results against targets, a chart by month, and a table of customers.',
            caption: 'The Audit PDF. Pick the months and who it’s about, and the page on screen is the page the auditors get.',
            notes: [
              { text: 'It checks itself first. Until everything here passes, the page says DRAFT.', at: [41.8, 51.1], lit: [19.6, 47.7, 42.4, 68.4], small: { at: [95.9, 4.7], lit: [2.3, 0.8, 97.7, 21.7] } },
              { text: 'The stamp only shows up when every month in the report is closed.', at: [97.5, 13.8], lit: [88.3, 9.9, 94.4, 17.7], small: { at: [96.9, 44.1], lit: [79.2, 41.2, 91.8, 47.1] } },
              { text: 'Every percentage sits next to the count it came from.', at: [46.5, 32.2], lit: [49.7, 27.7, 94.4, 43.5], small: { at: [3.8, 56.6], lit: [8.2, 53.2, 91.8, 64.7] } },
            ],
          },
        ],
      },
      {
        title: 'Outcome',
        body: [
          'Birk Metrics replaced the shared Excel files, and staff run it themselves at both sites. It reads a full log in seconds, and audit prep is down to a couple of hours a week.',
          'I also ran small training sessions to introduce coworkers to Claude. We focused on giving it good context, using documents and photos, and checking the results.',
        ],
      },
      {
        title: 'What I learned',
        body: [
          'At one point Claude introduced a bug that swapped the California and Florida spreadsheets. I caught it in testing, worked through the fix, and tested it live in the app. Now I finish and test one thing before I start the next.',
        ],
      },
    ],
    stack: ['JavaScript', 'HTML and CSS'],
  },

  {
    id: 'prox',
    title: 'Prox',
    status: 'Contract / Shipped',
    disciplines: ['UX Engineering', 'Product Design', 'Onboarding'],
    thumb: '../../assets/work/cards/prox.webp',
    caseStudyUrl: 'prox.html',
    short: 'Onboarding for a grocery savings app',
    blurb: 'I redesigned sign up for an iPhone grocery savings app that needs three to five minutes to gather local prices before it can show you anything.',
    heroPhones: [
      { src: '../../assets/work/prox/stores.webp', alt: 'Prox store selection. Four picked stores sit in a group at the top, with more to choose from and a search field.' },
      { src: '../../assets/work/prox/honest-wait.webp', alt: 'Prox setup screen. Hi Jamie, building your Prox. A large 74 percent, with four stores checked one at a time.' },
      { src: '../../assets/work/prox/deals-ready.webp', alt: 'Prox deals ready screen. Jamie, your deals are ready, with three ready made baskets.' },
    ],
    heroCaption: 'Pick your stores, wait while Prox checks them, and land on your deals. These screens are from my prototype. I gave it a newer look for this page and kept the flow the same. All of the data is made up.',
    tryUrl: 'demo/prox/index.html',
    meta: [
      { k: 'Role', v: 'UX Engineer (Contract)' },
      { k: 'Company', v: 'Prox, a grocery savings app' },
      { k: 'Period', v: 'Apr 2026 – June 2026' },
      { k: 'Worked with', v: 'The founder and the development team' },
      { k: 'Research', v: 'User surveys' },
      { k: 'Result', v: '28 screens down to 12, and sign ups up 30 to 40%' },
    ],
    chapters: [
      {
        title: 'A long wait behind a spinner',
        body: [
          'When someone signs up for Prox, the app gathers live prices from the stores near them. That takes three to five minutes. The original flow put a spinner on the screen and left people there.',
          'If you’ve never used an app before, a spinner with no explanation looks broken. You have no reason to trust it yet. That onboarding had a 65% drop off.',
        ],
      },
      {
        title: 'I couldn’t make it shorter',
        body: [
          'The prices have to be real, and they have to be local, so there was no way around the wait. The app also runs on Capacitor, and I worked with the developers to keep the designs within what it handles well.',
          'So I had to find a way to keep people around for those five minutes.',
        ],
      },
      {
        title: 'Two ways to handle it',
        body: ['We surveyed users, and I designed two versions of the wait. We built both so the team could compare them.'],
        phones: [
          { src: '../../assets/work/prox/honest-wait.webp', alt: 'Prox setup screen. Hi Jamie, building your Prox. 74 percent, two of four stores finished, and a button to get a notification when your deals are ready.', tag: 'Shipped', label: 'Tell the truth', caption: 'Shows which stores are being checked and how far along it is. Then it tells you that you can leave, and sends one notification when your deals are ready.' },
          { src: '../../assets/work/prox/waitlist.webp', alt: 'Prox early access screen. You’re in line, Jamie. A ticket shows number 107, with an option to skip ahead 50 spots by inviting a friend.', tag: 'Didn’t ship', off: true, label: 'Make it feel exclusive', caption: 'Turns the same wait into a place in line, with an invite to move up and a founding member card at the end.' },
        ],
      },
      {
        title: 'The honest one shipped',
        body: [
          'The company went with the honest version, and I think that was the right call. You know what’s going on from the first screen, and you can put the phone down and go do something else.',
          'The exclusive version had a referral built in, which was appealing for growth. The team can still test it later.',
        ],
        phones: [
          { video: '../../assets/work/prox/wait.mp4', poster: '../../assets/work/prox/wait-poster.jpg', still: '../../assets/work/prox/honest-wait.webp', alt: 'The Prox wait, sped up. Four stores are checked off one at a time as the percentage climbs, then the deals appear.', caption: 'The wait in my prototype, sped up. Each store checks off as its prices come in, and it ends on your deals.' },
        ],
      },
      {
        title: 'What changed around it',
        body: [
          'The whole flow went from 28 screens to 12.',
          [
            'Picking stores went from six plain rows to 16 stores with color marks, search, and your picks kept at the top.',
            'A new step asks what you eat and what you usually buy, so the first deals fit you.',
            'The location request moved to after you make an account, when it’s clear why the app needs it.',
            'Setup ends on your deals, so the first thing you see after waiting is what you waited for.',
          ],
          'After the redesign, the founder reported sign ups up 30 to 40%, with more than 500 users onboarded. I also shipped SwiftUI features for the iPhone app and added to its design system.',
        ],
        phones: [
          { src: '../../assets/work/prox/stores.webp', alt: 'Prox store selection. Where do you usually shop? Four picked stores sit in a group at the top, with more to choose from and a search field.', label: 'Your stores', caption: 'Most people shop at three or four stores, so it had to be quick to scan.' },
          { src: '../../assets/work/prox/food-prefs.webp', alt: 'Prox food preferences. Optional dietary needs as small chips, then a grid of twelve categories with four picked.', label: 'What you buy', caption: 'Dietary needs are optional. The categories you pick decide which deals come first.' },
          { src: '../../assets/work/prox/deals-ready.webp', alt: 'Prox deals ready screen. Jamie, your deals are ready, with three ready made baskets and a Start shopping button.', label: 'Your deals', caption: 'Three baskets are ready, so you can start shopping right away.' },
        ],
      },
      {
        title: 'What I’d test next',
        body: [
          'I’d test both waits with new users and count how many people come back for their deals.',
          'I’d also sit with a few people while they wait and ask what they think the app is doing. If they can’t tell me, the screen still needs work.',
        ],
      },
    ],
    stack: ['Figma', 'HTML prototypes', 'SwiftUI', 'Capacitor'],
  },

  {
    id: 'runa',
    title: 'Runa',
    status: 'In TestFlight',
    disciplines: ['Product Design', 'Human Factors', 'SwiftUI'],
    thumb: '../../assets/work/cards/runa.webp',
    caseStudyUrl: 'runa.html',
    repoUrl: 'https://github.com/manyworldss/Runa-OS',
    short: 'My iPhone app, now in TestFlight',
    blurb: 'An iPhone app that helps you remember what you’d forget, and finds time to do it.',
    meta: [
      { k: 'Role', v: 'Idea, research, and design. I build it with Claude.' },
      { k: 'Status', v: 'In TestFlight with 10 testers' },
      { k: 'Platform', v: 'iPhone' },
      { k: 'Privacy', v: 'No account, no ads, no tracking' },
    ],
    heroPhones: [
      {
        src: '../../assets/work/runa/week-day.webp', night: { src: '../../assets/work/runa/week-night.webp' },
        alt: 'Runa’s Week screen. The title says One heavy day: Friday. Each day is a line with its events, its hours, and how full it is. Friday says heavy, midterm.',
        label: 'Week', caption: 'It names the heavy day, with one word for why.',
      },
      {
        video: '../../assets/work/runa/today-day.mp4', poster: '../../assets/work/runa/today-day.webp',
        night: { video: '../../assets/work/runa/today-night.mp4', poster: '../../assets/work/runa/today-night.webp' },
        alt: 'A film of Today in Runa, the night before a midterm. The top of the screen is a few sentences about what matters now. Each time a to-do gets done, the sentences rewrite themselves around what’s left.',
      },
      {
        src: '../../assets/work/runa/shoes-day.webp', night: { src: '../../assets/work/runa/shoes-night.webp' },
        alt: 'Runa listening. Under a drawing of an eclipse are the words it heard: Return the shoes. They’re too small.',
        label: 'Listening', caption: 'Tap the mic and say what you need to do.',
      },
    ],
    heroCaption: 'Finish something and Today rewrites itself around what’s left. These are real screens from the newest version, with a made up week.',
    chapters: [
      {
        title: 'Why I’m making it',
        body: [
          'A calendar shows where you have to be. It doesn’t show the gift, the groceries, or the call you keep putting off, so a day can look open and still be too full. A to-do list has the opposite problem. It shows everything you have to do and has no idea when you’ll have time.',
          'Runa puts the two together. If Maya’s birthday is on Saturday, it brings up the gift and finds a time that’s free. A trip brings up packing, and an interview brings up time to prepare.',
        ],
      },
      {
        title: 'Feedback changed the first screen',
        body: ['Today is the first screen you see in Runa. I’m on the third design now, and this is why I dropped the first two.'],
        changes: [
          {
            title: 'Your finger covered it up',
            desc: 'The first design had a big arc on it. You slid your finger along it to read your day. The feedback was that your finger covers the information up, so there was no point in having it. I took it out. Now it’s a few sentences, and you just read them.',
            old: { src: '../../assets/work/runa/old-arc.webp', island: true, alt: 'The first design of Runa’s Today screen, which isn’t used anymore. A card suggests groceries at 7 PM, and under it a large arc shows the day with the words Hold and slide to read.', caption: 'You slid your finger along the arc to read your day.' },
            now: { src: '../../assets/work/runa/tuesday-day.webp', night: { src: '../../assets/work/runa/tuesday-night.webp' }, alt: 'Today in Runa now. It says: You’re free until Team standup at 11 AM. Still open for tomorrow: Groceries. 7 PM tonight is free. The other four can wait.', caption: 'Now you just read it. The groceries are due tomorrow, and 7 PM tonight is free.' },
          },
          {
            title: 'It asked about the wrong thing',
            desc: 'The second design had one big card. Somebody picked up my phone and couldn’t tell why that was the biggest thing on the screen. It was also tested on a made up week, and at five of seven moments the first thing it said was “Got a gift yet?” One of them was 7:30 AM, with a midterm at 9. Now it starts with the midterm.',
            old: { src: '../../assets/work/runa/old-card.webp', alt: 'The second design of Today, which isn’t used anymore, on a Friday morning. A big card says Maya’s birthday is tomorrow and asks: Got a gift yet? The stats midterm at 9 AM is in a list under it.', caption: 'A midterm in an hour and a half, and it’s asking about a gift.' },
            now: { src: '../../assets/work/runa/friday-day.webp', night: { src: '../../assets/work/runa/friday-night.webp' }, alt: 'Today now, on the same morning. It says: You’re free until Stats midterm at 9 AM. Study for the stats midterm is still open. Everything else can wait until it’s over.', caption: 'The same morning. The midterm comes first.' },
          },
        ],
        decisions: [
          { title: 'Rules pick what comes first', desc: 'The AI on the phone picked the right thing 15 times out of 21. Plain rules were right at all eight moments they were tested on, so the rules decide.' },
          { title: 'Only the words that change move', desc: 'When everything on a screen swaps at once, it’s hard to see what’s different (Rensink, O’Regan, and Clark, 1997). That study used photos, so using it for sentences is my own guess.' },
          { title: 'A question mark means it’s a guess', desc: '“6:15 PM?” is a time Runa is holding for you. A helper that isn’t sure should offer and let you decide (Horvitz, 1999).' },
          { title: 'It knows when to leave you alone', desc: 'In the three hours before a test, a presentation, or an interview, it tells you everything else can wait.' },
        ],
      },
      {
        title: 'The research behind it',
        body: ['Runa is also my research project in human factors. I log every decision and what it’s based on: a study, feedback, my own life, or a guess.'],
        phones: [
          {
            video: '../../assets/work/runa/gift-day.mp4', poster: '../../assets/work/runa/gift-day.webp',
            night: { video: '../../assets/work/runa/gift-night.mp4', poster: '../../assets/work/runa/gift-night.webp' },
            alt: 'A film of Runa. Today says Maya’s birthday is tomorrow, and if there’s no gift yet, 5:30 PM is free. One tap puts it on the calendar, and the sentences change to say so.',
            label: 'From a birthday to a plan', caption: 'One tap gives the gift a time.',
          },
        ],
        decisions: [
          { title: 'It brings up what you’d forget', desc: 'People use the things around them to remember for them, like a note on the door (Risko and Gilbert, 2016).' },
          { title: 'It gives every to-do a time', desc: 'Deciding when you’ll do something makes you much more likely to do it (Gollwitzer, 1999).' },
          { title: 'It waits for your tap', desc: 'People stop checking a helper that’s usually right (Parasuraman and Manzey, 2010).' },
          { title: 'It says which day is heavy, and why', desc: 'Work feels heavy when the time you need gets close to the time you have (Hendy, Liao, and Milgram, 1997). One word for why, like “midterm,” helps you know when to believe it (Lee and See, 2004).' },
          { title: 'It has a plan B', desc: 'Deciding ahead what you’ll do when something gets in the way helps you keep going (Sniehotta and others, 2005). That study was about exercise after a heart problem, so using it for groceries is my own idea.' },
          { title: 'It stays quiet', desc: 'Interruptions cost attention (Adamczyk and Bailey, 2004). Notifications are few and optional, with no streaks and no badges.' },
        ],
      },
      {
        title: 'Runa suggests, you decide',
        body: ['Runa finds a time for every open to-do and lays them out across your week. It’s only a draft, and nothing goes on your calendar until you tap.'],
        phones: [
          { src: '../../assets/work/runa/draft-day.webp', night: { src: '../../assets/work/runa/draft-night.webp' }, alt: 'Runa’s draft of a week: five to-dos over three days, each with a time and an x to take it off, a button to add them all, and a note that nothing is on your calendar yet.', label: 'The draft', caption: 'The x takes one off, and one tap adds the rest.' },
          { src: '../../assets/work/runa/later-day.webp', night: { src: '../../assets/work/runa/later-night.webp' }, alt: 'The choices under Another time in Runa for getting Maya a gift: 5:30 PM today, 10 PM tonight, Just 30 minutes, Pick a time, and Don’t bring this up again.', label: 'Another time', caption: 'Take a different time, do just 30 minutes, or tell it to stop asking.' },
        ],
      },
      {
        title: 'I started over on the voice',
        body: [
          'You can tell Runa what you need to do. Apple’s AI, the one that runs on the phone, works out what you said, and code takes out anything you didn’t say.',
          'The old version got 65 of 70 made up examples right. Then I used it for a day, and it was always looking for a list. Nearly every example was a list, so the tests never caught it.',
          'So I started over with 60 new ones, mostly one thing each, the way people say it. “Return the shoes. They’re too small.” is one to-do.',
        ],
        phones: [
          {
            video: '../../assets/work/runa/say-day.mp4', poster: '../../assets/work/runa/say-day.webp', still: '../../assets/work/runa/say-day-still.webp',
            night: { video: '../../assets/work/runa/say-night.mp4', poster: '../../assets/work/runa/say-night.webp', still: '../../assets/work/runa/say-night-still.webp' },
            alt: 'A film of Runa listening to three things. When Done is tapped, it shows each one as its own to-do, then finds a time for two of them.',
            label: 'Three things at once', caption: 'The ring changes color every few words, so you can see it’s hearing you. The wait is cut short.',
          },
        ],
        results: {
          title: '30 new examples, kept aside until the end',
          of: 30,
          rows: [
            { k: 'The old version', v: 17 },
            { k: 'The new one', v: 28, best: true },
          ],
          note: 'One only counted if you’d leave every line as it is. The 70 older examples got better too, from 65 right to 69.',
        },
        decisions: [
          { title: 'It starts from one thing', desc: 'The old instructions told the AI to list each thing and split it up, so it did. Now they say it’s usually one thing.' },
          { title: 'Neither one is good alone', desc: 'The AI understands how people talk, but it makes things up. Code can’t follow a ramble, but it can always tell if you said a word. On the 70 older examples, the AI alone got 45 right and the code alone got 52.' },
          { title: 'You say when you’re done', desc: 'It used to stop after 4.5 seconds of quiet. That was the third number I tried, and it still cut me off. A pause to think sounds the same as being finished, so now there’s a Done button.' },
          { title: 'Examples end up in the answer', desc: 'The first instructions had three sample lists, and “do laundry” showed up for people who never said it. A small model does better with a rule than with a sample.' },
        ],
      },
      {
        title: 'It looks like an old almanac',
        body: [
          'An almanac is the book people opened each year to see what was coming and when to do things. That’s close to what Runa does, so I picked that look over three others.',
          'There are five themes, and each one has its own drawing. It moves with your voice, and a star comes out every few words. When Runa’s got it, the sun comes all the way up. In Eclipse, the moon covers it.',
        ],
        looks: {
          phones: [
            { name: 'eclipse', label: 'Eclipse', what: 'the moon covers the sun' },
            { name: 'nightfall', label: 'Nightfall', what: 'the sun is low over dark hills' },
            { name: 'blue-hour', label: 'Blue Hour', what: 'the sun is over the sea' },
            { name: 'daybreak', label: 'Daybreak', what: 'the sun is over rows of seedlings' },
            { name: 'golden-hour', label: 'Golden Hour', what: 'the sun is behind the wheat' },
          ].map(({ name, label, what }) => {
            const files = (mode) => ({ video: `../../assets/work/runa/${name}-${mode}.mp4`, poster: `../../assets/work/runa/${name}-${mode}.webp`, still: `../../assets/work/runa/${name}-${mode}-still.webp` });
            return { ...files('day'), night: files('night'), label, alt: `Runa listening in the ${label} theme, where ${what}.` };
          }),
          caption: 'Every word passes the contrast check in all five themes, day and night.',
        },
        decisions: [
          { title: 'Color has to say something', desc: 'Runa starts in Eclipse, which is black and white with three colors. Green is for things you do on your feet, like groceries. Blue is for things to get done, like studying. Rose means there’s somebody at the other end, like a call or a gift. The icons say the same thing without the color.' },
          { title: 'The sun comes out as you finish things', desc: 'It’s the small one at the top of Today. The first version looked like a moon to me, so I tried four side by side and picked this one.' },
        ],
      },
      {
        title: 'What else changed once people used it',
        body: ['The first one came from somebody who picked up my phone. The next two came from using Runa myself, and the last one came from testers.'],
        decisions: [
          { title: 'Some things have no rush', desc: 'You can say there’s no rush. It stays on your list, and Runa stops bringing it up.' },
          { title: 'No more easy, medium, or hard', desc: 'Every to-do used to ask how hard it was, and a hard hour counted as 1.3 hours. Those numbers were mine, not from a study, so now Runa goes by time.' },
          { title: 'Big work gets split up', desc: 'I gave it one of my own weeks, and my research paper got two of its five hours. Now a big to-do gets several shorter sittings, and that week is one of the app’s automatic tests.' },
          { title: 'You can pick your own time', desc: 'Runa still offers a time it found, but you can also set your own.' },
        ],
      },
      {
        title: 'What I don’t know yet',
        body: [
          'The new Today, the new voice, and the new themes are only on my own phone so far. My testers haven’t tried them, so I don’t know what they’ll think.',
          'The tests are small and the examples are made up. A real week is messier, and real people don’t talk that neatly.',
          'Ten people can show me what’s confusing, but that’s not enough to say Runa works. So I’m going to ask how often it brought up something they’d forgotten. My goal is 6 in 10 people saying it did at least once.',
        ],
      },
    ],
    stack: ['Swift', 'SwiftUI', 'Apple Foundation Models', 'Claude'],
  },

  {
    id: 'reach',
    title: 'Reach',
    status: 'Research prototype',
    disciplines: ['Human Factors', 'Healthcare', 'Product Design'],
    thumb: '../../assets/work/cards/reach.webp',
    caseStudyUrl: 'reach.html',
    short: 'Shows which stroke patients need attention first',
    blurb: 'A prototype that helps occupational therapists see which stroke patients need attention first. Feedback from three therapists changed how I approached it.',
    tryUrl: 'https://reach-health.up.railway.app/',
    hero: '../../assets/work/reach/caseload.webp',
    heroAlt: 'The Reach caseload. Six patients in a table with scores, trends, and home exercise adherence. Two are marked Needs review, and one is open in a side panel.',
    heroCaption: 'The caseload. Patients who need a closer look come first, and opening one keeps the list in view. Every patient here is made up.',
    meta: [
      { k: 'Role', v: 'Research, design, and build' },
      { k: 'Context', v: 'UX for Healthcare certificate course on Maven' },
      { k: 'Research', v: 'Feedback from 3 occupational therapists' },
      { k: 'Status', v: 'Prototype with synthetic patients, not for clinical use' },
    ],
    chapters: [
      {
        title: 'What I started with',
        body: [
          'Therapists track stroke recovery with standard tests, and the scores often live in one place while home exercise lives in another. I wanted to put them side by side so a therapist could see how someone is doing in the few seconds between appointments.',
          'I started by showing recovery data clearly. Then I talked to people who do this work.',
        ],
      },
      {
        title: 'What three therapists changed',
        decisions: [
          { title: 'Less clutter, and programs that fit the person', desc: 'The first therapist wanted a calmer screen, and programs grouped by how much movement someone has. They also pointed out that plenty of patients are retired, so return to work can’t be the only goal. Reach now has three severity bands and five pathways, including daily living at home.' },
          { title: 'Enter a score once', desc: 'The second therapist cared most about double documentation. So one logged score now feeds the chart, the band, the pathways on offer, and a progress note that can be copied into the clinic’s own system.' },
          { title: 'Notes don’t always happen in the session', desc: 'The third therapist talked about typing during a session versus catching up afterward, and about keeping family involved. The prototype has guides written for caregivers. A tracker for unfinished notes and a simple family view are still ideas.' },
        ],
      },
      {
        title: 'The therapist stays in charge',
        body: [
          'A score places someone in a band and Reach suggests programs that fit. The therapist picks the pathway, and every program is a starting point they can change.',
          'Reach also flags anyone whose home exercise drops below 60 percent. What to do about it is up to the therapist.',
        ],
        screens: [
          { src: '../../assets/work/reach/programs.webp', alt: 'The Programs and pathways page. Three severity bands across the top, four pathways to choose from, and the patients in that band.', caption: 'Programs, by band and pathway.' },
        ],
      },
      {
        title: 'Where it stands',
        body: [
          'Reach will stay a prototype. A tool that guides stroke treatment would need clinical oversight and regulatory review before anyone used it with real patients.',
          'It also showed me where my part ends. I can design the workflow, but the clinical judgment has to come from clinicians.',
        ],
      },
    ],
    stack: ['React', 'TypeScript', 'Recharts'],
  },

  {
    id: 'celio',
    title: 'Celio',
    status: 'Tested, not released',
    disciplines: ['UX Research', 'Product Design', 'Accessibility'],
    thumb: '../../assets/work/cards/celio.webp',
    caseStudyUrl: 'celio.html',
    short: 'Explains celiac disease out loud',
    blurb: 'An iPhone app that tells restaurant staff about your celiac disease, in their language and out loud. Then it helps you understand their answer.',
    tryUrl: 'demo/celio/index.html',
    tryLabel: 'Try the demo',
    repoUrl: 'https://github.com/manyworldss/celio-ios',
    heroPlate: {
      rings: ['../../assets/work/celio/rings-1.svg', '../../assets/work/celio/rings-2.svg'],
      logo: '../../assets/work/celio/logo.svg',
      alt: 'Celio’s plate. The logo is in the middle, and the rings around it say yes, no, and I don’t know in five languages.',
    },
    heroPhones: [
      {
        video: '../../assets/work/celio/opening.mp4', poster: '../../assets/work/celio/opening-poster.webp', still: '../../assets/work/celio/opening-still.webp',
        night: { video: '../../assets/work/celio/opening-night.mp4', poster: '../../assets/work/celio/opening-night-poster.webp', still: '../../assets/work/celio/opening-night-still.webp' },
        alt: 'A film of Celio. The card on the home screen opens into the full message for restaurant staff, in their language.',
      },
      {
        src: '../../assets/work/celio/answers.webp', night: { src: '../../assets/work/celio/answers-night.webp' }, island: true,
        alt: 'Celio’s What they told you screen. The dish has no wheat, barley, rye, or oats, and it can be prepared with clean utensils. They weren’t sure about the fryer, so that one is orange and has an Ask again button.',
        label: 'What they told you', caption: 'All three answers in English, with the word they said under each one.',
      },
    ],
    heroCaption: 'The plate says yes, no, and I don’t know in five languages. The screens are real.',
    meta: [
      { k: 'Role', v: 'Research, product design, and build' },
      { k: 'Research', v: '10+ interviews and 100+ people surveyed' },
      { k: 'Languages', v: 'English, Spanish, Portuguese, French, and German, all offline' },
      { k: 'Status', v: 'Tested in TestFlight, never publicly released' },
    ],
    chapters: [
      {
        title: 'I built Celio for myself',
        body: [
          'I have celiac disease. On a trip to Mexico, I had a hard time explaining that to the staff at my resort. Ordering food at the airport was even harder.',
          'That’s why I made Celio, and I’ve used it on my own trips.',
        ],
      },
      {
        title: 'I talked to people first',
        body: [
          'I spent two months talking to people before I wrote any code. I found them on Reddit, Facebook, and Discord, and I asked friends, family, and classmates too.',
          'I interviewed more than 10 people and surveyed over 100 people with celiac disease about eating out while they travel.',
        ],
      },
      {
        title: 'People needed audio',
        body: [
          'Staff were used to translation apps with audio, so showing them a screen only worked about half the time.',
          'So I added audio. The people using Celio felt safer, and so did the staff.',
        ],
        voice: {
          title: 'Hear the card',
          app: '../../demo/celio/index.html',
          languages: ['es', 'pt', 'fr', 'de', 'en'],
          src: '../../assets/work/celio/card.webp', night: { src: '../../assets/work/celio/card-night.webp' },
          alt: 'Celio’s card for restaurant staff, in Spanish. It explains celiac disease, asks for clean gloves and separate utensils, and has a play button on the plate.',
          note: 'AI made the voice and the translations.',
        },
      },
      {
        title: 'Then they say something back',
        body: [
          'A card can explain what you can’t eat. Then someone answers, and you’re stuck again.',
          'So Celio asks out loud, they answer out loud, and you tap the answer you hear. Nobody else has to touch your phone.',
          'You can also tap “Not sure,” because a guess can make someone sick. And Celio never says a meal is safe. It only shows what they told you.',
        ],
        phones: [
          {
            video: '../../assets/work/celio/asking.mp4', poster: '../../assets/work/celio/asking-poster.webp', still: '../../assets/work/celio/asking-still.webp',
            night: { video: '../../assets/work/celio/asking-night.mp4', poster: '../../assets/work/celio/asking-night-poster.webp', still: '../../assets/work/celio/asking-night-still.webp' },
            alt: 'A film of Celio’s questions. It asks about wheat, barley, rye, and oats, an answer gets tapped, and then all three answers are listed in English.',
            label: 'Three questions', caption: 'Tap an answer and you see what it means in English.',
          },
        ],
      },
      {
        title: 'People used it for weddings',
        body: [
          'A few people used Celio for weddings and catered events that asked about allergies. They sent in a PDF of their card.',
          'So I designed a note you can send before you get there. There’s one for a reservation, one for a dinner host, and one for a delivery.',
        ],
        phones: [
          {
            src: '../../assets/work/celio/note.webp', night: { src: '../../assets/work/celio/note-night.webp' }, island: true,
            alt: 'Celio’s Share a note screen. It asks who the note is for, shows it in Spanish on the green card, and has Share note and Copy buttons.',
            label: 'A note to send first', caption: 'You can read it in English before you send it. Your name is left out unless you turn it on.',
          },
        ],
      },
      {
        title: 'One card, one plate',
        body: [
          'Every screen uses the same card and the same plate. What’s on the card is for the person you’re talking to, and everything around it is for you.',
          'The ring in the language you picked stands out, and it turns while the voice talks.',
        ],
        phones: [
          {
            src: '../../assets/work/celio/home.webp', night: { src: '../../assets/work/celio/home-night.webp' }, island: true,
            alt: 'Celio’s home screen. The card says Celiac disease in English, with the plate in its corner. Under it are Present card, Card language, and Share a note.',
            label: 'Home', caption: 'Your card in English, so you know what it says.',
          },
          {
            src: '../../assets/work/celio/brighten.webp', night: { src: '../../assets/work/celio/brighten-night.webp' }, island: true,
            alt: 'The same card in Spanish after tapping Brighten. The background is white and the words are black.',
            label: 'Brighten', caption: 'It turns the card white, so it’s easier to read in a dark restaurant.',
          },
          {
            src: '../../assets/work/celio/larger-text.webp', island: true,
            alt: 'The card in German with larger text. All of it still fits on the screen.',
            label: 'Larger text', caption: 'The card follows the text size on your iPhone. This one is in German.',
          },
        ],
      },
      {
        title: 'Saying when it’s AI',
        body: [
          'The voice and the translations are made with AI, and no native speaker or clinician has checked them. A real release would need that first.',
          'So the app says it. It’s at the top of the card in the language staff read, in the language list, and in Settings.',
        ],
        phones: [
          {
            src: '../../assets/work/celio/languages.webp', night: { src: '../../assets/work/celio/languages-night.webp' }, island: true,
            alt: 'Celio’s language list: English, Spanish, Portuguese, French, and German, with a line that says the voice and translations are made with AI.',
            label: 'Card language', caption: 'You see it every time you pick a language.',
          },
        ],
      },
      {
        title: 'Why I didn’t release it',
        body: [
          'I ran a beta in TestFlight, then I stopped. One wrong word could make someone sick, and that’s a serious liability.',
          'Celio also deals with people’s health, so I had concerns about privacy and HIPAA.',
          'Deciding not to ship was harder than building it, and I still think it was the right call. It’s still on my phone, and I still use it.',
        ],
      },
      {
        title: 'What I took from it',
        body: ['Celio got better when I stopped trying to build a whole travel app and focused on one conversation between two people.'],
      },
    ],
    stack: ['Swift', 'SwiftUI'],
  },

  {
    id: 'megs-creations',
    title: 'Meg’s Creations',
    status: 'Freelance / In progress',
    disciplines: ['UX Engineering', 'Product Design', 'Online Shop'],
    thumb: '../../assets/work/cards/megs-creations.webp',
    caseStudyUrl: 'megs-creations.html',
    short: 'A shop for a potter who outgrew Instagram',
    blurb: 'An online pottery shop where you can buy a piece that’s ready made, or mock up your own and send it to the person who’ll make it.',
    hero: '../../assets/work/megs-creations/shop.webp',
    heroAlt: 'The top of Meg’s Creations. A mug, bowl, planter, plate, and vase sit on a shelf inside a scalloped pink frame, with two buttons: Shop ready made and Make it custom.',
    heroCaption: 'The first screen, with sample pots for now.',
    meta: [
      { k: 'Role', v: 'UX Engineer, design and build' },
      { k: 'Client', v: 'Meg’s Creations, handmade pottery' },
      { k: 'Year', v: '2026' },
      { k: 'Status', v: 'In progress. Photos and payments come next.' },
    ],
    chapters: [
      {
        title: 'Instagram got to be too much',
        body: [
          'Meg started making pottery in 2022. She got good at it, and she needed somewhere to point her customers.',
          'For a while that was only Instagram, and it became too much to handle. So we built her a place of her own.',
        ],
      },
      {
        title: 'Two ways to order',
        body: [
          'Some people want a piece that’s already made. Others want something that doesn’t exist yet. A lot of Meg’s work is custom, and she gets asked to make just about anything.',
          'The first screen has one button for each, and what’s on sale comes right after.',
        ],
        phones: [
          { src: '../../assets/work/megs-creations/home.webp', alt: 'The shop on a phone. One of a kind pottery, made by Meg, with two buttons and five pots on two shelves labeled mugs, bowls, vases, planters, and plates.', label: 'Start', caption: 'The pots are links too. Tap the mug to see the mugs.' },
          { src: '../../assets/work/megs-creations/piece.webp', alt: 'A pink mug with white flowers in a scalloped frame. Under it are the name, a sale price, and buttons for Add to bag and Buy now.', label: 'Ready made', caption: 'Drag the piece to see all the way around it. If it’s close but not quite right, one link takes it to custom.' },
        ],
      },
      {
        title: 'Show her what you mean',
        body: [
          'A custom piece is hard to describe in a message. “A green mug with flowers” could be a lot of different mugs.',
          'So I built a mock maker. You choose what you want made, color each part from 18 glazes, and add a pattern. It’s 3D, so you can turn it around as you go.',
        ],
        phones: [
          { video: '../../assets/work/megs-creations/mock.mp4', poster: '../../assets/work/megs-creations/mock-poster.jpg', still: '../../assets/work/megs-creations/mock.webp', alt: 'The mock maker on a phone. A mug becomes a spoon rest, its middle turns lilac and its rim cobalt, the flowers change to leaves, and Shuffle tries a new mix of colors.', caption: 'A mug becomes a spoon rest, then gets its own colors and pattern. Shuffle is there for anyone who doesn’t know where to start.' },
        ],
        screens: [
          { src: '../../assets/work/megs-creations/custom.webp', alt: 'The mock maker on a computer. A cream pitcher with an aqua dip and blue flowers on a wooden stand, next to choices for the piece, its colors, and its pattern.', caption: 'On a computer, the piece and the choices sit side by side.' },
        ],
      },
      {
        title: 'One clear request',
        body: [
          'When it looks right, the site writes the request for you. It lists the piece, the size, each color, and your idea, with a link that opens the same mock.',
          'You can email it, or copy it into a text.',
        ],
        phones: [
          { src: '../../assets/work/megs-creations/request.webp', alt: 'Your request. A violet and plum spoon rest with its size, colors, pattern, and idea listed, and buttons for Email it to Meg and Copy my request.', caption: 'A sample request. Meg gets the same details in the same order every time.' },
        ],
      },
      {
        title: 'What I kept in mind',
        decisions: [
          { title: 'It’s a loose mock', desc: 'Real glazes shift in the kiln, so the page says that and doesn’t promise an exact match.' },
          { title: 'The piece stays in view', desc: 'On a phone it stays at the top while you choose, so you see every change as you make it.' },
          { title: 'Two pages', desc: 'One for the shop and one for the piece you’re looking at. There isn’t much to learn.' },
          { title: 'It looks like her', desc: 'Her business card is in there, in the same frame as the pots. It flips over when you tap it.' },
        ],
      },
      {
        title: 'Where it stands',
        body: [
          'Meg has one place to send people now. There’s still work to do, though. The pots, prices, and sale are samples until her photos go in, and checkout stops before payment.',
        ],
      },
    ],
    stack: ['HTML, CSS and JavaScript', 'WebGL', 'Claude'],
  },
];
Object.assign(window, { WORK });
