/* The menu at the top and the links at the bottom. The home page and the
   case study pages both read from here, so they always match. */
const SITE_NAV = [['work', 'Case studies', 'Work'], ['about', 'About'], ['currently', 'Currently'], ['contact', 'Contact']]; // the third one is a shorter label for phones
const CONTACT_EMAIL = 'raphealsuberusca@gmail.com';
const SITE_LINKS = [
  ['Email', 'mailto:' + CONTACT_EMAIL],
  ['LinkedIn', 'https://www.linkedin.com/in/raphealsuber/'],
  ['GitHub', 'https://github.com/manyworldss'],
  ['Resume', 'assets/Rapheal-Suber-Resume.pdf'],
];
/* The little console from the browser tab. In the header it's the way home. */
const SITE_ICON = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="5" fill="#2447d8"/><path d="M7 7h18v12H7z" fill="#dbe6ff"/><path d="M8 25h6m-3-3v6m9-3h4" stroke="#ffcf3f" stroke-width="2"/></svg>';
const SITE_SIGNATURE = '© 2026 Rapheal Suber. Designed and built by me.';
Object.assign(window, { SITE_NAV, SITE_LINKS, SITE_ICON, SITE_SIGNATURE, CONTACT_EMAIL });
