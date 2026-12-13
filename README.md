# Kimberley’s Nail Academy

Independent website concept for accredited Gel Polish and E-File training in Upton, Wirral. The manicure guide gives visitors the treatment name to select in the existing BookSolo menu. The course enquiry drafts stay on the device unless the visitor copies and sends them.

The static website is in `docs/`. It uses HTML, CSS, vanilla JavaScript and a short WebGL effect with a static fallback. It is labelled as a concept and has a `noindex` directive.

## Local preview and checks

```sh
npm ci
npx playwright install chromium
npm run check
npm test
npm run dev
```

Open [the local preview](http://127.0.0.1:4192/Kimberley-s-Nail-Academy/). The dev server uses the same path as GitHub Pages. The test command starts its own server. Set `PORT` when starting a second development server or `KIM_DEMO_URL` when testing an existing deployment. Playwright and axe-core are development dependencies.

See the [design notes](DESIGN.md), [asset sources and image prompts](ASSETS.md), [copy review](COPY-REVIEW.md) and [demo handoff](DEMO-HANDOFF.md).
