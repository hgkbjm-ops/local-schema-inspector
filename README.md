# LocalSchema Inspector

A free, browser-based checker for LocalBusiness JSON-LD structured data. Paste a JSON-LD object or HTML containing one or more `application/ld+json` script blocks to inspect common implementation issues.

> **Project status:** Early development / MVP. This is an independent community tool, not a Google product, not a substitute for Google's Rich Results Test, and not a ranking predictor.

## What it currently does

- Parses raw JSON-LD or JSON-LD embedded in an HTML snippet.
- Finds common LocalBusiness types, including entities inside `@graph`.
- Checks the Google-documented `name` and `address` properties.
- Flags incomplete `PostalAddress` components for review.
- Suggests useful properties such as `telephone`, `url`, `image`, `geo`, `openingHoursSpecification`, `sameAs`, `description`, and `priceRange`.
- Displays an inspection summary and allows reports to be copied or downloaded as JSON.
- Runs entirely in the browser; pasted input is not sent to a server.

## What it does not do

- It does not crawl a live website or fetch third-party URLs.
- It does not validate every Schema.org type or property.
- It does not replace Google's Rich Results Test or Schema.org Validator.
- It does not guarantee rich-result eligibility, indexing, rankings, or visibility in AI search systems.
- It does not assess whether markup truthfully matches the visible page content.

## Run locally

Requirements: Node.js 20 or newer (only needed to run the tests), and a modern browser.

1. Download or clone this repository.
2. From the project folder, start a local static server, for example: `python -m http.server 8000`.
3. Open `http://localhost:8000` in a modern browser.
4. Select **Load sample** to inspect the example, or paste your own JSON-LD / HTML.

No build step or runtime dependency is required.

## Run tests

```bash
npm test
```

## Deploy with GitHub Pages

1. Push the repository to GitHub.
2. Open **Settings → Pages**.
3. Choose **Deploy from a branch**.
4. Select the `main` branch and `/ (root)` folder.
5. Save and wait for GitHub Pages to publish the static site.

## Validation basis

The initial checks are based on Google's Local Business structured data documentation. Google lists `name` and `address` as required LocalBusiness properties for its documented rich-result feature and recommends using the most specific applicable LocalBusiness subtype. Optional fields are treated as suggestions, not hard errors.

- [Google Search Central: Local Business structured data](https://developers.google.com/search/docs/appearance/structured-data/local-business)
- [Schema.org: LocalBusiness](https://schema.org/LocalBusiness)

Always verify markup against the current official documentation and test the deployed page with Google's tools.

## Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening an issue or pull request. Meaningful improvements include test cases, improved type recognition, clearer validation explanations, accessibility fixes, and documentation corrections.

## License

MIT. See [LICENSE](LICENSE).
