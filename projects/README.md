# Adding a portfolio case study

Use [`../templates/project-case-study.html`](../templates/project-case-study.html) as the starting point for every new detail page. Keep the shared hero, overview, highlights, gallery, related-work and CTA sections so new pages inherit the same typography, spacing, responsive behavior, header and footer.

## Checklist

1. Copy the template to `projects/<project-slug>.html`; replace every `{{PLACEHOLDER}}` with real project details. Keep claims grounded in supplied screenshots or confirmed project facts.
2. Add optimized screenshots under `images/<project-slug>/`. Write useful alt text, use real image width/height values, and keep screenshots in their original aspect ratio. Include a mobile capture when one exists.
3. Add a portfolio card to `portfolio.html` with:
   - a unique `data-project-order` and matching `data-project-tags` / `data-project-category-key` on the `<article>`;
   - an `<a class="portfolio-card__link">` with `data-project-open`, `data-project-page`, summary/category/services, and a mobile `data-project-image` when available;
   - the image-backed `.portfolio-card__media` and accessible project summary.
4. Use comma-separated, lowercase tags and a concise category key. Reuse existing vocabulary where it fits (for example, `ecommerce`, `wordpress`, `seo`, `ai`, `wellness`) so related work is discoverable. Add a new tag only when it describes the project distinctly.
5. Add gallery screenshots with descriptive alt text in the case-study page. The related-project script reads the tagged portfolio cards and ranks related work by shared category and tags automatically. The homepage latest-project feed hydrates from `portfolio.html`; mirror the new card in `index.html` only where a static fallback card is required by the existing homepage pattern.
6. Run all regression checks (`for f in tests/*.js; do node "$f" || exit 1; done`), plus `node --check assets/js/main.js` and `git diff --check`. Add a project-specific test for the new card/page and its image references.

The current portfolio cards carry the category/tag vocabulary and show examples of both screenshot-backed websites and digital products. Related projects are limited to three per page and update automatically when the portfolio feed changes.
