// Basic category styles also apply to matching elements added after page load.
const script = document.currentScript;
function start() {
  if (window.PolishUI || window.__POLISH_UI__ || document.body.matches('[data-polish="off"],[data-polish="false"]')) return;
  const sheet = document.createElement('style');
  if (script?.nonce) sheet.nonce = script.nonce;
  const skip = ':not([data-polish="off"],[data-polish="off"] *)';
  sheet.textContent = 'body :is(' + selector + ')' + skip + ' { ' + style + ' }';
  document.head.append(sheet);
  window.PolishUI = {
    version: '5.0.0-alpha',
    type: category,
    compare(original = true) { sheet.disabled = !!original; },
    destroy() { sheet.remove(); delete window.PolishUI; }
  };
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once:true});
else start();
