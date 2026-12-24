/* Canonical project records.
   Order here is the order on the shelf, and the CS codes follow it.
   `scripts/build-standalone.js` uses the short fields for the home screen and
   the shelf. `scripts/build-project-pages.js` turns `chapters` into the six
   case study pages, so every page shares one template and one set of facts.

   Chapter fields:
     title      the heading
     body       paragraphs (strings) and lists (arrays of strings)
     decisions  [{ title, desc }]
     phones     [{ src, alt, label?, caption }]  phone screens, side by side
     screens    [{ src, alt, caption, narrow? }] wider screenshots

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
    heroVideo: '../../assets/work/birk/metrics-demo.mp4',
    heroPoster: '../../assets/work/birk/metrics-demo-poster.jpg',
    heroCaption: 'Birk Metrics demo, 70 seconds: load the two logs, sort the outliers, review the changes and close the months, then the Performance charts and the Audit PDF. Every customer, supplier, and log row on this page is fictional. Real company data stays on company computers.',
    meta: [
      { k: 'Role', v: 'Software Engineer (Contract)' },
      { k: 'Company', v: 'Birk Aerosystems, aerospace interiors' },
      { k: 'Period', v: 'Nov 2026 – Dec 2026' },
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
        screens: [
          { src: '../../assets/work/birk/metrics-outliers.jpg', alt: 'The Monthly update page in Birk Metrics. Files are loaded, months are picked, and the third step asks a person about a supplier name the tool doesn’t know.', caption: 'Sorting the outliers. The tool doesn’t know this supplier name, so it says so, suggests a fix, and waits for someone to choose.' },
          { src: '../../assets/work/birk/metrics-close-month.jpg', alt: 'The Close the month page, showing four measures for one month with those below target marked', caption: 'Check the numbers, then close the month. Anything below target is called out.' },
          { src: '../../assets/work/birk/metrics-before-closing.jpg', alt: 'A list of every change made this session, each with an Undo button', caption: 'Before closing, every change made this session is listed with its own Undo.' },
          { src: '../../assets/work/birk/metrics-audit-pdf.jpg', alt: 'The Audit PDF page, with a period picker and a preview of the report', caption: 'The Audit PDF: pick the period, correct any number, choose what goes in, and print it for the auditors.' },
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
      { k: 'Platform', v: 'iPhone first, with a Mac version' },
      { k: 'Privacy', v: 'No account, no ads, no tracking' },
    ],
    heroPhones: [
      { src: '../../assets/work/runa/voice.webp', island: true, alt: 'Runa listening. Three to-dos it heard are listed: essay due Friday, groceries tomorrow, call the bank.' },
      { src: '../../assets/work/runa/runway.webp', island: true, alt: 'Runa’s Week screen with a Runway draft: five to-dos placed over four days.' },
    ],
    heroCaption: 'Say a list out loud and Runa splits it into separate to-dos. Runway drafts a time for each one. These are real screens from an earlier build, with a made up calendar.',
    chapters: [
      {
        title: 'Why I’m making it',
        body: [
          'A calendar shows what’s booked. It doesn’t show the essay, the groceries, or the call you keep putting off, so a day can look open and still be too full. A to-do list has the opposite problem. It knows everything you have to do and has no idea when you’ll have time.',
          'Runa puts the two together. You tell it what you need to do, and it finds a time that fits around what’s already there.',
        ],
      },
      {
        title: 'Runa suggests, you decide',
        body: [
          'Runway takes everything on your list and drafts a time for each thing. You can take one off or add them all, and move any of them later. Nothing goes on your calendar until you tap.',
          'When software rearranges your week for you, you stop knowing why it looks the way it does. Research on automation has found this for years: when a system acts on its own, people lose track of what’s going on (Endsley and Kiris, 1995), and how much a system does by itself is a design choice you make for each step (Parasuraman, Sheridan, and Wickens, 2000). So Runa does the arranging and leaves the decision to you.',
        ],
        phones: [
          { src: '../../assets/work/runa/runway.webp', island: true, alt: 'Runa’s Week screen with a Runway draft: five to-dos placed over four days, a button to add all five, and a note that nothing is on your calendar yet.', label: 'A draft you can change', caption: 'Five to-dos over four days. Each one has an x to take it off, and the note at the bottom says nothing is on your calendar yet.' },
        ],
      },
      {
        title: 'I tested it on a real week of mine',
        body: [
          'I gave Runway one of my own weeks: full time work, six assignments, groceries, and a trip. It gave my research paper two of the five hours it needed.',
          'That told me big work needed to be split up. Now a large to-do gets several shorter sittings on different days, and that week is one of the app’s automatic tests, so it can’t break again without me knowing.',
        ],
      },
      {
        title: 'What I took out',
        body: ['Using Runa myself showed me that two things had to go.'],
        phones: [
          { src: '../../assets/work/runa/today.webp', island: true, alt: 'An earlier Today screen in Runa, with a large arc showing the day and the words Hold and slide to read.', label: 'Before', caption: 'An earlier Today screen. The big arc in the middle is gone from the iPhone now.' },
        ],
        decisions: [
          { title: 'The arc', desc: 'You slid your finger along it to read your day, so your thumb covered the answer. It also got in the way of scrolling. If you have to touch something to read it, your finger can’t be on top of what it says.' },
          { title: 'Easy, medium, or hard', desc: 'Every to-do used to ask how hard it was, and a hard hour counted as 1.3 hours. Those numbers were mine, not from a study. Runa goes by time now: how long something is, when it’s due, and how much room you have.' },
        ],
      },
      {
        title: 'What testers changed',
        body: ['Ten people are testing Runa in TestFlight. Here are two things that changed because of their feedback.'],
        decisions: [
          { title: 'A spoken list stays a list', desc: 'On older iPhones, people used the keyboard’s microphone, and everything they said arrived as one line. If one thing had a time, the whole list became a single appointment. Now Runa notices the list and splits it.' },
          { title: 'You can pick your own time', desc: 'Right after you add something, Runa offers the free times it found. Now you can also set the exact day and time yourself.' },
        ],
      },
      {
        title: 'Where AI fits',
        body: [
          'Runa’s times and numbers come from plain rules. On iPhones that support it, Apple’s on device model helps with small reading jobs, like a to-do the rules didn’t understand. Anything it touched is marked, and you can fix it in one tap.',
          'I’m still experimenting with what else on device AI can do well. Whatever it ends up doing, the same rule applies: Runa suggests, and you decide.',
        ],
      },
      {
        title: 'What I don’t know yet',
        body: [
          'Ten people is enough to show me what’s confusing. I don’t know yet if they’ll still be using Runa in a few months, or if it helps them get more done.',
        ],
      },
    ],
    stack: ['Swift', 'SwiftUI', 'Claude'],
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
];
Object.assign(window, { WORK });
