# Engaged BDC review feeds

Hosts the review widget and the daily Google review feeds used on dealer websites.

- `ebdc-reviews-widget.js`: the widget. A page loads it with
  `<script src="https://engagedbdc.github.io/reviews/ebdc-reviews-widget.js" defer></script>`
  and shows reviews in `<div class="ebdc-reviews" data-src="https://engagedbdc.github.io/reviews/reviews/STORE.json">…</div>`.
  Whatever HTML is inside that div stays on the page if the feed can't load.
- `reviews/STORE.json`: one feed per store, refreshed nightly from Google Business Profile (via Windsor.ai).
- `tools/make_feed.py`: turns raw Windsor.ai review rows into a feed file.

Stores: `walnut-creek-honda`, `oakland-acura`.
