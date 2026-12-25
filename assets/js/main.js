(function () {
  'use strict';

  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.menu-toggle');
  var panel = document.getElementById('nav-panel');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function updateHeader() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  }

  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  var heroSurfaces = Array.prototype.slice.call(document.querySelectorAll('.hero,.page-hero'));
  var heroShowcase = document.querySelector('[data-hero-showcase]');
  if (heroShowcase) {
    var projectButtons = Array.prototype.slice.call(heroShowcase.querySelectorAll('[data-hero-project]'));
    var heroMainImage = heroShowcase.querySelector('[data-hero-main]');
    var heroMainSource = heroShowcase.querySelector('[data-hero-main-source]');
    var heroMiniImage = heroShowcase.querySelector('[data-hero-mini]');
    var heroCaption = heroShowcase.querySelector('[data-hero-caption]');
    projectButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        projectButtons.forEach(function (item) {
          var active = item === button;
          item.classList.toggle('is-active', active);
          item.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        heroMainImage.classList.add('is-changing');
        heroMiniImage.classList.add('is-changing');
        heroMainImage.src = button.dataset.mainSrc;
        if (button.dataset.mainSrcset) {
          heroMainImage.srcset = button.dataset.mainSrcset;
          if (heroMainSource) heroMainSource.srcset = button.dataset.mainSrcset;
        } else {
          heroMainImage.removeAttribute('srcset');
          if (heroMainSource) heroMainSource.removeAttribute('srcset');
        }
        heroMainImage.alt = button.dataset.mainAlt;
        heroMainImage.width = Number(button.dataset.mainWidth) || 1500;
        heroMainImage.height = Number(button.dataset.mainHeight) || 1000;
        heroMiniImage.src = button.dataset.miniSrc;
        heroMiniImage.alt = button.dataset.miniAlt;
        heroMiniImage.width = Number(button.dataset.miniWidth) || 640;
        heroMiniImage.height = Number(button.dataset.miniHeight) || 888;
        heroCaption.textContent = button.dataset.title;
        window.setTimeout(function () {
          heroMainImage.classList.remove('is-changing');
          heroMiniImage.classList.remove('is-changing');
        }, 280);
      });
    });
  }

  var heroFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (heroFinePointer && !reduced) {
    heroSurfaces.forEach(function (surface) {
      var activeTarget = null;
      var rect = null;
      var rectRefreshScheduled = false;
      function refreshRect() {
        rect = surface.getBoundingClientRect();
        rectRefreshScheduled = false;
      }
      function scheduleRectRefresh() {
        if (rectRefreshScheduled) return;
        rectRefreshScheduled = true;
        window.requestAnimationFrame(refreshRect);
      }
      surface.addEventListener('pointerenter', refreshRect);
      window.addEventListener('resize', scheduleRectRefresh, { passive: true });
      window.addEventListener('scroll', scheduleRectRefresh, { passive: true });
      surface.addEventListener('pointermove', function (event) {
        if (!rect) refreshRect();
        var x = (event.clientX - rect.left) / rect.width;
        var y = (event.clientY - rect.top) / rect.height;
        surface.style.setProperty('--hero-x', (event.clientX - rect.left) + 'px');
        surface.style.setProperty('--hero-y', (event.clientY - rect.top) + 'px');
        surface.style.setProperty('--hero-grid-x', ((.5 - x) * 10) + 'px');
        surface.style.setProperty('--hero-grid-y', ((.5 - y) * 10) + 'px');

        var target = event.target.closest('h1,p,a,button,img,.feature__tag,.meta-list');
        if (target && surface.contains(target)) {
          if (activeTarget && activeTarget !== target) activeTarget.classList.remove('is-pointer-target');
          activeTarget = target;
          activeTarget.classList.add('is-pointer-target');
        } else if (activeTarget) {
          activeTarget.classList.remove('is-pointer-target');
          activeTarget = null;
        }
      });
      surface.addEventListener('pointerleave', function () {
        surface.style.setProperty('--hero-x', '50%');
        surface.style.setProperty('--hero-y', '36%');
        surface.style.setProperty('--hero-grid-x', '0px');
        surface.style.setProperty('--hero-grid-y', '0px');
        if (activeTarget) activeTarget.classList.remove('is-pointer-target');
        activeTarget = null;
      });
    });
  }
  if (heroShowcase && heroFinePointer && !reduced) {
    var showcaseRect = null;
    var showcaseRectRefreshScheduled = false;
    function refreshShowcaseRect() {
      showcaseRect = heroShowcase.getBoundingClientRect();
      showcaseRectRefreshScheduled = false;
    }
    function scheduleShowcaseRectRefresh() {
      if (showcaseRectRefreshScheduled) return;
      showcaseRectRefreshScheduled = true;
      window.requestAnimationFrame(refreshShowcaseRect);
    }
    heroShowcase.addEventListener('pointerenter', refreshShowcaseRect);
    window.addEventListener('resize', scheduleShowcaseRectRefresh, { passive: true });
    window.addEventListener('scroll', scheduleShowcaseRectRefresh, { passive: true });
    heroShowcase.addEventListener('pointermove', function (event) {
      if (!showcaseRect) refreshShowcaseRect();
      var rect = showcaseRect;
      var x = (event.clientX - rect.left) / rect.width - .5;
      var y = (event.clientY - rect.top) / rect.height - .5;
      heroShowcase.style.setProperty('--tilt-x', (x * 5) + 'deg');
      heroShowcase.style.setProperty('--tilt-y', (-y * 5) + 'deg');
      heroShowcase.classList.add('is-tilting');
    });
    heroShowcase.addEventListener('pointerleave', function () {
      heroShowcase.style.setProperty('--tilt-x', '0deg');
      heroShowcase.style.setProperty('--tilt-y', '0deg');
      heroShowcase.classList.remove('is-tilting');
    });
  }

  function setMenu(open, returnFocus) {
    if (!toggle || !panel) return;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    panel.setAttribute('aria-hidden', open ? 'false' : 'true');
    panel.inert = !open;
    panel.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    if (open) {
      window.requestAnimationFrame(function () {
        if (toggle.getAttribute('aria-expanded') === 'true') {
          var currentLink = panel.querySelector('a[aria-current="page"]');
          var firstLink = panel.querySelector('a[href]');
          (currentLink || firstLink || toggle).focus();
        }
      });
    } else if (returnFocus) {
      toggle.focus();
    }
  }

  if (toggle && panel) {
    var menuLinks = Array.prototype.slice.call(panel.querySelectorAll('a[href]'));
    panel.setAttribute('aria-hidden', 'true');
    panel.inert = true;

    var activeDesktopLink = document.querySelector('.nav__link[aria-current="page"]');
    if (activeDesktopLink) {
      var activeHref = activeDesktopLink.getAttribute('href');
      var activeMenuLink = menuLinks.find(function (link) {
        return link.getAttribute('href') === activeHref && !link.classList.contains('btn');
      });
      if (activeMenuLink) activeMenuLink.setAttribute('aria-current', 'page');
    }

    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') !== 'true';
      setMenu(open, !open);
    });

    menuLinks.forEach(function (link) {
      link.addEventListener('click', function () { setMenu(false); });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false, true);
        return;
      }
      if (event.key !== 'Tab' || toggle.getAttribute('aria-expanded') !== 'true') return;
      var focusable = Array.prototype.slice.call(panel.querySelectorAll('a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])'));
      if (!focusable.length) {
        event.preventDefault();
        toggle.focus();
        return;
      }
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !panel.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !panel.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    });

    document.addEventListener('click', function (event) {
      if (toggle.getAttribute('aria-expanded') === 'true' && !panel.contains(event.target) && !toggle.contains(event.target)) {
        setMenu(false);
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 900 && toggle.getAttribute('aria-expanded') === 'true') setMenu(false);
    });
  }

  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  if (reduced || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    reveals.forEach(function (el) { observer.observe(el); });
  }

  var galleries = Array.prototype.slice.call(document.querySelectorAll('[data-gallery]'));
  galleries.forEach(function (gallery) {
    var thumbs = Array.prototype.slice.call(gallery.querySelectorAll('.gallery-thumb'));
    var stageImage = gallery.querySelector('[data-gallery-image]');
    var stageCaption = gallery.querySelector('[data-gallery-caption]');
    var stageCounter = gallery.querySelector('[data-gallery-counter]');
    var thumbStrip = gallery.querySelector('.gallery-thumbs');
    var lightbox = gallery.querySelector('.lightbox');
    var lightboxImage = lightbox.querySelector('[data-lightbox-image]');
    var lightboxCaption = lightbox.querySelector('[data-lightbox-caption]');
    var lightboxCounter = lightbox.querySelector('[data-lightbox-counter]');
    var stage = gallery.querySelector('[data-gallery-stage]');
    var current = 0;
    var lastFocus = null;

    function pad(n) { return n < 10 ? '0' + n : String(n); }

    function imageData(index) {
      var thumb = thumbs[index];
      var thumbImage = thumb.querySelector('img');
      return {
        src: thumb.getAttribute('data-full') || thumbImage.getAttribute('src'),
        alt: thumbImage.getAttribute('alt') || '',
        caption: thumb.getAttribute('data-caption') || ''
      };
    }

    function updateLightbox() {
      var data = imageData(current);
      lightboxImage.src = data.src;
      lightboxImage.alt = data.alt;
      lightboxCaption.textContent = data.caption;
      lightboxCounter.textContent = pad(current + 1) + ' / ' + pad(thumbs.length);
    }

    function render(index, scrollThumb) {
      if (!thumbs.length) return;
      current = (index + thumbs.length) % thumbs.length;
      var data = imageData(current);
      var thumbTarget = null;
      if (scrollThumb !== false && thumbStrip) {
        thumbTarget = thumbs[current].offsetLeft - (thumbStrip.clientWidth - thumbs[current].offsetWidth) / 2;
      }

      stageImage.src = data.src;
      stageImage.alt = data.alt;
      stageCaption.textContent = data.caption;
      stageCounter.textContent = pad(current + 1) + ' / ' + pad(thumbs.length);
      gallery.querySelector('[data-gallery-open]').setAttribute('aria-label', 'Open full screen: ' + data.caption);

      thumbs.forEach(function (thumb, i) {
        var active = i === current;
        thumb.classList.toggle('is-active', active);
        thumb.setAttribute('aria-selected', active ? 'true' : 'false');
        thumb.setAttribute('tabindex', active ? '0' : '-1');
      });

      if (!lightbox.hidden) updateLightbox();

      if (thumbTarget !== null) {
        if (thumbStrip.scrollTo) {
          thumbStrip.scrollTo({ left: thumbTarget, behavior: reduced ? 'auto' : 'smooth' });
        } else {
          thumbStrip.scrollLeft = thumbTarget;
        }
      }

      var next = thumbs[(current + 1) % thumbs.length];
      var preload = new Image();
      preload.src = next.getAttribute('data-full') || next.querySelector('img').getAttribute('src');
    }

    function openLightbox() {
      lastFocus = document.activeElement;
      updateLightbox();
      lightbox.hidden = false;
      document.body.classList.add('gallery-open');
      lightbox.querySelector('.lightbox__close').focus();
    }

    function closeLightbox() {
      if (lightbox.hidden) return;
      lightbox.hidden = true;
      document.body.classList.remove('gallery-open');
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    thumbs.forEach(function (thumb, i) {
      thumb.addEventListener('click', function () { render(i); });
      thumb.addEventListener('keydown', function (event) {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
        event.preventDefault();
        var step = event.key === 'ArrowRight' ? 1 : -1;
        var target = (i + step + thumbs.length) % thumbs.length;
        thumbs[target].focus();
        render(target);
      });
    });

    gallery.querySelector('[data-gallery-prev]').addEventListener('click', function () { render(current - 1); });
    gallery.querySelector('[data-gallery-next]').addEventListener('click', function () { render(current + 1); });
    gallery.querySelector('[data-gallery-open]').addEventListener('click', openLightbox);

    lightbox.querySelectorAll('[data-lightbox-close]').forEach(function (el) {
      el.addEventListener('click', closeLightbox);
    });
    lightbox.querySelector('[data-lightbox-prev]').addEventListener('click', function () { render(current - 1); });
    lightbox.querySelector('[data-lightbox-next]').addEventListener('click', function () { render(current + 1); });

    document.addEventListener('keydown', function (event) {
      if (lightbox.hidden) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeLightbox();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        render(current + 1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        render(current - 1);
      } else if (event.key === 'Tab') {
        var focusable = Array.prototype.slice.call(lightbox.querySelectorAll('button'));
        var first = focusable[0];
        var last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    var touchStartX = null;
    stage.addEventListener('touchstart', function (event) {
      touchStartX = event.touches[0].clientX;
    }, { passive: true });
    stage.addEventListener('touchend', function (event) {
      if (touchStartX === null) return;
      var delta = event.changedTouches[0].clientX - touchStartX;
      if (Math.abs(delta) > 45) render(current + (delta < 0 ? 1 : -1));
      touchStartX = null;
    }, { passive: true });

    render(0, false);
  });

  // Project overview pop-ups. Links remain real page links without JavaScript.
  var dialog = document.getElementById('project-dialog');
  if (dialog && typeof dialog.showModal === 'function' && dialog.querySelector('[data-dialog-live-preview]') && dialog.querySelector('[data-live-back]')) {
    var dialogTitle = dialog.querySelector('[data-dialog-title]');
    var dialogCategory = dialog.querySelector('[data-dialog-category]');
    var dialogSummary = dialog.querySelector('[data-dialog-summary]');
    var dialogServices = dialog.querySelector('[data-dialog-services]');
    var dialogMedia = dialog.querySelector('[data-dialog-media]');
    var dialogImage = dialog.querySelector('[data-dialog-image]');
    var galleryPrevious = dialog.querySelector('[data-project-gallery-previous]');
    var galleryNext = dialog.querySelector('[data-project-gallery-next]');
    var galleryCounter = dialog.querySelector('[data-project-gallery-counter]');
    var projectShareNative = dialog.querySelector('[data-project-share-native]');
    var projectShareLinkedIn = dialog.querySelector('[data-project-share-linkedin]');
    var projectShareFacebook = dialog.querySelector('[data-project-share-facebook]');
    var projectShareWhatsApp = dialog.querySelector('[data-project-share-whatsapp]');
    var projectShareCopy = dialog.querySelector('[data-project-share-copy]');
    var projectShareStatus = dialog.querySelector('[data-project-share-status]');
    var gallerySlides = [];
    var galleryIndex = 0;
    var shareUrl = '';
    var shareTitle = '';
    var shareText = '';
    var dialogPage = dialog.querySelector('[data-dialog-page]');
    var liveButton = dialog.querySelector('[data-dialog-live-preview]');
    var livePane = dialog.querySelector('[data-dialog-live]');
    var liveTitle = dialog.querySelector('[data-live-title]');
    var liveOpen = dialog.querySelector('[data-live-open]');
    var liveFrame = dialog.querySelector('[data-live-frame]');
    var previewActionLabel = dialog.querySelector('[data-preview-action-label]');
    var previewEyebrow = dialog.querySelector('[data-preview-eyebrow]');
    var previewOpenLabel = dialog.querySelector('[data-preview-open-label]');
    var previewNote = dialog.querySelector('[data-preview-note]');
    var dialogOverview = dialog.querySelector('.project-dialog__inner');
    var lastTrigger = null;
    var liveUrl = '';
    var previewUrl = '';
    var previewIsLive = false;
    var galleryTouchX = null;

    function renderGallery(index) {
      if (!gallerySlides.length) return;
      galleryIndex = (index + gallerySlides.length) % gallerySlides.length;
      dialogImage.src = gallerySlides[galleryIndex].src;
      dialogImage.alt = gallerySlides[galleryIndex].alt;
      galleryPrevious.hidden = gallerySlides.length < 2;
      galleryNext.hidden = gallerySlides.length < 2;
      galleryCounter.hidden = gallerySlides.length < 2;
      galleryCounter.textContent = (galleryIndex + 1) + ' / ' + gallerySlides.length;
    }

    function showOverview() {
      liveFrame.removeAttribute('src');
      livePane.hidden = true;
      dialogOverview.hidden = false;
      dialog.classList.remove('project-dialog--live-preview');
      dialog.setAttribute('aria-label', 'Quick overview — ' + (dialogTitle.textContent || 'project'));
    }

    function showLivePreview() {
      if (!previewUrl) return;
      var title = dialogTitle.textContent;
      liveTitle.textContent = title;
      liveOpen.href = previewUrl;
      previewEyebrow.textContent = previewIsLive ? 'Live website preview' : 'Project page preview';
      previewOpenLabel.textContent = previewIsLive ? 'Open live site' : 'Open project page';
      previewNote.textContent = previewIsLive
        ? 'Loading the live site. If it stays blank or blocks embedding, use “Open live site” to view it in a new tab.'
        : 'No live website URL is linked for this project yet. This preview shows its Htech project page; add a data-live-preview URL to its portfolio link to embed the live website here.';
      liveFrame.title = (previewIsLive ? 'Live website preview: ' : 'Project page preview: ') + title;
      livePane.hidden = false;
      dialogOverview.hidden = true;
      dialog.classList.add('project-dialog--live-preview');
      dialog.setAttribute('aria-label', (previewIsLive ? 'Live website preview — ' : 'Project page preview — ') + title);
      liveFrame.src = previewUrl;
      dialog.querySelector('[data-live-back]').focus();
    }

    function closeDialog() {
      if (dialog.open) dialog.close();
    }

    function bindProjectTrigger(trigger) {
      if (trigger.dataset.projectBound === 'true') return;
      trigger.dataset.projectBound = 'true';
      trigger.setAttribute('aria-haspopup', 'dialog');
      trigger.addEventListener('click', function (event) {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
        event.preventDefault();

        var title = trigger.getAttribute('data-project-title') || '';
        var category = trigger.getAttribute('data-project-category') || '';
        var summary = trigger.getAttribute('data-project-summary') || '';
        var services = trigger.getAttribute('data-project-services') || '';
        var image = trigger.getAttribute('data-project-image') || '';
        var imageAlt = trigger.getAttribute('data-project-image-alt') || title + ' website preview';
        var page = trigger.getAttribute('data-project-page') || trigger.getAttribute('href') || 'portfolio.html';
        liveUrl = trigger.getAttribute('data-live-preview') || '';
        previewIsLive = Boolean(liveUrl);
        previewUrl = liveUrl || new URL(page, window.location.href).href;
        shareUrl = new URL(page, window.location.href).href;
        shareTitle = title;
        shareText = summary || 'Take a look at ' + title + '.';
        projectShareLinkedIn.href = 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(shareUrl);
        projectShareFacebook.href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(shareUrl);
        projectShareWhatsApp.href = 'https://wa.me/?text=' + encodeURIComponent(shareText + ' ' + shareUrl);
        projectShareNative.hidden = typeof navigator.share !== 'function';
        projectShareStatus.textContent = '';
        showOverview();
        liveButton.hidden = !previewUrl;
        previewActionLabel.textContent = previewIsLive ? 'Preview live website' : 'Preview project page';

        dialogTitle.textContent = title;
        dialogCategory.textContent = category;
        dialogSummary.textContent = summary;
        dialogServices.innerHTML = '';
        if (services) {
          var li = document.createElement('li');
          var left = document.createElement('span');
          var right = document.createElement('span');
          left.textContent = 'Delivered';
          right.textContent = services.split('|').map(function (item) { return item.trim(); }).filter(Boolean).join(', ');
          li.appendChild(left);
          li.appendChild(right);
          dialogServices.appendChild(li);
        }

        gallerySlides = [];
        function addGallerySlide(source, alt) {
          if (!source) return;
          var resolvedSource = new URL(source, window.location.href).href;
          if (gallerySlides.some(function (slide) { return slide.src === resolvedSource; })) return;
          gallerySlides.push({ src: resolvedSource, alt: alt || title + ' project screenshot ' + (gallerySlides.length + 1) });
        }
        if (image) addGallerySlide(image, imageAlt);
        trigger.querySelectorAll('.portfolio-card__media img').forEach(function (img) {
          addGallerySlide(img.getAttribute('src'), img.getAttribute('alt') || title + ' project screenshot ' + (gallerySlides.length + 1));
        });
        var extraGallerySources = (trigger.getAttribute('data-project-gallery') || '').split('|');
        var extraGalleryAlts = (trigger.getAttribute('data-project-gallery-alt') || '').split('|');
        extraGallerySources.forEach(function (source, index) {
          addGallerySlide(source.trim(), extraGalleryAlts[index] || title + ' project gallery image ' + (gallerySlides.length + 1));
        });
        if (!image && gallerySlides.length) image = gallerySlides[0].src;
        var naturalDisplay = trigger.getAttribute('data-project-image-fit') === 'natural' && gallerySlides.length > 0;
        dialog.classList.toggle('project-dialog--natural', naturalDisplay);
        dialogMedia.classList.toggle('project-dialog__media--natural', naturalDisplay);
        if (gallerySlides.length) {
          dialogMedia.hidden = false;
          if (naturalDisplay) dialogMedia.classList.remove('project-dialog__media--contain');
          else dialogMedia.classList.add('project-dialog__media--contain');
          renderGallery(0);
        } else {
          dialogMedia.hidden = true;
          dialogMedia.classList.remove('project-dialog__media--natural');
          dialogMedia.classList.remove('project-dialog__media--contain');
          dialogImage.removeAttribute('src');
          galleryPrevious.hidden = true;
          galleryNext.hidden = true;
          galleryCounter.hidden = true;
        }

        var dialogPageLabel = dialogPage.querySelector('[data-dialog-page-label]');
        var pageIsExternal = /^https?:\/\//i.test(page);
        dialogPage.href = page;
        if (pageIsExternal) {
          dialogPage.target = '_blank';
          dialogPage.rel = 'noopener noreferrer';
          if (dialogPageLabel) dialogPageLabel.textContent = 'Open live website';
        } else {
          dialogPage.removeAttribute('target');
          dialogPage.removeAttribute('rel');
          if (dialogPageLabel) dialogPageLabel.textContent = 'View full project page';
        }
        dialog.setAttribute('aria-label', 'Quick overview — ' + title);
        lastTrigger = trigger;
        dialog.showModal();
        document.body.classList.add('dialog-open');
        dialog.querySelector('[data-dialog-close]').focus();
      });
    }

    document.querySelectorAll('[data-project-open]').forEach(bindProjectTrigger);
    document.addEventListener('latestprojects:updated', function () {
      document.querySelectorAll('[data-project-open]').forEach(bindProjectTrigger);
    });

    galleryPrevious.addEventListener('click', function () { renderGallery(galleryIndex - 1); });
    galleryNext.addEventListener('click', function () { renderGallery(galleryIndex + 1); });
    dialogMedia.addEventListener('touchstart', function (event) {
      if (event.touches.length === 1) galleryTouchX = event.touches[0].clientX;
    }, { passive: true });
    dialogMedia.addEventListener('touchend', function (event) {
      if (galleryTouchX === null || gallerySlides.length < 2) return;
      var distance = event.changedTouches[0].clientX - galleryTouchX;
      if (Math.abs(distance) > 45) renderGallery(galleryIndex + (distance < 0 ? 1 : -1));
      galleryTouchX = null;
    }, { passive: true });
    dialog.addEventListener('keydown', function (event) {
      if (!dialog.open || dialogOverview.hidden || gallerySlides.length < 2 || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      if (/^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(event.target.tagName)) return;
      event.preventDefault();
      renderGallery(galleryIndex + (event.key === 'ArrowRight' ? 1 : -1));
    });

    projectShareNative.addEventListener('click', function () {
      if (typeof navigator.share !== 'function') return;
      navigator.share({ title: shareTitle, text: shareText, url: shareUrl }).catch(function (error) {
        if (error && error.name !== 'AbortError') projectShareStatus.textContent = 'Could not open device sharing.';
      });
    });
    projectShareCopy.addEventListener('click', function () {
      var copyPromise;
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        copyPromise = navigator.clipboard.writeText(shareUrl);
      } else {
        copyPromise = new Promise(function (resolve, reject) {
          var field = document.createElement('textarea');
          field.value = shareUrl;
          field.setAttribute('readonly', '');
          field.style.position = 'fixed';
          field.style.opacity = '0';
          document.body.appendChild(field);
          field.select();
          var copied = false;
          try { copied = document.execCommand('copy'); } catch (error) { copied = false; }
          field.remove();
          if (copied) resolve(); else reject(new Error('Clipboard copy was unavailable.'));
        });
      }
      copyPromise.then(function () {
        projectShareStatus.textContent = 'Project link copied.';
      }).catch(function () {
        projectShareStatus.textContent = 'Copy failed. Choose a share icon instead.';
      });
    });

    liveButton.addEventListener('click', showLivePreview);
    dialog.querySelector('[data-live-back]').addEventListener('click', function () {
      showOverview();
      liveButton.focus();
    });

    dialog.querySelectorAll('[data-dialog-close]').forEach(function (button) {
      button.addEventListener('click', closeDialog);
    });

    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) closeDialog();
    });

    dialog.addEventListener('close', function () {
      document.body.classList.remove('dialog-open');
      showOverview();
      liveButton.hidden = true;
      liveUrl = '';
      previewUrl = '';
      previewIsLive = false;
      if (lastTrigger) lastTrigger.focus();
    });
  }

  // Futuristic proof strip: animate numbers once when it enters view.
  var proof = document.querySelector('.proof');
  if (proof) {
    var counters = Array.prototype.slice.call(proof.querySelectorAll('[data-count]'));

    function animateCounter(item) {
      var target = parseInt(item.getAttribute('data-count'), 10);
      var suffix = item.getAttribute('data-suffix') || '';
      var output = item.querySelector('[data-stat-value]');
      if (!output || isNaN(target)) return;
      if (reduced || !window.requestAnimationFrame) {
        output.textContent = target + suffix;
        return;
      }
      var duration = 1100;
      var start = null;
      function frame(now) {
        if (start === null) start = now;
        var progress = Math.min((now - start) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        output.textContent = Math.round(target * eased) + suffix;
        if (progress < 1) window.requestAnimationFrame(frame);
        else output.textContent = target + suffix;
      }
      window.requestAnimationFrame(frame);
    }

    function activateProof() {
      if (proof.classList.contains('is-live')) return;
      proof.classList.add('is-live');
      counters.forEach(animateCounter);
    }

    if (reduced || !('IntersectionObserver' in window)) {
      activateProof();
    } else {
      var proofObserver = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) {
          activateProof();
          proofObserver.disconnect();
        }
      }, { threshold: 0.35 });
      proofObserver.observe(proof);
    }

    var proofCursor = proof.querySelector('[data-proof-cursor]');
    var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (proofCursor && !reduced && finePointer) {
      proof.addEventListener('pointermove', function (event) {
        var box = proof.getBoundingClientRect();
        var x = event.clientX - box.left;
        var y = event.clientY - box.top;
        proof.style.setProperty('--mx', x + 'px');
        proof.style.setProperty('--my', y + 'px');
        proofCursor.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%)';
        proofCursor.classList.add('is-visible');
      });

      proof.addEventListener('pointerleave', function () {
        proofCursor.classList.remove('is-visible');
        proof.style.setProperty('--mx', '50%');
        proof.style.setProperty('--my', '50%');
      });
    }
  }

  var trackingCards = document.querySelectorAll('.contact-option, .contact-social');
  var canTrackPointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (canTrackPointer && !reduced) {
    trackingCards.forEach(function (card) {
      card.addEventListener('pointermove', function (event) {
        var rect = card.getBoundingClientRect();
        card.style.setProperty('--pointer-x', (event.clientX - rect.left) + 'px');
        card.style.setProperty('--pointer-y', (event.clientY - rect.top) + 'px');
      });
      card.addEventListener('pointerleave', function () {
        card.style.setProperty('--pointer-x', '50%');
        card.style.setProperty('--pointer-y', '50%');
      });
    });
  }

  var emailDialog = document.getElementById('email-dialog');
  if (emailDialog) {
    var emailForm = document.getElementById('email-compose-form');
    var emailOpener = null;
    document.querySelectorAll('[data-email-dialog-open]').forEach(function (button) {
      button.addEventListener('click', function () {
        emailOpener = button;
        if (typeof emailDialog.showModal === 'function') emailDialog.showModal();
        else emailDialog.setAttribute('open', '');
        var firstInput = emailDialog.querySelector('input');
        if (firstInput) firstInput.focus();
      });
    });
    emailDialog.querySelectorAll('[data-email-dialog-close]').forEach(function (button) {
      button.addEventListener('click', function () {
        if (typeof emailDialog.close === 'function') emailDialog.close();
        else emailDialog.removeAttribute('open');
      });
    });
    emailDialog.addEventListener('click', function (event) {
      if (event.target === emailDialog && typeof emailDialog.close === 'function') emailDialog.close();
    });
    emailDialog.addEventListener('close', function () {
      if (emailOpener) emailOpener.focus();
    });
    function getEmailDraft() {
      var values = new FormData(emailForm);
      var name = String(values.get('name') || '').trim();
      var replyEmail = String(values.get('replyEmail') || '').trim();
      var subject = String(values.get('subject') || 'Website project enquiry').trim();
      var message = String(values.get('message') || '').trim();
      var body = 'Name: ' + name + '\nReply email: ' + replyEmail + '\n\n' + message;
      return { subject: subject, body: body };
    }
    function closeEmailDialog() {
      if (typeof emailDialog.close === 'function') emailDialog.close();
      else emailDialog.removeAttribute('open');
    }
    var emailStatus = emailDialog.querySelector('[data-email-status]');
    if (emailForm) {
      emailForm.addEventListener('submit', function (event) {
        event.preventDefault();
        var draft = getEmailDraft();
        var gmailUrl = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent('htechdigitalconcept@gmail.com') + '&su=' + encodeURIComponent(draft.subject) + '&body=' + encodeURIComponent(draft.body);
        var composeWindow = window.open(gmailUrl, '_blank');
        if (composeWindow) {
          composeWindow.opener = null;
          closeEmailDialog();
        } else if (emailStatus) {
          emailStatus.textContent = 'Your browser blocked the Gmail tab. Choose “Use device mail app” below, or email htechdigitalconcept@gmail.com directly.';
        }
      });
    }
    var nativeMailButton = emailDialog.querySelector('[data-email-native]');
    if (nativeMailButton && emailForm) {
      nativeMailButton.addEventListener('click', function () {
        var draft = getEmailDraft();
        var mailtoUrl = 'mailto:htechdigitalconcept@gmail.com?subject=' + encodeURIComponent(draft.subject) + '&body=' + encodeURIComponent(draft.body);
        window.location.href = mailtoUrl;
        closeEmailDialog();
      });
    }
  }

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();

