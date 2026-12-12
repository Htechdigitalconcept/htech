/* Related work is chosen from the portfolio taxonomy so new tagged projects join automatically. */
(function () {
  'use strict';

  var section = document.querySelector('[data-related-projects]');
  if (!section) return;
  var list = section.querySelector('[data-related-list]');
  if (!list) return;

  var feedUrl = new URL('../portfolio.html', window.location.href);
  var currentPath = window.location.pathname;
  var limit = Math.max(1, Number(section.getAttribute('data-related-limit')) || 3);
  var lowWeightTags = new Set(['website', 'digital-product', 'wordpress', 'woocommerce', 'website-tool']);

  function tagsFor(element) {
    return (element.getAttribute('data-project-tags') || '')
      .split(',').map(function (tag) { return tag.trim().toLowerCase(); }).filter(Boolean);
  }

  function projectPageFor(anchor) {
    return anchor.getAttribute('data-project-page') || anchor.getAttribute('href') || '';
  }

  function cardTitle(article, anchor) {
    return anchor.getAttribute('data-project-title') || (article.querySelector('h2') || {}).textContent || 'Project';
  }

  function setImagePaths(media) {
    media.querySelectorAll('img').forEach(function (image) {
      var src = image.getAttribute('src');
      if (src) image.src = new URL(src, feedUrl).href;
      var srcset = image.getAttribute('srcset');
      if (srcset) {
        image.srcset = srcset.split(',').map(function (candidate) {
          var pair = candidate.trim().split(/\s+/, 2);
          pair[0] = new URL(pair[0], feedUrl).href;
          return pair.join(' ');
        }).join(', ');
      }
      image.loading = 'lazy';
      image.decoding = 'async';
    });
  }

  function buildCard(article, anchor, feedDocument) {
    var href = projectPageFor(anchor);
    if (!href) return null;
    var card = document.createElement('article');
    card.className = 'portfolio-card related-projects__card';
    var link = document.createElement('a');
    link.className = 'portfolio-card__link';
    link.href = new URL(href, feedUrl).href;
    link.setAttribute('aria-label', 'View project: ' + cardTitle(article, anchor));

    var originalMedia = article.querySelector('.portfolio-card__media');
    if (originalMedia) {
      var media = originalMedia.cloneNode(true);
      setImagePaths(media);
      link.appendChild(media);
    }

    var body = document.createElement('div');
    body.className = 'portfolio-card__body';
    var category = document.createElement('span');
    category.className = 'portfolio-card__cat';
    category.textContent = anchor.getAttribute('data-project-category') || (article.querySelector('.portfolio-card__cat') || {}).textContent || 'Project';
    var title = document.createElement('h2');
    title.textContent = cardTitle(article, anchor);
    var summary = document.createElement('p');
    summary.className = 'portfolio-card__summary';
    summary.textContent = anchor.getAttribute('data-project-summary') || (article.querySelector('.portfolio-card__summary') || {}).textContent || '';
    var cta = document.createElement('span');
    cta.className = 'portfolio-card__cta';
    cta.textContent = 'View project detail →';
    body.appendChild(category);
    body.appendChild(title);
    body.appendChild(summary);
    body.appendChild(cta);
    link.appendChild(body);
    card.appendChild(link);
    return card;
  }

  fetch(feedUrl.href, { credentials: 'same-origin' })
    .then(function (response) {
      if (!response.ok) throw new Error('Portfolio could not be loaded.');
      return response.text();
    })
    .then(function (markup) {
      var feedDocument = new DOMParser().parseFromString(markup, 'text/html');
      var currentAnchor = Array.from(feedDocument.querySelectorAll('article[data-project-tags]')).map(function (article) {
        return { article: article, anchor: article.querySelector('.portfolio-card__link') };
      }).filter(function (item) {
        if (!item.anchor) return false;
        var url = new URL(projectPageFor(item.anchor), feedUrl);
        return url.pathname === currentPath;
      })[0];
      if (!currentAnchor) return;

      var currentArticle = currentAnchor.article;
      var currentTags = tagsFor(currentArticle);
      var currentCategory = currentArticle.getAttribute('data-project-category-key') || '';
      var currentGroup = currentArticle.getAttribute('data-cat') || '';
      var projects = Array.from(feedDocument.querySelectorAll('article[data-project-tags]')).map(function (article) {
        var anchor = article.querySelector('.portfolio-card__link');
        if (!anchor) return null;
        var projectPath = projectPageFor(anchor);
        if (!projectPath || new URL(projectPath, feedUrl).pathname === currentPath) return null;
        var tags = tagsFor(article);
        var score = 0;
        tags.forEach(function (tag) {
          if (currentTags.indexOf(tag) !== -1) score += lowWeightTags.has(tag) ? 0.2 : 1.5;
        });
        if (currentCategory && currentCategory === article.getAttribute('data-project-category-key')) score += 4;
        if (currentGroup && currentGroup === article.getAttribute('data-cat')) score += 0.25;
        if (score <= 0) return null;
        return { article: article, anchor: anchor, score: score, order: Number(article.getAttribute('data-project-order')) || 0 };
      }).filter(Boolean).sort(function (a, b) {
        return b.score - a.score || b.order - a.order;
      }).slice(0, limit);

      projects.forEach(function (project) {
        var card = buildCard(project.article, project.anchor, feedDocument);
        if (card) list.appendChild(card);
      });
      if (list.children.length) section.hidden = false;
    })
    .catch(function () {
      /* Keep the optional section hidden if the portfolio feed is unavailable. */
    });
})();
