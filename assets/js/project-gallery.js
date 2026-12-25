/* Shared Daphne-style carousel and accessible fullscreen viewer for project screenshots. */
(() => {
  const roots = document.querySelectorAll('[data-project-gallery]');
  roots.forEach((root, galleryNumber) => {
    const slides = [];
    const addSlide = (item) => {
      if (!item.src || slides.some((slide) => slide.src === item.src)) return;
      slides.push({
        src: item.src,
        alt: item.alt || item.caption || `Project screenshot ${slides.length + 1}`,
        caption: item.caption || item.alt || `Project screenshot ${slides.length + 1}`,
        fullpage: Boolean(item.fullpage),
        width: item.width || '',
        height: item.height || ''
      });
    };

    if (root.matches('[data-pq-gallery]')) {
      root.querySelectorAll('[data-pq-slide]').forEach((button) => addSlide({
        src: button.dataset.src,
        alt: button.dataset.alt,
        caption: button.dataset.caption,
        fullpage: button.hasAttribute('data-fullpage'),
        width: button.dataset.width,
        height: button.dataset.height
      }));
    } else if (root.matches('[data-gallery]')) {
      root.querySelectorAll('.gallery-thumb').forEach((button) => addSlide({
        src: button.dataset.full,
        alt: button.querySelector('img')?.alt,
        caption: button.dataset.caption
      }));
    } else {
      root.querySelectorAll('img').forEach((img) => {
        if (img.closest('.gallery-thumbs,.lightbox,[hidden]')) return;
        const figure = img.closest('figure');
        const caption = figure?.querySelector('figcaption')?.textContent?.replace(/\s+/g, ' ').trim();
        const width = img.getAttribute('width');
        const height = img.getAttribute('height');
        addSlide({ src: img.currentSrc || img.getAttribute('src'), alt: img.alt, caption, width, height,
          fullpage: /full[- ]?page|full homepage|full capture/i.test(`${caption || ''} ${img.alt || ''} ${img.getAttribute('src') || ''}`) });
      });
    }
    if (!slides.length) return;

    const introSelector = ':scope > .case-gallery__head, :scope > .dj-nito-gallery__heading, :scope > .lunaya-gallery__heading';
    const intro = root.querySelector(introSelector)?.cloneNode(true) || null;
    const slug = root.id || `project-gallery-${galleryNumber + 1}`;
    root.classList.add('project-gallery');
    if (root.getAttribute('data-gallery-display') === 'natural') root.classList.add('project-gallery--natural');
    root.replaceChildren();
    if (intro) root.append(intro);

    const stage = document.createElement('figure');
    stage.className = 'project-gallery__stage';
    stage.setAttribute('aria-label', 'Project screenshot carousel');
    const image = document.createElement('img');
    image.alt = '';
    image.decoding = 'async';
    image.loading = 'eager';
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'project-gallery__image-open';
    open.setAttribute('aria-label', 'Open current screenshot full screen');
    open.append(image);
    stage.append(open);

    const previous = document.createElement('button');
    previous.type = 'button';
    previous.className = 'project-gallery__arrow project-gallery__arrow--previous';
    previous.setAttribute('aria-label', 'Previous image');
    previous.textContent = '‹';
    const next = document.createElement('button');
    next.type = 'button';
    next.className = 'project-gallery__arrow project-gallery__arrow--next';
    next.setAttribute('aria-label', 'Next image');
    next.textContent = '›';
    const counter = document.createElement('span');
    counter.className = 'project-gallery__count';
    counter.setAttribute('aria-live', 'polite');
    const hint = document.createElement('span');
    hint.className = 'project-gallery__zoom-hint';
    hint.setAttribute('aria-hidden', 'true');
    hint.textContent = 'Click to enlarge';
    stage.append(previous, next, counter, hint);
    root.append(stage);

    const caption = document.createElement('p');
    caption.className = 'project-gallery__caption';
    caption.setAttribute('aria-live', 'polite');
    root.append(caption);

    const thumbs = document.createElement('div');
    thumbs.className = 'project-gallery__thumbs';
    thumbs.setAttribute('role', 'group');
    thumbs.setAttribute('aria-label', 'Choose a project screenshot');
    const thumbButtons = slides.map((slide, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'project-gallery__thumb';
      button.setAttribute('aria-label', `Show image ${index + 1}: ${slide.caption}`);
      const thumb = document.createElement('img');
      thumb.src = slide.src;
      thumb.alt = '';
      thumb.loading = 'lazy';
      thumb.decoding = 'async';
      button.append(thumb);
      button.addEventListener('click', () => show(index));
      thumbs.append(button);
      return button;
    });
    if (slides.length > 1) root.append(thumbs);

    const dialog = document.createElement('dialog');
    dialog.className = 'project-gallery__lightbox';
    dialog.setAttribute('aria-label', 'Project screenshot viewer');
    const viewer = document.createElement('div');
    viewer.className = 'project-gallery__lightbox-stage';
    const viewerImage = document.createElement('img');
    viewerImage.alt = '';
    viewerImage.decoding = 'async';
    viewer.append(viewerImage);
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'project-gallery__lightbox-close';
    close.setAttribute('aria-label', 'Close image viewer');
    close.textContent = '×';
    const lightPrevious = document.createElement('button');
    lightPrevious.type = 'button';
    lightPrevious.className = 'project-gallery__lightbox-arrow project-gallery__lightbox-arrow--previous';
    lightPrevious.setAttribute('aria-label', 'Previous image');
    lightPrevious.textContent = '‹';
    const lightNext = document.createElement('button');
    lightNext.type = 'button';
    lightNext.className = 'project-gallery__lightbox-arrow project-gallery__lightbox-arrow--next';
    lightNext.setAttribute('aria-label', 'Next image');
    lightNext.textContent = '›';
    const lightCaption = document.createElement('p');
    lightCaption.className = 'project-gallery__lightbox-caption';
    lightCaption.setAttribute('aria-live', 'polite');
    dialog.append(viewer, close, lightPrevious, lightNext, lightCaption);
    root.append(dialog);

    let current = 0;
    const show = (index) => {
      current = (index + slides.length) % slides.length;
      const slide = slides[current];
      image.src = slide.src;
      image.alt = slide.alt;
      image.classList.toggle('is-fullpage', slide.fullpage);
      image.setAttribute('aria-label', `Open full-screen image: ${slide.caption}`);
      image.title = 'Open full screen';
      open.setAttribute('aria-label', `Open full-screen image: ${slide.caption}`);
      counter.textContent = `${String(current + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
      counter.hidden = slides.length < 2;
      caption.textContent = slide.caption;
      thumbButtons.forEach((button, i) => {
        button.classList.toggle('is-active', i === current);
        button.setAttribute('aria-current', i === current ? 'true' : 'false');
      });
      // Scroll only the thumbnail strip: scrollIntoView would also move the page, skipping the case-study intro on load.
      if (thumbButtons[current]) {
        const strip = thumbs.getBoundingClientRect();
        const thumb = thumbButtons[current].getBoundingClientRect();
        const offset = thumb.left < strip.left ? thumb.left - strip.left : Math.max(0, thumb.right - strip.right);
        if (offset) thumbs.scrollBy({ left: offset, behavior: 'smooth' });
      }
      if (dialog.open) {
        viewer.scrollTop = 0;
        viewerImage.src = slide.src;
        viewerImage.alt = slide.alt;
        viewerImage.classList.toggle('is-fullpage', slide.fullpage);
        lightCaption.textContent = slide.caption;
        lightPrevious.hidden = lightNext.hidden = slides.length < 2;
      }
    };
    const openViewer = () => {
      show(current);
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
      close.focus();
    };
    const step = (delta) => show(current + delta);
    previous.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    lightPrevious.addEventListener('click', () => step(-1));
    lightNext.addEventListener('click', () => step(1));
    open.addEventListener('click', openViewer);
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => open.focus());
    root.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') { event.preventDefault(); step(-1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); step(1); }
    });
    let startX = 0;
    let suppressTapUntil = 0;
    stage.addEventListener('touchstart', (event) => { startX = event.changedTouches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', (event) => {
      const delta = event.changedTouches[0].clientX - startX;
      if (Math.abs(delta) > 45) {
        suppressTapUntil = Date.now() + 500;
        step(delta < 0 ? 1 : -1);
      }
    }, { passive: true });
    open.addEventListener('click', (event) => {
      if (Date.now() < suppressTapUntil) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }, true);
    show(0);
  });
})();
