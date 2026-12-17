(() => {
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  const page = new URL(document.querySelector('link[rel="canonical"]').href).pathname;
  function count(event) {
    fetch('/.netlify/functions/pocitadlo', {
      method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer',
      keepalive: true, body: event + ' ' + page
    }).catch(() => {});
  }
  if (document.visibilityState === 'visible') count('strana');
  else document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') count('strana');
  }, { once: true });
  document.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || !event.isTrusted) return;
    if (link.protocol === 'tel:') count('telefon');
    if (link.protocol === 'mailto:') count('email');
  });
  document.addEventListener('submit', event => {
    if (event.isTrusted && event.target.name === 'kontakt') count('pokus');
  });
})();
