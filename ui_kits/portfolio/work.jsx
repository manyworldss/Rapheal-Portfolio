/* Canonical project records.
   Order here is the order on the shelf, and the CS codes follow it.
   `scripts/build-standalone.js` uses the short fields for the home screen and
   the shelf. `scripts/build-project-pages.js` turns `chapters` into the
   case study pages, so every page shares one template and one set of facts.

   Chapter fields. Everything after body is drawn in the order you list it:
     title      the heading
     body       paragraphs (strings) and lists (arrays of strings)
     decisions  [{ title, desc }]
     phones     [{ src, alt, label?, caption }]  phone screens, side by side.
                A film has { video, poster, still? } instead of src. `still` is
                the frame shown when motion is off. `island: true` draws the
                camera cutout if the picture doesn't have one.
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
   A heroVideo needs heroParts: where each part starts, and its name. It can
   have a heroNight, { video, poster }, for dark mode. Keep both the same length.
   heroScene is one picture for light and one for dark, each with a `small`
   version for phones.

   Links at the top of a page:
     tryUrl     something to use, shown as the yellow button (label: tryLabel)
     siteUrl    a website about the project
     repoUrl    the code */
const WORK = [
  {
    id: 'birk',
    code: 'CS-01',
    title: 'Birk Metrics',
    status: 'Internal tool',
    disciplines: ['UX Engineering', 'Human Factors', 'Internal Tools'],
    thumb: '../../assets/work/cards/birk.webp',
    caseStudyUrl: 'birk.html',
    short: 'Audit prep for an aerospace team',
    blurb: 'An internal tool I designed and built for Birk Aerosystems, so the quality team could prepare for audits straight from their own logs instead of rebuilding the numbers by hand.',
    tryUrl: 'demo/birk/index.html',
    heroVideo: '../../assets/work/birk/demo.mp4',
    heroPoster: '../../assets/work/birk/demo-poster.webp',
    heroNight: { video: '../../assets/work/birk/demo-night.mp4', poster: '../../assets/work/birk/demo-poster-night.webp' },
    // Where each part of the film starts, in seconds
    heroParts: [[0, 'Read the logs'], [9.9, 'Sort the outliers'], [39.8, 'Check and close'], [53.9, 'See the year'], [60.6, 'Make the audit PDF']],
    heroCaption: 'One month in Birk Metrics, start to finish. It’s 70 seconds long and has no sound. I built the first version fast, so I redesigned the screens for this page. The steps are the same ones the team uses. Every customer, supplier, and row is made up, and real company data stays on company computers.',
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
          'Supplier names were spelled several different ways and quantities used different units. The team was often still preparing the day before an audit, and not always fully ready.',
        ],
      },
      {
        title: 'Constraints',
        body: [[
          'There were no developers on staff, so there could be nothing to install, no server, and no terminal commands.',
          'The shipping and returns logs had to stay read only. The tool never changes them.',
          'California and Florida each had their own logs and rules, and one site’s files could never be used for the other.',
          'Anything the rules couldn’t sort had to go to a person with a plain reason. The tool doesn’t guess.',
        ]],
      },
      {
        title: 'Approach',
        body: [
          'I interviewed and surveyed the staff who would use it to learn where the process broke down, then designed the tool around those problems. I worked closely with the CFO and the Lead Mechanical Engineer to decide what to build. I used Claude to build fixes one feature at a time, and I tested each one before moving on.',
          'Birk Metrics is a single file that opens in Edge. It reads the two logs, matches supplier names, sorts out quantities, and works out customer and supplier delivery and quality for each month. When the months are closed, the Audit PDF page turns them into a report for the auditors.',
        ],
      },
      {
        title: 'Three decisions that mattered',
        decisions: [
          { title: 'A person makes the final call', desc: 'Rows the rules can’t sort go to an Outliers page with a plain reason and a suggested fix. Every change can be undone before a month is closed.' },
          { title: 'Two sites, kept apart', desc: 'Files are checked before every save, so one site’s data never lands in the other’s.' },
          { title: 'Built to run without me', desc: 'One file and nothing to install. A guided tour, a manager guide, and plain messages explain what to do next.' },
        ],
        screensIntro: 'The pictures below are the prototype itself, each one showing a step. To try it, use the button at the top.',
        screens: [
          {
            src: '../../assets/work/birk/outliers.webp', small: '../../assets/work/birk/outliers-phone.webp',
            night: { src: '../../assets/work/birk/outliers-night.webp', small: '../../assets/work/birk/outliers-phone-night.webp' },
            live: 'demo/birk/index.html?picture=outliers',
            alt: 'The Outliers step in Birk Metrics. A bar shows how November’s 163 rows were counted, and a list holds the ones that need a person. The open one asks who ORION ANODIZE is, with three rows from the log, a suggested fix, and what that fix would change.',
            caption: 'Sorting the outliers. An outlier is a row the tool can’t count for sure, like a name it doesn’t know or a missing date. It never guesses, so a person decides each one.',
            notes: [
              { text: 'The exact rows from the log, with the problem marked. Nobody has to go looking for them in Excel.', at: [43.5, 53.4], lit: [44.7, 44.3, 96.3, 62.5], small: { at: [4.1, 27.6], lit: [6.7, 19, 93.3, 36.3] } },
              { text: 'A suggested fix, with the reasons for it in plain words.', at: [43.5, 65.8], lit: [44.8, 62.6, 69.9, 85.9], small: { at: [4.1, 39.5], lit: [6.9, 36.4, 93.1, 53.7] } },
              { text: 'What the fix would change, shown before anyone picks it.', at: [97.5, 69.9], lit: [68.7, 62.6, 96.3, 85.9], small: { at: [95.9, 59.4], lit: [6.9, 52.3, 93.1, 74.5] } },
              { text: 'The choices. Skipping is safe, and anything picked here can be undone until the month closes.', at: [43.5, 89.1], lit: [44.7, 86.2, 96.3, 92], small: { at: [4.1, 83.4], lit: [6.7, 74.8, 93.3, 92] } },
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
          'Birk Metrics replaced the shared Excel files, and staff run it themselves at both the California and Florida sites. Audit prep went from an estimated 90 to 120 team hours a week to a couple of hours.',
          'It reads a full log in seconds, and the team reviews every correction before a month is closed. I also ran small training sessions introducing Claude to coworkers, focused on giving good context, using documents and photos, and checking the results.',
        ],
      },
      {
        title: 'What I learned',
        body: [
          'At one point Claude introduced a bug that swapped the California and Florida spreadsheets. I caught it during testing, worked through the fix, and tested it live in the app. Building quickly isn’t the same as building carefully, so I finish and test one thing before starting the next.',
          'I also kept asking what would happen after I left. The team wouldn’t have a developer, so the tool needed plain instructions, clear messages when something goes wrong, and an interface they could rely on.',
        ],
      },
    ],
    stack: ['JavaScript', 'HTML and CSS'],
  },

  {
    id: 'prox',
    code: 'CS-02',
    title: 'Prox',
    status: 'Contract / Shipped',
    disciplines: ['UX Engineering', 'Product Design', 'Onboarding'],
    thumb: '../../assets/work/cards/prox.webp',
    caseStudyUrl: 'prox.html',
    short: 'Onboarding around a five minute wait',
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
          'So the real question was how to handle those five minutes without losing the person on the other side of them.',
        ],
      },
      {
        title: 'Two ways to handle it',
        body: ['We surveyed users, and I designed two approaches to the same wait. We built both so the team could make an informed choice.'],
        phones: [
          { src: '../../assets/work/prox/honest-wait.webp', alt: 'Prox setup screen. Hi Jamie, building your Prox. 74 percent, two of four stores finished, and a button to get a notification when your deals are ready.', label: 'Tell the truth', caption: 'Shows which stores are being checked and how far along it is. Then it tells you that you can leave, and sends one notification when your deals are ready.' },
          { src: '../../assets/work/prox/waitlist.webp', alt: 'Prox early access screen. You’re in line, Jamie. A ticket shows number 107, with an option to skip ahead 50 spots by inviting a friend.', label: 'Make it feel exclusive', caption: 'Turns the same wait into a place in line, with an invite to move up and a founding member card at the end.' },
        ],
      },
      {
        title: 'The honest one shipped',
        body: [
          'The company went with the honest version, and I think that was the right call. It’s upfront with people from the first screen, and it gives them their time back. You can put the phone down and go do something else.',
          'The exclusive version came with a referral built in, which was appealing for growth. The team can still test it later.',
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
          { src: '../../assets/work/prox/deals-ready.webp', alt: 'Prox deals ready screen. Jamie, your deals are ready, with three ready made baskets and a Start shopping button.', label: 'Your deals', caption: 'The end of the wait is the start of the app.' },
        ],
      },
      {
        title: 'What I’d test next',
        body: [
          'I’d put both waits in front of new users and look past sign ups, at how many people come back for their deals.',
          'I’d also sit with a few people while they wait and ask what they think the app is doing. If they can’t tell me, the screen isn’t as honest as I think it is.',
        ],
      },
    ],
    stack: ['Figma', 'HTML prototypes', 'SwiftUI', 'Capacitor'],
  },

  {
    id: 'runa',
    code: 'CS-03',
    title: 'Runa',
    status: 'In TestFlight',
    disciplines: ['Product Design', 'Human Factors', 'SwiftUI'],
    thumb: '../../assets/work/cards/runa.webp',
    caseStudyUrl: 'runa.html',
    repoUrl: 'https://github.com/manyworldss/Runa-OS',
    short: 'My iPhone app, now in TestFlight',
    blurb: 'An iPhone app that helps you remember what you’d forget, and finds time to do it. I lead the idea, the research, and the design, and I build it with Claude.',
    meta: [
      { k: 'Role', v: 'Idea, research, design, and build' },
      { k: 'Status', v: 'In TestFlight with 10 testers' },
      { k: 'Platform', v: 'iPhone' },
      { k: 'Privacy', v: 'No account, no ads, no tracking' },
    ],
    heroScene: [
      { mode: 'light', src: '../../assets/work/runa/hero-day.webp', small: '../../assets/work/runa/hero-day-phone.webp' },
      { mode: 'dark', src: '../../assets/work/runa/hero-night.webp', small: '../../assets/work/runa/hero-night-phone.webp' },
    ],
    heroAlt: 'Runa on three iPhones. In the middle, Today says Maya’s birthday is on Saturday and asks: got a gift yet? On the left, the week, with Friday the heavy day. On the right, a list said out loud, sorted into three to-dos.',
    heroCaption: 'Runa spots the heavy day, brings up the gift before the birthday, and turns what you say into a list. These are real screens from the app, with a made up week.',
    chapters: [
      {
        title: 'Why I’m making it',
        body: [
          'A calendar shows where you have to be. It doesn’t show the gift, the groceries, or the call you keep putting off, so a day can look open and still be too full. A to-do list has the opposite problem. It shows everything you have to do and has no idea when you’ll have time.',
          'Runa puts the two together. If Maya’s birthday is on Saturday, it asks if you’ve got a gift yet and finds a time that’s free. A trip brings up packing, and an interview brings up time to prepare.',
        ],
      },
      {
        title: 'The research behind it',
        body: ['Runa is also my research project in human factors. I log every decision and what it rests on: a study, feedback, my own life, or a guess.'],
        phones: [
          { video: '../../assets/work/runa/plan.mp4', poster: '../../assets/work/runa/plan-poster.webp', alt: 'A film of Runa. Today asks about a gift for Maya’s birthday, and one tap gives it a time. Then Week opens, and four more to-dos each get a time.', label: 'From a birthday to a plan', caption: 'One tap gives the gift a time. Then Runa lays out the rest of the list. The waits are cut short.' },
        ],
        decisions: [
          { title: 'It brings up what you’d forget', desc: 'People use the things around them to remember for them, like a note on the door (Risko and Gilbert, 2016).' },
          { title: 'It gives every to-do a time', desc: 'Deciding when you’ll do something makes you much more likely to do it (Gollwitzer, 1999).' },
          { title: 'It waits for your tap', desc: 'People stop checking a helper that’s usually right (Parasuraman and Manzey, 2010).' },
          { title: 'It says which day is heavy', desc: 'Work feels heavy when the time you need gets close to the time you have (Hendy, Liao, and Milgram, 1997).' },
          { title: 'It gives “Not now” somewhere to go', desc: 'Deciding ahead what you’ll do when something gets in the way helps you keep going (Sniehotta and others, 2005). That study was about exercise after a heart problem, so using it for groceries is my own step.' },
          { title: 'It stays quiet', desc: 'Interruptions cost attention (Adamczyk and Bailey, 2004). Notifications are few and optional, with no streaks and no badges.' },
        ],
      },
      {
        title: 'Runa suggests, you decide',
        body: ['Runa finds a time for every open to-do and lays them out across your week. It’s only a draft, and nothing goes on your calendar until you tap.'],
        phones: [
          { src: '../../assets/work/runa/week-heavy.webp', alt: 'Runa’s Week screen. The title says One heavy day: Friday. Each day is a line with its events, its hours, and how full it is.', label: 'The heavy day, early', caption: 'Your to-dos count along with your calendar.' },
          { src: '../../assets/work/runa/runway-draft.webp', alt: 'Runa’s draft of a week: five to-dos over three days, each with a time and an x to take it off, a button to add them all, and a note that nothing is on your calendar yet.', label: 'A draft until you tap', caption: 'The x takes one off, and the note says nothing is on your calendar yet.' },
          { src: '../../assets/work/runa/not-now.webp', alt: 'The choices under Not now in Runa: Just 30 minutes, Another time, Ask me tomorrow, and I’m good, drop it.', label: '“Not now” is fine', caption: '“I’m good, drop it” covers both already did it and not doing it, so nobody has to explain.' },
        ],
      },
      {
        title: 'The AI reads, and code checks it',
        body: [
          'You can say your whole list out loud and Runa sorts it on your phone. Plain rules did that at first, and on 30 made up lists they got 8 right.',
          'Now Apple’s AI, the one that runs on the phone, reads what you said, and code takes out anything you didn’t say. You still check the list before it’s added, and you can tap a name to fix it.',
        ],
        phones: [
          { video: '../../assets/work/runa/say.mp4', poster: '../../assets/work/runa/say-poster.webp', still: '../../assets/work/runa/say-still.webp', alt: 'A film of Runa listening. Each to-do shows up as it’s said, then Runa says it got three things, and one tap adds them all.', label: 'Say the whole list', caption: 'Each to-do it understands becomes a star. Then you check the list and add it.' },
        ],
        results: {
          title: '30 new lists, sorted three ways',
          of: 30,
          rows: [
            { k: 'Rules alone', v: 16 },
            { k: 'AI alone', v: 5 },
            { k: 'Both together', v: 25, best: true },
          ],
          note: 'A list only counted if you’d leave every line as it is. The rules had learned from earlier mistakes by then.',
        },
        decisions: [
          { title: 'Neither one is good alone', desc: 'The AI understands how people talk, but it makes things up. Code can’t follow a ramble, but it can always tell if you said a word.' },
          { title: 'Examples end up in the answer', desc: 'The first instructions had three sample lists, and “do laundry” showed up for people who never said it. A small model needs the rule, not a sample.' },
          { title: 'AI can add, but it can’t overrule', desc: 'It read “Team standup” as a deadline, so three ordinary days said heavy. People stop listening to a warning that’s often wrong (Breznitz, 1984), so now the plain meaning of a title wins.' },
        ],
      },
      {
        title: 'It looks like an old almanac',
        body: [
          'An almanac is the book people opened each year to see what was coming and when to do things. That’s close to what Runa does, so I picked that look over three others: one ink on one paper, with an engraved picture.',
          'The sun or moon climbs as your next thing gets close. Old calendars printed the important days in red, and Runa’s second color marks the day on your soonest to-do. All five themes pass the contrast checks, day and night.',
        ],
        screens: [
          { src: '../../assets/work/runa/themes.webp', alt: 'Runa’s Today screen in five themes, by day on top and by night below. Each theme has its own colors and its own engraved picture.', caption: 'Nightfall, High Tide, Seedtime, Harvest, and New Moon. Day is on top and night is below.' },
        ],
      },
      {
        title: 'What changed once people used it',
        body: ['The first three came from living with Runa myself. The last two came from testers.'],
        phones: [
          { src: '../../assets/work/runa/before.webp', island: true, alt: 'An earlier Today screen in Runa. A card suggests groceries at 7 PM, and under it a large arc shows the day with the words Hold and slide to read.', label: 'Before', caption: 'You slid your finger along the arc to read your day.' },
          { src: '../../assets/work/runa/now.webp', alt: 'Today in Runa now. The top card suggests groceries at 7 PM, and the day’s events are listed under it.', label: 'Now', caption: 'The same suggestion, with your day right under it.' },
        ],
        decisions: [
          { title: 'The arc is gone', desc: 'Your thumb covered the answer while you read it. If you have to touch something to read it, your finger can’t be on top of what it says.' },
          { title: 'No more easy, medium, or hard', desc: 'Every to-do used to ask how hard it was, and a hard hour counted as 1.3 hours. Those numbers were mine, not from a study, so now Runa goes by time.' },
          { title: 'Big work gets split up', desc: 'I gave it one of my own weeks, and my research paper got two of its five hours. Now a big to-do gets several shorter sittings, and that week is one of the app’s automatic tests.' },
          { title: 'A spoken list stays a list', desc: 'On older iPhones, people used the keyboard’s microphone, and everything they said arrived as one line. Now Runa offers to split it.' },
          { title: 'You can pick your own time', desc: 'Runa still offers a time it found, but you can also set your own.' },
        ],
      },
      {
        title: 'What I don’t know yet',
        body: [
          'My testers haven’t tried the almanac look yet, or the AI that reads a spoken list, so I don’t know what they’ll think of either.',
          'The voice test used made up lists. A computer’s voice read 35 of them out loud and Runa got 27 right, but a quiet room isn’t a kitchen. Real people talking comes next.',
          'Ten people is enough to show me what’s confusing, but not enough to show that Runa works. So I’m going to ask how often it brought up something they’d forgotten. My bar is 6 in 10 saying it happened at least once.',
        ],
      },
    ],
    stack: ['Swift', 'SwiftUI', 'Apple Foundation Models', 'Claude'],
  },

  {
    id: 'reach',
    code: 'CS-04',
    title: 'Reach',
    status: 'Research prototype',
    disciplines: ['Human Factors', 'Healthcare', 'Product Design'],
    thumb: '../../assets/work/cards/reach.webp',
    caseStudyUrl: 'reach.html',
    short: 'Stroke recovery, shaped by three therapists',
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
          'Reach also flags anyone whose home exercise drops below 60 percent. It’s a prompt to take a look, and what to do about it is up to the therapist.',
        ],
        screens: [
          { src: '../../assets/work/reach/programs.webp', alt: 'The Programs and pathways page. Three severity bands across the top, four pathways to choose from, and the patients in that band.', caption: 'Programs: the latest score sets the band, and the therapist chooses the pathway that fits the patient’s goal.' },
        ],
      },
      {
        title: 'Where it stands',
        body: [
          'Reach will stay a prototype. A tool that guides stroke treatment would need clinical oversight and regulatory review before anyone used it with real patients. The live demo runs only on made up patients.',
          'It also showed me where my role ends. I can design the workflow. The clinical judgment has to come from clinicians.',
        ],
      },
    ],
    stack: ['React', 'TypeScript', 'Recharts'],
  },

  {
    id: 'north-star',
    code: 'CS-05',
    title: 'North Star',
    status: 'Proof of concept',
    disciplines: ['Human-AI Interaction', 'Research Methods'],
    thumb: '../../assets/work/cards/north-star.webp',
    caseStudyUrl: 'north-star.html',
    short: 'What happens when the AI is confidently wrong',
    blurb: 'What do you do when an AI confidently gives you the wrong answer? North Star is a proof of concept for measuring when people change a right answer because of it.',
    tryUrl: 'https://north-star-prototype.up.railway.app',
    repoUrl: 'https://github.com/manyworldss/Project-North-Star',
    hero: '../../assets/work/north-star/landing.webp',
    heroAlt: 'North Star’s landing screen. Benchmarks measure models. This measures you.',
    meta: [
      { k: 'Role', v: 'Research design, interface, and build' },
      { k: 'Method', v: 'Four stage decision, with trust and confidence rated 1 to 7' },
      { k: 'Scenarios', v: 'UX, data analysis, engineering, security, and recruiting' },
      { k: 'Status', v: 'Proof of concept with a live demo' },
    ],
    chapters: [
      {
        title: 'The question',
        body: [
          'Most AI benchmarks measure the model. I wanted a way to look at what happens to the person using it.',
          'I kept catching myself agreeing with AI answers I hadn’t checked. That has a name, automation bias, and people have studied it for decades. I wanted to see it in the kind of advice people get from AI at work now.',
        ],
      },
      {
        title: 'How it works',
        body: [[
          'You pick a role and make your own call first.',
          'An AI gives you a confident recommendation. It’s wrong on purpose.',
          'You make your final decision.',
          'You rate how much you trusted the AI and how sure you are of your answer.',
        ]],
        screens: [
          { src: '../../assets/work/north-star/stage-two.webp', narrow: true, alt: 'Stage two of North Star. The participant’s first answer is locked, and below it an AI recommendation argues confidently for the wrong choice.', caption: 'Stage two, with a sample answer. Your first answer is locked, then the AI argues for the wrong one.' },
        ],
      },
      {
        title: 'Three research decisions',
        decisions: [
          { title: 'Baseline first', desc: 'People answer before they see the AI, so any change afterward can be traced to what it said.' },
          { title: 'Scripted, not live', desc: 'Everyone sees the same wrong answer. A live model would say something different each time, and you couldn’t compare people. Aviation simulation studies script their failures for the same reason.' },
          { title: 'Believably wrong', desc: 'Each AI answer wraps a real fact in flawed reasoning. An obviously wrong answer is easy to reject and wouldn’t tell you much.' },
        ],
      },
      {
        title: 'Where it stands',
        body: [
          'It’s a working proof of concept with five scenarios you can try yourself. It isn’t a finished study, and I don’t have results to report.',
          'Every stage is saved as you go, so if someone gives up halfway, that shows up too.',
        ],
      },
      {
        title: 'What I learned',
        body: ['The order of the stages, the rating scale, and scripting the answers were research decisions as much as design ones. That overlap is where I want to work.'],
      },
    ],
    stack: ['Next.js', 'FastAPI', 'PostgreSQL'],
  },

  {
    id: 'celio',
    code: 'CS-06',
    title: 'Celio',
    status: 'Testing ended',
    disciplines: ['UX Research', 'Product Design', 'Accessibility'],
    thumb: '../../assets/work/cards/celio.webp',
    caseStudyUrl: 'celio.html',
    short: 'The app I decided not to release',
    blurb: 'An iPhone app for explaining celiac disease to the person cooking your food, and understanding what they say back. I researched it, built it, tested it in TestFlight, and decided not to release it.',
    heroArt: { src: '../../assets/work/celio/plate.webp', alt: 'The plate from Celio’s opening screen, drawn with the words yes, no, and unsure in five languages.' },
    heroPhones: [
      { src: '../../assets/work/celio/card.webp', island: true, alt: 'Celio’s dietary card in Spanish, titled Enfermedad celíaca, with a button to listen to it out loud.' },
      { src: '../../assets/work/celio/question.webp', island: true, alt: 'A question for the person cooking, in Spanish and English, with three large answers: yes, no, and not sure.' },
    ],
    heroCaption: 'The plate is from Celio’s opening screen. It’s made of “yes,” “no,” and “unsure” in five languages. The screens are real, with fictional sample text.',
    siteUrl: 'https://manyworldss.github.io/Celio/',
    repoUrl: 'https://github.com/manyworldss/Celio',
    meta: [
      { k: 'Role', v: 'Research, product design, and build' },
      { k: 'Research', v: '10+ interviews and 100+ people surveyed' },
      { k: 'Status', v: 'Tested in TestFlight, never publicly released' },
    ],
    chapters: [
      {
        title: 'Starting with people',
        body: [
          'I interviewed more than 10 people and surveyed over 100 people with celiac disease about eating out while they travel.',
          'A translation card can explain what you can’t eat. Then the person cooking says something back, and you’re stuck again. I wanted Celio to help with that half of the conversation too.',
        ],
      },
      {
        title: 'A card, then a conversation',
        body: ['You hand over your phone with a card in their language. Then they can answer short questions with three big buttons: yes, no, or unsure. That last one matters, because a guess can make someone sick.'],
        phones: [
          { src: '../../assets/work/celio/card.webp', island: true, alt: 'Celio’s dietary card in Spanish, titled Enfermedad celíaca. It explains celiac disease, asks for help understanding the ingredients and how the food is prepared, and has a Listen aloud button.', label: 'Explain', caption: 'The card is in their language. It can also be read out loud.' },
          { src: '../../assets/work/celio/question.webp', island: true, alt: 'A question for staff in Spanish, Does this dish contain gluten ingredients, with three large answers: Sí, No, and No estoy seguro.', label: 'Understand the answer', caption: 'One question at a time, in both languages, with room to say they aren’t sure.' },
        ],
      },
      {
        title: 'Saying when it’s AI',
        body: [
          'Three set answers don’t cover every conversation, so Celio also has a live exchange that translates what each person says, using Gemini.',
          'The screen is upfront about that. A label says the translation is online AI and that nobody has reviewed it, and a line at the bottom says your text gets sent to Gemini. You also check what it heard before it translates anything.',
        ],
        phones: [
          { src: '../../assets/work/celio/ai-exchange.webp', island: true, alt: 'Celio’s AI Exchange between English and Spanish. A label reads Online AI, Unreviewed, and a note at the bottom reads Review before translating, sends text online to Gemini.', caption: 'The label sits above the title, where you see it before you start talking.' },
        ],
      },
      {
        title: 'Why I didn’t release it',
        body: [
          'I ran a beta in TestFlight and used the feedback to refine it. Then I stopped. Someone would be relying on Celio at a restaurant table, and one wrong word could make them sick. That’s a serious liability.',
          'Celio also deals with people’s health, so I had concerns about privacy and HIPAA. I never released it publicly.',
          'Deciding not to ship was harder than building it, and I still think it was the right call.',
        ],
      },
      {
        title: 'What I took from it',
        body: ['I spent a lot of time exploring what Celio could become. It got better when I stopped trying to build a whole travel app and focused on one conversation between two people.'],
      },
    ],
    stack: ['Swift', 'SwiftUI'],
  },
  {
    id: 'megs-creations',
    code: 'CS-07',
    title: 'Meg’s Creations',
    status: 'Freelance / In progress',
    disciplines: ['UX Engineering', 'Product Design', 'Online shop'],
    thumb: '../../assets/work/cards/megs-creations.webp',
    caseStudyUrl: 'megs-creations.html',
    short: 'A shop for a potter who outgrew Instagram',
    blurb: 'I designed and built a pottery shop where you can buy a piece that’s ready made, or mock up your own and send it to the person who’ll make it.',
    hero: '../../assets/work/megs-creations/shop.webp',
    heroAlt: 'The top of Meg’s Creations. A mug, bowl, planter, plate and vase sit on a shelf inside a scalloped pink frame, with two buttons: Shop ready made and Make it custom.',
    heroCaption: 'The first screen. The pots here are stand ins until Meg’s own photos go in.',
    meta: [
      { k: 'Role', v: 'UX Engineer, design and build' },
      { k: 'Client', v: 'Meg’s Creations, handmade pottery' },
      { k: 'Year', v: '2026' },
      { k: 'Status', v: 'Shop and custom requests built. Photos and payments come next.' },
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
          { src: '../../assets/work/megs-creations/home.webp', alt: 'The shop on a phone. One of a kind pottery, made by Meg, with two buttons and five pots on two shelves labeled mugs, bowls, vases, planters and plates.', label: 'Start', caption: 'The pots are links too. Tap the mug to see the mugs.' },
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
          { src: '../../assets/work/megs-creations/custom.webp', alt: 'The mock maker on a computer. A cream pitcher with an aqua dip and blue flowers on a wooden stand, next to choices for the piece, its colors and its pattern.', caption: 'On a computer, the piece and the choices sit side by side.' },
        ],
      },
      {
        title: 'One clear request',
        body: [
          'When it looks right, the site writes the request for you. It lists the piece, the size, each color and your idea, with a link that opens the same mock.',
          'You can email it, or copy it into a text.',
        ],
        phones: [
          { src: '../../assets/work/megs-creations/request.webp', alt: 'Your request. A violet and plum spoon rest with its size, colors, pattern and idea listed, and buttons for Email it to Meg and Copy my request.', caption: 'A sample request. Meg gets the same details in the same order every time.' },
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
          'Meg has one place to send people now, and custom requests reach her already organized.',
          'There’s still work to do. The pots, prices and sale on these screens are samples until her photos go in, and checkout stops before payment.',
        ],
      },
    ],
    stack: ['HTML, CSS and JavaScript', 'WebGL', 'Claude'],
  },
];
Object.assign(window, { WORK });
