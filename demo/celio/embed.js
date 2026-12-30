// Inside the case study (celio.html) there's only the card. The page has the buttons and plays the sound. It says which
// language, whether the voice is on, and where it is, and the words and the plate here follow along.
if (Celio.embed) {
  const { S, audio, speak, hush, speakIn, talking } = Celio;
  addEventListener('message', ({ source, data }) => {
    if (source !== parent || !data?.celio) return;
    const { lang, on, at, dark } = data.celio;
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    if (lang !== S.lang) { if (talking()) hush(); speakIn(lang); }
    Object.assign(audio, { from: at, since: performance.now() });
    if (on !== talking()) (on ? speak : hush)();
  });
  document.fonts.ready.then(() => parent.postMessage({ celio: 'ready' }, '*'));
}