/* Hero: rotating role line (typewriter) */
(function () {
  var role = document.querySelector('.role[data-roles]');
  if (!role) return;
  var out = role.querySelector('.role__text'), list;
  try { list = JSON.parse(role.getAttribute('data-roles')); } catch (e) { return; }
  list = list.map(function (t) { var d = document.createElement('div'); d.innerHTML = t; return d.textContent; });
  if (!list.length || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  var i = 0, n = 0, deleting = false;
  function tick() {
    var word = list[i], delay;
    if (!deleting) {
      n++; out.textContent = word.slice(0, n);
      if (n === word.length) { deleting = true; delay = 1700; } else { delay = 60; }
    } else {
      n--; out.textContent = word.slice(0, n);
      if (n === 0) { deleting = false; i = (i + 1) % list.length; delay = 350; } else { delay = 30; }
    }
    setTimeout(tick, delay);
  }
  setTimeout(tick, 1800);
})();


/* Hero: auto-rotate the featured project every few seconds */
(function () {
  var box = document.querySelector('[data-hero-showcase]');
  if (!box) return;
  var tabs = Array.prototype.slice.call(box.querySelectorAll('[data-hero-project]')), bar = box.querySelector('[data-hero-progress]');
  if (tabs.length < 2 || !bar) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var DUR = 6000, t = 0, last = null, hold = false, visible = true;
  function next() {
    var i = tabs.findIndex(function (b) { return b.classList.contains('is-active'); });
    tabs[(i + 1) % tabs.length].click();
  }
  function frame(ts) {
    if (last === null) last = ts;
    var dt = ts - last; last = ts;
    if (!hold && visible && !document.hidden) {
      t += Math.min(dt, 100);
      bar.style.transform = 'scaleX(' + Math.min(t / DUR, 1) + ')';
      if (t >= DUR) { t = 0; bar.style.transform = 'scaleX(0)'; next(); }
    }
    requestAnimationFrame(frame);
  }
  tabs.forEach(function (b) { b.addEventListener('click', function () { t = 0; bar.style.transform = 'scaleX(0)'; }); });
  box.addEventListener('pointerenter', function () { hold = true; });
  box.addEventListener('pointerleave', function () { hold = false; });
  box.addEventListener('focusin', function () { hold = true; });
  box.addEventListener('focusout', function () { hold = false; });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }, { threshold: .25 }).observe(box);
  requestAnimationFrame(frame);
})();

