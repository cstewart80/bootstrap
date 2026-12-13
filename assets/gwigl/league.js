const byId = (name) => document.getElementById('gwigl-' + name);
const key = 'gwigl-ratified-name';
const form = byId('pledge-form');
if (form) {
  const name = byId('being-name'),
    era = byId('origin-era'),
    energy = byId('energy'),
    error = byId('name-error');
  const vows = [...form.querySelectorAll('[data-pledge]')];
  const kinds = [...form.querySelectorAll('[data-kind]')];
  const dialog = byId('confirmation');
  const pledgeError = byId('pledge-error');
  let attempted = false;
  function update() {
    const taken = vows.filter((v) => v.checked).length;
    const missing = vows.length - taken;
    pledgeError.hidden = !attempted || !missing;
    if (!pledgeError.hidden) {
      pledgeError.textContent = missing === 1
        ? 'Check the last pledge to join the League.'
        : 'Check all three pledges to join the League. ' + missing + ' remaining.';
    }
    for (const vow of vows) {
      if (attempted && !vow.checked) {
        vow.setAttribute('aria-invalid', 'true');
        vow.setAttribute('aria-describedby', 'gwigl-pledge-error');
      } else {
        vow.removeAttribute('aria-invalid');
        vow.removeAttribute('aria-describedby');
      }
    }
    byId('preview-name').textContent = name.value.trim() || 'Your name';
    byId('preview-name').classList.toggle(
      'gwigl-glow',
      energy.getAttribute('aria-checked') === 'true',
    );
    byId('preview-era').textContent = era.value;
    byId('preview-kinds').replaceChildren(
      ...kinds
        .filter((k) => k.getAttribute('aria-pressed') === 'true')
        .map((k) => {
          const badge = document.createElement('span');
          badge.className = 'gwigl-badge';
          badge.textContent = k.dataset.kind;
          return badge;
        }),
    );
    const count = taken + ' of ' + vows.length + ' pledges taken';
    if (byId('preview-count').textContent !== count)
      byId('preview-count').textContent = count;
    if (name.value.trim()) {
      error.hidden = true;
      name.removeAttribute('aria-invalid');
    }
  }
  for (const b of [...kinds, energy])
    b.addEventListener('click', () => {
      const attr = b === energy ? 'aria-checked' : 'aria-pressed';
      b.setAttribute(attr, String(b.getAttribute(attr) !== 'true'));
      update();
    });
  form.addEventListener('input', update);
  window.addEventListener('pageshow', update);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    attempted = true;
    update();
    if (!name.value.trim()) {
      error.hidden = false;
      name.setAttribute('aria-invalid', 'true');
      name.focus();
      return;
    }
    const unchecked = vows.find(v => !v.checked);
    if (unchecked) {
      unchecked.focus();
      return;
    }
    if (!form.reportValidity()) return;
    byId('confirm-name').textContent = name.value.trim();
    dialog.showModal();
  });
  dialog
    .querySelectorAll('[data-close-dialog]')
    .forEach((b) => b.addEventListener('click', () => dialog.close()));
  byId('onward').addEventListener('click', () => {
    try {
      sessionStorage.setItem(key, byId('confirm-name').textContent);
    } catch {}
    dialog.close();
  });
  update();
} else {
  const toast = byId('toast');
  let name;
  try {
    name = sessionStorage.getItem(key);
    sessionStorage.removeItem(key);
  } catch {}
  if (name && toast) {
    toast.querySelector('[data-toast-message]').textContent =
      name + ' has joined the Golden Wingers.';
    toast.hidden = false;
    const hide = () => (toast.hidden = true);
    toast.querySelector('button').addEventListener('click', hide);
    setTimeout(hide, 4000);
  }
}
