# Bộ Bài — guide for Claude Code

British English flashcards for a Vietnamese speaker, served by GitHub Pages at https://nassim55.github.io/bo-bai/. It is a copy of Il Mazzo (`~/Documents/il-mazzo`); look there for how the engine works. **The design log is `docs/decisions.md`**: read it before changing a feature, and add a dated entry for each decision.

## Read the code's names the other way round

The engine was written for Italian. In the code, `it` / `italian` is the language learnt (**English** here) and `en` / `english` is the learner's own (**Vietnamese** here). Direction `'en-it'` is Vietnamese → English (the default); `'it-en'` is English → Vietnamese. Section keys keep Il Mazzo's names (`mipiace` is Articles, `sidice` is Say it with be, `participi` is Past simple, `presente` is Present simple, `avverbi` is Small words) because stores and routes hang off them. Two grammar sections are joined: `determiners` (*A, the, my*) is `mipiace` + `possessives`, and `expressions` is `sidice` + `phrases`. They have `parts` and no stores of their own; the old sections stay in `SUBJECTS` for their data and stores, and `RETIRED` sends their addresses, hands and rounds on.

## Content

- The words live in `content/*.json`. **Edit those, then run `node tools/build-data.js`**, which rewrites the matching blocks of `data.js`. Never hand-edit those blocks in `data.js`.
- Scenes (pictures to name, from Il Mazzo's Le scene) live in `scenes.js`, built by `tools/scenes/build.js` (build-data.js runs it): Il Mazzo's drawings, copied byte for byte, and `tools/scenes/names.js`, which names each thing by a Bộ Bài noun. Never hand-edit `scenes.js`. A noun a picture uses must stay in the deck, or the build fails.
- `content/italian-source.json` is frozen from Il Mazzo. It holds the topic lists and frequency orders the English words were mapped from.
- British spelling and usage throughout (colour, flat, queue). Every Vietnamese prompt in a section is unique; the start-up check (`validateSubjects`, `validateEnglish`) warns otherwise, and the tests fail on any warning.
- A native Vietnamese speaker reviews the prompts. Keep the open questions in `docs/decisions.md`.

## Rules that protect the user's data

- **Bộ Bài shares its origin with Il Mazzo** (`nassim55.github.io`): the same localStorage, Cache Storage and sync server. Every key goes through `mzStore` (the `bo-bai:` prefix) and every synced key through `syncWire`. Never use `localStorage` directly, and never name a cache without the `bo-bai-` prefix.
- Never rename saved-data keys (they keep Il Mazzo's names under the prefix).
- Sync uses Il Mazzo's Worker. Sign-in checks the learner's email against that Worker's `ALLOWED_EMAILS` secret, in the il-mazzo repository.

## Workflow for every change

1. Make the change (content in `content/`, then `node tools/build-data.js`; code in `app.js`; styles in `app.css`).
2. Add or update tests in `tests/` (`tests/bobai.test.js` covers the English checkers).
3. Run `tools/stamp.sh`.
4. Run `npm test`. Every suite must pass.
5. Commit and push to `main`. GitHub Actions tests it and publishes the files in `site-files.txt`.

## Security policy

Scripts come only from the site's own files and Google's sign-in. Never add an inline `<script>` or an `on…=` handler (the `csp` suite checks this).