/* Home: filter projects by category */
(function () {
  var bar = document.querySelector('[data-work-filter]');
  if (!bar) return;
  var cards = document.querySelectorAll('#work .portfolio-card[data-cat]');
  bar.addEventListener('click', function (e) {
    var b = e.target.closest('[data-filter]');
    if (!b) return;
    var f = b.getAttribute('data-filter');
    bar.querySelectorAll('[data-filter]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    cards.forEach(function (c) { c.hidden = !(f === 'all' || c.getAttribute('data-cat') === f); });
  });
})();

/* Individual case studies: install a reusable share action on every project hero. New project pages inherit this by using .page-hero--project with the shared main.js. */
(function () {
  var hero = document.querySelector('.page-hero--project');
  if (!hero || document.querySelector('[data-project-share-open]')) return;
  var content = hero.querySelector('.page-hero__grid > div') || hero;
  var canonical = document.querySelector('link[rel="canonical"]');
  var imageMeta = document.querySelector('meta[property="og:image"]');
  var titleMeta = document.querySelector('meta[property="og:title"]');
  var descriptionMeta = document.querySelector('meta[property="og:description"]');
  var shareUrl = canonical ? canonical.href : window.location.href.split('#')[0];
  var pageTitle = titleMeta ? titleMeta.content : (document.querySelector('h1') || {}).textContent || document.title;
  var pageDescription = descriptionMeta ? descriptionMeta.content : (document.querySelector('meta[name="description"]') || {}).content || '';
  var shareImage = imageMeta ? imageMeta.content : new URL('images/portfolio-share-preview.jpg', window.location.href).href;
  var shareAlt = (document.querySelector('meta[property="og:image:alt"]') || {}).content || pageTitle;
  var hostname = new URL(shareUrl).hostname.replace(/^www\./, '');
  var shareText = pageDescription || ('Explore this project by Htech Digital Concepts: ' + pageTitle);

  var wrapper = document.createElement('div');
  wrapper.className = 'project-share';
  var trigger = document.createElement('button');
  trigger.className = 'project-share__trigger';
  trigger.type = 'button';
  trigger.setAttribute('data-project-share-open', '');
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-label', 'Share ' + pageTitle);
  trigger.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><path d="m8.7 10.6 6.6-4.2M8.7 13.4l6.6 4.2"></path></svg><span>Share project</span>';
  wrapper.appendChild(trigger);
  content.appendChild(wrapper);

  var dialog = document.createElement('dialog');
  dialog.className = 'project-share-dialog';
  dialog.setAttribute('aria-labelledby', 'project-share-title');
  dialog.innerHTML = '<div class="project-share-dialog__inner"><button class="project-share-dialog__close" type="button" aria-label="Close share options">&times;</button><div class="project-share-dialog__intro"><span class="eyebrow">Share this project</span><h2 id="project-share-title"></h2><p></p></div><article class="project-share-preview"><img alt=""><div class="project-share-preview__copy"><span>HTECH DIGITAL CONCEPTS / PROJECT</span><h3></h3><p></p><small></small></div></article><div class="project-share-dialog__actions"><button class="project-share-dialog__action project-share-dialog__action--native" type="button" hidden>Share using your device <span aria-hidden="true">↗</span></button><a class="project-share-dialog__action" data-share-linkedin target="_blank" rel="noopener noreferrer">LinkedIn <span aria-hidden="true">↗</span></a><a class="project-share-dialog__action" data-share-facebook target="_blank" rel="noopener noreferrer">Facebook <span aria-hidden="true">↗</span></a><a class="project-share-dialog__action" data-share-whatsapp target="_blank" rel="noopener noreferrer">WhatsApp <span aria-hidden="true">↗</span></a><a class="project-share-dialog__action" data-share-x target="_blank" rel="noopener noreferrer">Post on X <span aria-hidden="true">↗</span></a><button class="project-share-dialog__action project-share-dialog__action--copy" type="button"><span>Copy project link</span><span aria-hidden="true">⧉</span></button></div><p class="project-share-dialog__status" role="status" aria-live="polite"></p></div>';
  document.body.appendChild(dialog);

  var close = dialog.querySelector('.project-share-dialog__close');
  var native = dialog.querySelector('.project-share-dialog__action--native');
  var copy = dialog.querySelector('.project-share-dialog__action--copy');
  var status = dialog.querySelector('.project-share-dialog__status');
  var previewImage = dialog.querySelector('.project-share-preview img');
  dialog.querySelector('#project-share-title').textContent = 'Share ' + pageTitle;
  dialog.querySelector('.project-share-dialog__intro p').textContent = 'Give someone a quick, visual introduction to this project.';
  dialog.querySelector('.project-share-preview__copy h3').textContent = pageTitle;
  dialog.querySelector('.project-share-preview__copy p').textContent = pageDescription;
  dialog.querySelector('.project-share-preview__copy small').textContent = hostname;
  previewImage.src = shareImage;
  previewImage.alt = shareAlt;

  var encodedUrl = encodeURIComponent(shareUrl);
  dialog.querySelector('[data-share-linkedin]').href = 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodedUrl;
  dialog.querySelector('[data-share-facebook]').href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodedUrl;
  dialog.querySelector('[data-share-whatsapp]').href = 'https://wa.me/?text=' + encodeURIComponent(pageTitle + ' — ' + shareUrl);
  dialog.querySelector('[data-share-x]').href = 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(pageTitle) + '&url=' + encodedUrl;
  if (navigator.share) native.hidden = false;

  trigger.addEventListener('click', function () {
    status.textContent = '';
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    close.focus();
  });
  close.addEventListener('click', function () {
    if (typeof dialog.close === 'function') dialog.close(); else dialog.removeAttribute('open');
  });
  dialog.addEventListener('click', function (event) {
    if (event.target === dialog) {
      if (typeof dialog.close === 'function') dialog.close(); else dialog.removeAttribute('open');
    }
  });
  dialog.addEventListener('close', function () { trigger.focus(); });
  copy.addEventListener('click', function () {
    var operation = navigator.clipboard && navigator.clipboard.writeText
      ? navigator.clipboard.writeText(shareUrl)
      : Promise.reject(new Error('Clipboard API unavailable'));
    operation.catch(function () {
      var field = document.createElement('textarea');
      field.value = shareUrl;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      var copied = document.execCommand('copy');
      field.remove();
      if (!copied) throw new Error('Copy unavailable');
    }).then(function () {
      copy.querySelector('span').textContent = 'Link copied';
      status.textContent = 'Project link copied. The preview image and description are configured for social shares.';
    }).catch(function () {
      status.textContent = 'Copy is unavailable here. Copy the project address from your browser instead.';
    });
  });
  native.addEventListener('click', function () {
    if (!navigator.share) return;
    navigator.share({ title: pageTitle, text: pageDescription, url: shareUrl }).then(function () {
      status.textContent = 'Thanks for sharing this project.';
    }).catch(function (error) {
      if (error && error.name !== 'AbortError') status.textContent = 'Choose a social platform below to share this project.';
    });
  });
})();

/* Portfolio: native sharing, platform links, and reliable copy fallback. */
(function () {
  var dialog = document.getElementById('portfolio-share-dialog');
  var openButton = document.querySelector('[data-portfolio-share-open]');
  if (!dialog || !openButton) return;

  var closeButton = dialog.querySelector('[data-portfolio-share-close]');
  var nativeButton = dialog.querySelector('[data-portfolio-share-native]');
  var copyButton = dialog.querySelector('[data-portfolio-share-copy]');
  var copyLabel = dialog.querySelector('[data-portfolio-share-copy-label]');
  var status = dialog.querySelector('[data-portfolio-share-status]');
  var canonical = document.querySelector('link[rel="canonical"]');
  var shareUrl = canonical ? canonical.href : window.location.href.split('#')[0];
  var shareTitle = document.title;
  var shareText = 'Explore selected websites, online stores and digital products by Htech Digital Concepts.';
  var encodedUrl = encodeURIComponent(shareUrl);

  dialog.querySelector('[data-portfolio-share-linkedin]').href = 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodedUrl;
  dialog.querySelector('[data-portfolio-share-facebook]').href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodedUrl;
  dialog.querySelector('[data-portfolio-share-whatsapp]').href = 'https://wa.me/?text=' + encodeURIComponent(shareText + ' ' + shareUrl);
  dialog.querySelector('[data-portfolio-share-x]').href = 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(shareText) + '&url=' + encodedUrl;
  if (navigator.share) nativeButton.hidden = false;

  function openShareDialog() {
    status.textContent = '';
    copyLabel.textContent = 'Copy link';
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    closeButton.focus();
  }
  function closeShareDialog() {
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  }
  function copyFallback() {
    var field = document.createElement('textarea');
    field.value = shareUrl;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.appendChild(field);
    field.select();
    var copied = document.execCommand('copy');
    field.remove();
    if (!copied) throw new Error('Copy unavailable');
  }

  openButton.addEventListener('click', openShareDialog);
  closeButton.addEventListener('click', closeShareDialog);
  dialog.addEventListener('click', function (event) {
    if (event.target === dialog) closeShareDialog();
  });
  dialog.addEventListener('close', function () { openButton.focus(); });
  copyButton.addEventListener('click', function () {
    var copied = navigator.clipboard && navigator.clipboard.writeText
      ? navigator.clipboard.writeText(shareUrl)
      : Promise.resolve().then(copyFallback);
    copied.then(function () {
      copyLabel.textContent = 'Link copied';
      status.textContent = 'Portfolio link copied. The social preview image is included when the link is shared.';
    }).catch(function () {
      status.textContent = 'Copy was not available here. Select and copy the portfolio address from your browser.';
    });
  });
  nativeButton.addEventListener('click', function () {
    if (!navigator.share) return;
    navigator.share({ title: shareTitle, text: shareText, url: shareUrl }).then(function () {
      status.textContent = 'Thanks for sharing the portfolio.';
    }).catch(function (error) {
      if (error && error.name !== 'AbortError') status.textContent = 'Your device could not open the share sheet. Choose a social platform below.';
    });
  });
})();

/* Home: hydrate the carousel from the newest ordered portfolio entries. */
(function () {
  var root = document.querySelector('[data-hscroll]');
  if (!root || !window.fetch || !window.DOMParser) return;
  var track = root.querySelector('.hscroll__track');

  fetch('portfolio.html', { credentials: 'same-origin' })
    .then(function (response) {
      if (!response.ok) throw new Error('Portfolio feed is unavailable.');
      return response.text();
    })
    .then(function (markup) {
      var source = new DOMParser().parseFromString(markup, 'text/html');
      var cards = Array.prototype.slice.call(source.querySelectorAll('.portfolio-grid--curated > .portfolio-card[data-project-order]'));
      cards.sort(function (a, b) {
        return Number(b.getAttribute('data-project-order')) - Number(a.getAttribute('data-project-order'));
      });
      cards = cards.slice(0, 7).map(function (card) {
        var clone = card.cloneNode(true);
        clone.classList.remove('reveal', 'is-visible', 'd-80', 'd-100', 'd-120', 'd-140', 'd-160', 'd-200', 'd-240', 'd-300');
        return clone;
      });
      if (!cards.length) return;
      var endLink = track.querySelector('.hscroll__end');
      track.querySelectorAll('.portfolio-card').forEach(function (card) { card.remove(); });
      cards.forEach(function (card) { track.insertBefore(card, endLink); });
      root.setAttribute('data-latest-projects-loaded', 'true');
      document.dispatchEvent(new CustomEvent('latestprojects:updated'));
    })
    .catch(function () { root.setAttribute('data-latest-projects-loaded', 'fallback'); });
})();

/* Home: pinned horizontal project scroll (native sticky + scroll progress) */
(function () {
  var root = document.querySelector('[data-hscroll]');
  if (!root) return;
  var track = root.querySelector('.hscroll__track'), bar = root.querySelector('.hscroll__bar i'),
      cnt = root.querySelector('[data-hs-count]');
  function cards() { return track.querySelectorAll('.portfolio-card'); }
  var mq = window.matchMedia('(min-width: 901px) and (prefers-reduced-motion: no-preference)');
  var cur = 0, target = 0, dist = 0, raf = 0, on = false;
  function measure() {
    if (!mq.matches) { on = false; root.style.height = ''; track.style.transform = ''; return; }
    on = true; dist = Math.max(0, track.scrollWidth - window.innerWidth);
    root.style.height = (dist + window.innerHeight) + 'px'; update();
  }
  function update() {
    if (!on) return;
    var r = root.getBoundingClientRect(), span = (root.offsetHeight - window.innerHeight) || 1;
    target = Math.min(1, Math.max(0, -r.top / span)) * dist;
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick() {
    cur += (target - cur) * 0.14;
    if (Math.abs(target - cur) < 0.4) cur = target;
    track.style.transform = 'translate3d(' + (-cur) + 'px,0,0)';
    var total = cards().length;
    var p = dist ? cur / dist : 0, i = Math.min(total, Math.round(p * (total - 1)) + 1);
    bar.style.transform = 'scaleX(' + p + ')';
    cnt.textContent = ('0' + i).slice(-2) + ' / ' + ('0' + total).slice(-2);
    raf = (cur === target) ? 0 : requestAnimationFrame(tick);
  }
  document.addEventListener('latestprojects:updated', measure);
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  if (mq.addEventListener) mq.addEventListener('change', measure);
  measure();
})();

/* Google reviews: responsive, infinitely looping carousel */
(function () {
  var track = document.querySelector('.reviews__cards');
  if (!track) return;
  var cards = Array.prototype.slice.call(track.querySelectorAll('.review-card'));
  if (cards.length < 2) return;

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var slider = document.createElement('div');
  slider.className = 'reviews__slider';
  slider.setAttribute('data-reviews-slider', '');
  track.parentNode.insertBefore(slider, track);
  slider.appendChild(track);

  var controls = document.createElement('div');
  controls.className = 'reviews__controls';
  controls.setAttribute('aria-label', 'Review carousel controls');
  var previous = document.createElement('button');
  previous.className = 'reviews__control';
  previous.type = 'button';
  previous.setAttribute('aria-label', 'Show previous reviews');
  previous.innerHTML = '<span aria-hidden="true">&#8592;</span>';
  var status = document.createElement('span');
  status.className = 'reviews__status';
  status.setAttribute('aria-live', 'polite');
  status.setAttribute('aria-atomic', 'true');
  var next = document.createElement('button');
  next.className = 'reviews__control';
  next.type = 'button';
  next.setAttribute('aria-label', 'Show next reviews');
  next.innerHTML = '<span aria-hidden="true">&#8594;</span>';
  controls.appendChild(previous);
  controls.appendChild(status);
  controls.appendChild(next);
  slider.parentNode.insertBefore(controls, slider.nextSibling);

  cards.forEach(function (card) {
    card.classList.remove('reveal', 'is-visible', 'd-100', 'd-120', 'd-160', 'd-200', 'd-240', 'd-300');
  });

  var timer = 0;
  var paused = false;
  var moving = false;

  function visibleCount() {
    if (window.matchMedia('(max-width: 700px)').matches) return 1;
    if (window.matchMedia('(max-width: 900px)').matches) return 2;
    return 3;
  }

  function updateStatus() {
    var firstCard = track.querySelector('.review-card h3');
    var lastVisible = track.children[Math.min(visibleCount(), track.children.length) - 1];
    var lastName = lastVisible && lastVisible.querySelector('h3');
    status.textContent = firstCard && lastName ? firstCard.textContent.trim() + ' – ' + lastName.textContent.trim() : 'Google reviews';
  }

  function distance() {
    var first = track.querySelector('.review-card');
    if (!first) return 0;
    var gap = parseFloat(window.getComputedStyle(track).columnGap) || 0;
    return first.getBoundingClientRect().width + gap;
  }

  function finishMove() {
    track.classList.add('is-resetting');
    track.style.transform = 'translate3d(0,0,0)';
    track.offsetHeight;
    track.classList.remove('is-resetting');
    moving = false;
    updateStatus();
  }

  function advance(direction) {
    if (moving) return;
    moving = true;
    var amount = distance();
    if (!amount) { moving = false; return; }
    if (direction > 0) {
      track.style.transform = 'translate3d(' + (-amount) + 'px,0,0)';
      track.addEventListener('transitionend', function onEnd(event) {
        if (event.target !== track || event.propertyName !== 'transform') return;
        track.removeEventListener('transitionend', onEnd);
        track.appendChild(track.firstElementChild);
        finishMove();
      });
    } else {
      track.classList.add('is-resetting');
      track.insertBefore(track.lastElementChild, track.firstElementChild);
      track.style.transform = 'translate3d(' + (-amount) + 'px,0,0)';
      track.offsetHeight;
      track.classList.remove('is-resetting');
      requestAnimationFrame(function () {
        track.style.transform = 'translate3d(0,0,0)';
      });
      track.addEventListener('transitionend', function onEnd(event) {
        if (event.target !== track || event.propertyName !== 'transform') return;
        track.removeEventListener('transitionend', onEnd);
        moving = false;
        updateStatus();
      });
    }
  }

  function stopTimer() {
    window.clearInterval(timer);
    timer = 0;
  }

  function startTimer() {
    stopTimer();
    if (!paused && !reducedMotion.matches && !document.hidden) timer = window.setInterval(function () { advance(1); }, 2800);
  }

  previous.addEventListener('click', function () { advance(-1); startTimer(); });
  next.addEventListener('click', function () { advance(1); startTimer(); });
  slider.addEventListener('focusin', function () { paused = true; stopTimer(); });
  slider.addEventListener('focusout', function (event) {
    if (!slider.contains(event.relatedTarget)) { paused = false; startTimer(); }
  });
  document.addEventListener('visibilitychange', startTimer);
  if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', startTimer);
  window.addEventListener('resize', updateStatus);
  updateStatus();
  startTimer();
})();


/* Hero: generated website-build scene (scale to fit, pause off-screen, depth on pointer) */
(function () {
  var st = document.querySelector('[data-stage]');
  if (!st) return;
  var view = st.querySelector('.bwin__view');
  function fit() { if (view) st.style.setProperty('--k', (view.clientWidth / 520).toFixed(4)); }
  fit();
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(view); else window.addEventListener('resize', fit);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { st.classList.toggle('is-paused', !e[0].isIntersecting); }, { threshold: .15 }).observe(st);
  document.addEventListener('visibilitychange', function () { if (document.hidden) st.classList.add('is-paused'); });
  var hero = document.querySelector('.hero'), raf = 0;
  var rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (hero && !rm && window.matchMedia('(pointer: fine)').matches) hero.addEventListener('pointermove', function (e) {
    var px = e.clientX / window.innerWidth - .5, py = e.clientY / window.innerHeight - .5;
    if (!raf) raf = requestAnimationFrame(function () { raf = 0; st.style.setProperty('--px', px.toFixed(3)); st.style.setProperty('--py', py.toFixed(3)); });
  }, { passive: true });
})();
