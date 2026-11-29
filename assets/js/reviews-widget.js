(function () {
  'use strict';
  var widget = document.querySelector('.ti-widget[data-widget-id]');
  if (!widget || widget.dataset.loaderRequested === 'true') return;

  function loadReviews() {
    if (widget.dataset.loaderRequested === 'true') return;
    widget.dataset.loaderRequested = 'true';
    var loader = document.createElement('script');
    loader.async = true;
    loader.src = 'https://cdn.trustindex.io/loader.js?' + encodeURIComponent(widget.dataset.widgetId);
    widget.parentNode.appendChild(loader);
  }

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      if (entries.some(function (entry) { return entry.isIntersecting; })) {
        observer.disconnect();
        loadReviews();
      }
    }, { rootMargin: '700px 0px' });
    observer.observe(widget);
  } else {
    window.addEventListener('load', function () {
      window.setTimeout(loadReviews, 1200);
    }, { once: true });
  }
})();
