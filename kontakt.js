(() => {
  const form = document.querySelector('form.contact-form');
  if (!form) return;
  if (form.hasAttribute('data-odhad')) {
    form.addEventListener('formdata', ({formData}) => {
      formData.set('zprava', 'Žádost o odhad ceny zdarma\n' + formData.get('zprava'));
    });
  }

  // Zachovat nativní odeslání i možnost opakování po chybě nebo návratu.
  let pending = false;
  window.addEventListener('pageshow', () => { pending = false; });
  form.addEventListener('submit', event => {
    if (pending) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    pending = true;
    setTimeout(() => { pending = false; }, 2500);
  });
})();
