(() => {
  const hero = document.querySelector('.home-hero');
  const homeGallery = hero?.parentElement.querySelector('.gallery');
  if (homeGallery) {
    const columns = [...homeGallery.querySelectorAll('.gallery-column')];
    const homeArtworks = columns
      .flatMap(column => [...column.querySelectorAll('[data-gallery-item]')])
      .sort((a, b) => Number(a.dataset.order) - Number(b.dataset.order));
    for (let index = homeArtworks.length - 1; index > 0; index -= 1) {
      const randomIndex = Math.floor(Math.random() * (index + 1));
      [homeArtworks[index], homeArtworks[randomIndex]] = [homeArtworks[randomIndex], homeArtworks[index]];
    }
    columns.forEach(column => column.replaceChildren());
    const columnLimit = Math.floor(homeArtworks.length / columns.length);
    const extraColumnCount = homeArtworks.length % columns.length;
    const columnLimits = columns.map(() => columnLimit);
    const extraColumnOrder = columns.map((_, index) => index);
    for (let index = extraColumnOrder.length - 1; index > 0; index -= 1) {
      const randomIndex = Math.floor(Math.random() * (index + 1));
      [extraColumnOrder[index], extraColumnOrder[randomIndex]] = [extraColumnOrder[randomIndex], extraColumnOrder[index]];
    }
    extraColumnOrder.slice(0, extraColumnCount).forEach(index => { columnLimits[index] += 1; });
    const columnContents = columns.map(() => []);
    const columnHeights = columns.map(() => 0);
    const columnWidth = columns[0]?.getBoundingClientRect().width || 1;

    homeArtworks.forEach((artwork, index) => {
      const availableColumns = columns
        .map((_, columnIndex) => columnIndex)
        .filter(columnIndex => columnContents[columnIndex].length < columnLimits[columnIndex]);
      const shortestHeight = Math.min(...availableColumns.map(columnIndex => columnHeights[columnIndex]));
      const shortestColumns = availableColumns.filter(columnIndex => columnHeights[columnIndex] <= shortestHeight + 0.5);
      const columnIndex = shortestColumns[Math.floor(Math.random() * shortestColumns.length)];
      columnContents[columnIndex].push(artwork);
      const image = artwork.querySelector('img');
      const imageWidth = Number(image?.getAttribute('width')) || 1;
      const imageHeight = Number(image?.getAttribute('height')) || 1;
      columnHeights[columnIndex] += (imageHeight / imageWidth) * columnWidth + 16;

      artwork.dataset.order = String(index);
      columns[columnIndex].append(artwork);
      if (image) image.loading = index < 4 ? 'eager' : 'lazy';
    });
  }

  if (hero && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let framePending = false;
    const moveBackground = () => {
      hero.style.setProperty('--hero-shift', `${window.scrollY * 0.35}px`);
      framePending = false;
    };
    window.addEventListener('scroll', () => {
      if (!framePending) {
        framePending = true;
        window.requestAnimationFrame(moveBackground);
      }
    }, { passive: true });
    moveBackground();
  }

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

      if (hero) {
        const header = document.querySelector('.site-header');
        const divider = document.querySelector('.gallery-divider');
        const navRect = categoryNav.getBoundingClientRect();
        const headerBottom = header.getBoundingClientRect().bottom + window.scrollY;
        const navTargetTop = headerBottom + 36;
        const dividerRect = divider.getBoundingClientRect();
        const dividerTargetTop = navTargetTop + navRect.height + 40;
        document.body.classList.add('is-transitioning');

        if (typeof categoryNav.animate === 'function' && divider) {
          const options = { duration: 850, easing: 'cubic-bezier(.2,.75,.25,1)', fill: 'forwards' };
          const animations = [
            categoryNav.animate([
              { transform: 'translateY(0)' },
              { transform: `translateY(${navTargetTop - navRect.top}px)` }
            ], options),
            divider.animate([
              { transform: 'translateY(0)' },
              { transform: `translateY(${dividerTargetTop - dividerRect.top}px)` }
            ], options)
          ];
          await Promise.all(animations.map(animation => animation.finished.catch(() => {})));
        } else {
          await new Promise(resolve => window.setTimeout(resolve, 850));
        }
      }
      window.location.assign(destination.href);
    });
  }

  const homeLink = document.querySelector('.category-page')
    ? document.querySelector('.site-header a[aria-label="Piet Kerstens: home"]')
    : null;
  if (homeLink) {
    homeLink.addEventListener('click', async event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      event.preventDefault();

      const gallery = document.querySelector('.gallery');
      const categoryPage = document.querySelector('.category-page');
      const categoryNav = document.querySelector('.category-links');
      const divider = document.querySelector('.gallery-divider');
      gallery?.classList.add('is-fading');
      categoryPage?.classList.add('is-fading');
      await new Promise(resolve => window.setTimeout(resolve, 300));

      const navRect = categoryNav.getBoundingClientRect();
      const dividerRect = divider.getBoundingClientRect();
      const navTargetTop = window.innerHeight - 210;
      const dividerTargetTop = navTargetTop + navRect.height + 56;
      document.body.classList.add('is-returning');

      if (typeof categoryNav.animate === 'function' && divider) {
        const options = { duration: 850, easing: 'cubic-bezier(.2,.75,.25,1)', fill: 'forwards' };
        const animations = [
          categoryNav.animate([
            { transform: 'translateY(0)' },
            { transform: `translateY(${navTargetTop - navRect.top}px)` }
          ], options),
          divider.animate([
            { transform: 'translateY(0)' },
            { transform: `translateY(${dividerTargetTop - dividerRect.top}px)` }
          ], options)
        ];
        await Promise.all(animations.map(animation => animation.finished.catch(() => {})));
      } else {
        await new Promise(resolve => window.setTimeout(resolve, 850));
      }
      window.location.assign(homeLink.href);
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
    details.textContent = item.dataset.description || 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.';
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
