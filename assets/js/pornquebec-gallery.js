(function () {
  'use strict';

  var gallery = document.querySelector('[data-pq-gallery]');
  if (!gallery) return;
  var stage = gallery.querySelector('[data-pq-stage]');
  var image = gallery.querySelector('[data-pq-current]');
  var caption = gallery.querySelector('[data-pq-caption]');
  var counter = gallery.querySelector('[data-pq-count]');
  var thumbsContainer = gallery.querySelector('.pq-carousel__thumbs');
  var previous = gallery.querySelector('[data-pq-previous]');
  var next = gallery.querySelector('[data-pq-next]');
  var lightbox = document.querySelector('[data-pq-lightbox]');
  var lightboxImage = lightbox && lightbox.querySelector('[data-pq-lightbox-image]');
  var lightboxStage = lightbox && lightbox.querySelector('[data-pq-lightbox-stage]');
  var lightboxCaption = lightbox && lightbox.querySelector('[data-pq-lightbox-caption]');
  var lightboxClose = lightbox && lightbox.querySelector('[data-pq-lightbox-close]');
  var lightboxPrevious = lightbox && lightbox.querySelector('[data-pq-lightbox-previous]');
  var lightboxNext = lightbox && lightbox.querySelector('[data-pq-lightbox-next]');
  var thumbs = Array.from(gallery.querySelectorAll('[data-pq-slide]'));
  var active = 0;
  var touchStart = null;

  if (!stage || !image || !caption || !counter || !thumbsContainer || !previous || !next || !thumbs.length) return;

  function show(index, focusThumb, scrollThumb) {
    active = (index + thumbs.length) % thumbs.length;
    var thumb = thumbs[active];
    image.src = thumb.getAttribute('data-src');
    image.alt = thumb.getAttribute('data-alt') || '';
    image.width = Number(thumb.getAttribute('data-width')) || 1200;
    image.height = Number(thumb.getAttribute('data-height')) || 800;
    image.classList.toggle('is-fullpage', thumb.hasAttribute('data-fullpage'));
    image.setAttribute('aria-label', 'Open full-screen view: ' + (thumb.getAttribute('data-alt') || 'selected screenshot'));
    caption.textContent = thumb.getAttribute('data-caption') || '';
    counter.textContent = String(active + 1).padStart(2, '0') + ' / ' + String(thumbs.length).padStart(2, '0');
    stage.scrollTop = 0;
    if (lightbox && lightbox.open) renderLightbox();

    thumbs.forEach(function (button, index) {
      var isActive = index === active;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });

    if (focusThumb) thumb.focus();
    if (scrollThumb !== false) {
      thumb.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'nearest',
        inline: 'center'
      });
    }
  }

  function renderLightbox() {
    if (!lightbox || !lightboxImage || !lightboxCaption) return;
    var thumb = thumbs[active];
    lightboxImage.src = thumb.getAttribute('data-src');
    lightboxImage.alt = thumb.getAttribute('data-alt') || '';
    lightboxImage.width = Number(thumb.getAttribute('data-width')) || 1200;
    lightboxImage.height = Number(thumb.getAttribute('data-height')) || 800;
    lightboxImage.classList.toggle('is-fullpage', thumb.hasAttribute('data-fullpage'));
    lightboxCaption.textContent = caption.textContent;
    if (lightboxStage) lightboxStage.scrollTop = 0;
  }

  function openLightbox() {
    if (!lightbox || typeof lightbox.showModal !== 'function') return;
    renderLightbox();
    lightbox.showModal();
    lightboxClose.focus();
  }

  previous.addEventListener('click', function () { show(active - 1, false); });
  next.addEventListener('click', function () { show(active + 1, false); });
  thumbs.forEach(function (thumb, index) {
    thumb.addEventListener('click', function () { show(index, false); });
    thumb.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        show(active + (event.key === 'ArrowRight' ? 1 : -1), true);
      } else if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault();
        show(event.key === 'Home' ? 0 : thumbs.length - 1, true);
      }
    });
  });

  stage.addEventListener('touchstart', function (event) {
    if (event.touches.length === 1) touchStart = { x: event.touches[0].clientX, y: event.touches[0].clientY };
  }, { passive: true });
  stage.addEventListener('touchend', function (event) {
    if (touchStart === null) return;
    var distanceX = event.changedTouches[0].clientX - touchStart.x;
    var distanceY = event.changedTouches[0].clientY - touchStart.y;
    if (Math.abs(distanceX) > 45 && Math.abs(distanceX) > Math.abs(distanceY)) show(active + (distanceX < 0 ? 1 : -1), false);
    touchStart = null;
  }, { passive: true });

  image.addEventListener('click', openLightbox);
  image.addEventListener('keydown', function (event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openLightbox();
    }
  });

  if (lightbox && lightboxClose && lightboxPrevious && lightboxNext) {
    lightboxClose.addEventListener('click', function () { lightbox.close(); });
    lightboxPrevious.addEventListener('click', function () { show(active - 1, false, false); });
    lightboxNext.addEventListener('click', function () { show(active + 1, false, false); });
    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox) lightbox.close();
    });
    lightbox.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowLeft') show(active - 1, false, false);
      if (event.key === 'ArrowRight') show(active + 1, false, false);
    });
    lightbox.addEventListener('close', function () { image.focus(); });
  }

  gallery.addEventListener('keydown', function (event) {
    if (event.target.closest('[data-pq-slide]')) return;
    if (event.key === 'ArrowLeft') show(active - 1, false);
    if (event.key === 'ArrowRight') show(active + 1, false);
  });

  previous.hidden = false;
  next.hidden = false;
  counter.hidden = false;
  thumbsContainer.hidden = false;
  thumbs.forEach(function (thumb) { thumb.hidden = false; });
  show(0, false);
})();
