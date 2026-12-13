(() => {
  const screen = document.querySelector('.cabin .screen');
  if (screen) {
    const programs = [...screen.querySelectorAll('.program')];
    const cards = [...document.querySelectorAll('.reel-list button')];
    const launch = screen.querySelector('[data-stream]');
    launch.onclick = () => {
      const frame = document.createElement('iframe');
      frame.title = 'First Look Trailer';
      frame.allow = 'autoplay; fullscreen; picture-in-picture';
      frame.src = launch.dataset.stream + '?autoplay=true';
      launch.hidden = true;
      launch.parentNode.append(frame);
    };
    cards.forEach(
      (card, i) =>
        (card.onclick = () => {
          programs.forEach((program, j) => {
            if (i !== j) {
              program.querySelector('video')?.pause();
              if (!j) {
                program.querySelector('iframe')?.remove();
                launch.hidden = false;
              }
            }
            program.hidden = i !== j;
            cards[j].setAttribute('aria-pressed', String(i === j));
          });
          screen.setAttribute('aria-label', programs[i].querySelector('h2').textContent);
          screen.focus({ preventScroll: true });
          screen.scrollIntoView({
            block: 'start',
            behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
          });
        }),
    );
  }
  const form = document.querySelector('[data-contact-form]');
  if (form) {
    const status = form.querySelector('[data-contact-status]');
    const paint = () => {
      status.dataset.state = form.querySelector('[type=submit]').disabled
        ? 'pending'
        : status.textContent.startsWith('Thank you')
          ? 'success'
          : 'error';
    };
    new MutationObserver(paint).observe(status, { childList: true, subtree: true, characterData: true });
    form.addEventListener(
      'invalid',
      (e) => {
        status.textContent = e.target.labels[0].textContent + ': ' + e.target.validationMessage;
      },
      true,
    );
    form.addEventListener('input', () => {
      if (status.dataset.state === 'error') status.textContent = '';
    });
  }
})();

// Enable touch gestures before the first button click, without autoplay.
document.querySelectorAll('.gw-swiper').forEach((gallery) => {
  bootstrap.Carousel.getOrCreateInstance(gallery, { interval: false, ride: false });
});
