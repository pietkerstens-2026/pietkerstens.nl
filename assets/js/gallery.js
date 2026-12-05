(() => {
  document.querySelectorAll('.portfolio-project-toggle').forEach(button => {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    button.addEventListener('click', () => {
      button.setAttribute('aria-expanded', String(panel.hidden));
      panel.hidden = !panel.hidden;
    });
  });

  document.querySelectorAll('.painting-grid').forEach(paintingGrid => {
    paintingGrid.addEventListener('wheel', event => {
      if (!event.cancelable || event.ctrlKey || event.shiftKey) return;

      const mode = event.deltaMode;
      const verticalDelta = event.deltaY;
      if (Math.abs(verticalDelta) <= Math.abs(event.deltaX)) return;

      const scale = mode === 1 ? 16 : mode === 2 ? paintingGrid.clientWidth : 1;
      const maxScroll = paintingGrid.scrollWidth - paintingGrid.clientWidth;
      const nextScroll = Math.max(0, Math.min(maxScroll, paintingGrid.scrollLeft + verticalDelta * scale));
      if (Math.abs(nextScroll - paintingGrid.scrollLeft) < 1) return;

      event.preventDefault();
      paintingGrid.scrollLeft = nextScroll;
    }, { passive: false });
  });

  const categoryNav = document.querySelector('.category-links');
  if (categoryNav) {
    categoryNav.addEventListener('click', async event => {
      const link = event.target.closest('a');
      if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
      const destination = new URL(link.href, window.location.href);
      if (destination.origin !== window.location.origin || !/\/(kunst|architectuur)\/?$/.test(destination.pathname)) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      event.preventDefault();
      const gallery = document.querySelector('.gallery');
      const categoryPage = document.querySelector('.category-page');
      gallery?.classList.add('is-fading');
      categoryPage?.classList.add('is-fading');
      await new Promise(resolve => window.setTimeout(resolve, 300));

      window.location.assign(destination.href);
    });
  }

  const dialog = document.querySelector('.lightbox');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const items = [...document.querySelectorAll('[data-gallery-item]')]
    .sort((a, b) => Number(a.dataset.order) - Number(b.dataset.order));
  const image = dialog.querySelector('.lightbox-image');
  let current = 0;
  let opener;
  function show(index) {
    current = (index + items.length) % items.length;
    const item = items[current];
    image.src = item.dataset.image;
    image.alt = item.querySelector('img').alt;
    dialog.querySelector('#lightbox-title').textContent = item.dataset.title;
    const details = dialog.querySelector('.lightbox-description');
    details.textContent = item.dataset.description ?? '';
    const extraImages = dialog.querySelector('.lightbox-extra-images');
    const extraContent = item.querySelector('.artwork-extra-images');
    extraImages.replaceChildren(...[...(extraContent?.children || [])].map(element => element.cloneNode(true)));
  }
  items.forEach((item, index) => item.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = item;
    show(index);
    dialog.showModal();
  }));
  dialog.querySelector('.lightbox-close').addEventListener('click', () => dialog.close());
  dialog.querySelector('.lightbox-previous').addEventListener('click', () => show(current - 1));
  dialog.querySelector('.lightbox-next').addEventListener('click', () => show(current + 1));
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(current + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  dialog.addEventListener('close', () => opener?.focus());
})();
