/* GWIGL charter: browser-native interactions. No framework or build step. */
(() => {
  'use strict';

  function init() {
    const form = document.getElementById('gwigl-pledge-form');
    const toast = document.getElementById('gwigl-toast');
    let toastTimer;

    function showToast(name) {
      if (!toast) return;
      toast.querySelector('[data-toast-message]').textContent = name + ' has joined the Golden Wingers.';
      toast.hidden = false;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { toast.hidden = true; }, 4000);
    }

    if (toast) {
      toast.querySelector('[data-dismiss-toast]').addEventListener('click', () => {
        clearTimeout(toastTimer);
        toast.hidden = true;
      });
      try {
        const name = sessionStorage.getItem('gwigl-ratified-name');
        sessionStorage.removeItem('gwigl-ratified-name');
        if (name) showToast(name);
      } catch (_) {
        // The form also works when the browser blocks session storage.
      }
    }

    if (!form) return;
    const nameInput = document.getElementById('gwigl-being-name');
    const eraInput = document.getElementById('gwigl-origin-era');
    const nameError = document.getElementById('gwigl-name-error');
    const checks = [...form.querySelectorAll('[data-pledge]')];
    const kinds = [...form.querySelectorAll('[data-kind]')];
    const energy = document.getElementById('gwigl-energy');
    const submit = document.getElementById('gwigl-ratify');
    const previewName = document.getElementById('gwigl-preview-name');
    const previewEra = document.getElementById('gwigl-preview-era');
    const previewKinds = document.getElementById('gwigl-preview-kinds');
    const previewCount = document.getElementById('gwigl-preview-count');
    const badgeTemplate = previewKinds.firstElementChild.cloneNode(true);
    const overlay = document.getElementById('gwigl-confirmation');
    const dialog = overlay.querySelector('[role="dialog"]');
    const shell = document.getElementById('gwigl-page-shell');
    let previousFocus;

    function syncPreview() {
      previewName.textContent = nameInput.value || 'Your name';
      previewName.classList.toggle('gwigl-energy-on', energy.getAttribute('aria-checked') === 'true');
      previewEra.textContent = eraInput.value;
      const selected = kinds.filter(button => button.getAttribute('aria-pressed') === 'true');
      previewKinds.replaceChildren(...selected.map(button => {
        const badge = badgeTemplate.cloneNode(true);
        badge.textContent = button.dataset.kind;
        return badge;
      }));
      const count = checks.filter(input => input.checked).length;
      previewCount.textContent = count + ' of 3 pledges taken';
      submit.disabled = count !== checks.length;
    }

    function closeDialog() {
      overlay.hidden = true;
      shell.inert = false;
      shell.removeAttribute('aria-hidden');
      document.body.classList.remove('gwigl-dialog-open');
      if (previousFocus) previousFocus.focus();
    }

    function openDialog() {
      previousFocus = document.activeElement;
      document.getElementById('gwigl-confirm-name').textContent = nameInput.value.trim();
      overlay.hidden = false;
      shell.inert = true;
      shell.setAttribute('aria-hidden', 'true');
      document.body.classList.add('gwigl-dialog-open');
      dialog.querySelector('button').focus();
    }

    nameInput.addEventListener('input', () => {
      if (nameInput.value.trim()) {
        nameError.hidden = true;
        nameInput.removeAttribute('aria-invalid');
      }
      syncPreview();
    });
    eraInput.addEventListener('change', syncPreview);
    checks.forEach(input => input.addEventListener('change', syncPreview));
    kinds.forEach(button => button.addEventListener('click', () => {
      button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
      syncPreview();
    }));
    energy.addEventListener('click', () => {
      energy.setAttribute('aria-checked', String(energy.getAttribute('aria-checked') !== 'true'));
      syncPreview();
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (checks.some(input => !input.checked)) {
        checks.find(input => !input.checked).focus();
        return;
      }
      if (!nameInput.value.trim()) {
        nameError.hidden = false;
        nameInput.setAttribute('aria-invalid', 'true');
        nameInput.focus();
        return;
      }
      nameError.hidden = true;
      nameInput.removeAttribute('aria-invalid');
      openDialog();
    });
    overlay.querySelectorAll('[data-close-dialog]').forEach(button => button.addEventListener('click', closeDialog));
    overlay.addEventListener('click', event => {
      if (event.target === overlay) closeDialog();
    });
    overlay.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeDialog();
      }
      if (event.key === 'Tab') {
        const buttons = [...dialog.querySelectorAll('button:not(:disabled), a[href], [tabindex="0"]')];
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault(); last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault(); first.focus();
        }
      }
    });
    document.getElementById('gwigl-onward').addEventListener('click', () => {
      const name = nameInput.value.trim();
      const charterURL = document.querySelector('[data-charter-link]').href;
      try {
        sessionStorage.setItem('gwigl-ratified-name', name);
      } catch (_) {
        closeDialog();
        showToast(name);
        setTimeout(() => window.location.assign(charterURL), 4000);
        return;
      }
      // This actual page link is rewritten along with other links during HTML import.
      window.location.assign(charterURL);
    });
    window.addEventListener('pageshow', () => {
      if (!overlay.hidden) closeDialog();
      syncPreview();
    });
    syncPreview();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
