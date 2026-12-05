'use strict';
(() => {
  const q = s => document.querySelector(s);
  const helper = q('[data-ticket-helper]');
  if (!helper) return;
  const {cents,euro} = window.BWPrijzen;
  const fields = [q('[data-count="dag"]'),q('[data-count="kinderen"]')];
  const prices = [cents(window.BW?.prijzen?.dag) ?? 500,cents(window.BW?.prijzen?.kinderen) ?? 0];
  const fee = cents(window.BW?.transactieKost) ?? 40;
  const output = q('[data-ticket-med]');
  const copy = q('[data-copy-med]');
  const copyStatus = q('[data-copy-status]');
  let message = '';
  function update() {
    const values = fields.map(field => field.value === '' && !field.validity.badInput ? 0 : field.valueAsNumber);
    if (!values.every(n => Number.isInteger(n) && n >= 0 && n <= 999)) {
      q('[data-ticket-som]').textContent = 'Ongeldig aantal';
      q('[data-ticket-aantal]').textContent = 'Kies een heel getal van 0 tot 999.';
      message = '';
    } else {
      const n = values[0] + values[1];
      q('[data-ticket-som]').textContent = euro(values[0]*prices[0] + values[1]*prices[1] + (values[0] > 0 ? fee : 0));
      q('[data-ticket-aantal]').textContent = n + (n === 1 ? ' persoon' : ' personen');
      message = n ? 'bw 27_' + n + 'personen' : '';
    }
    output.textContent = message || 'Vul je aantallen in';
    copy.disabled = !message;
    copyStatus.textContent = '';
  }
  for (const field of fields) field.addEventListener('input',update);
  copy.addEventListener('click',async () => {
    if (!message) return;
    try {
      await navigator.clipboard.writeText(message);
      copyStatus.textContent = 'Melding gekopieerd.';
    } catch {
      const selection = window.getSelection();
      if (selection) {
        const range = document.createRange();
        range.selectNodeContents(output);
        selection.removeAllRanges();
        selection.addRange(range);
      }
      copyStatus.textContent = 'Selecteer en kopieer de melding hierboven.';
    }
  });
  update();
  helper.hidden = false;
})();
