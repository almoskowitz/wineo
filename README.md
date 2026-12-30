# Wineo

Finds the wine on a restaurant list that you'll *both* like.

Wineo keeps a taste profile for each of two people, picks bottles that suit both, and works out whether a bottle, a half or separate glasses makes more sense. It learns from how each of you rated what you drank.

**Status:** early v1. The restaurant list is invented sample data, or typed in by hand. Photo scanning isn't built yet.

## Run it

```sh
npm install
npm run dev        # http://localhost:3000
npm test
npm run typecheck
```

## How it works

- `src/core` holds the logic as plain TypeScript, with no UI or network.
  - `taste.ts`: a small Bayesian linear model per person over six traits (body, acid, tannin, oak, fruit, funk). It tracks its own uncertainty.
  - `recommend.ts`: the three picks, and bottle vs. half vs. glasses. Pairs are scored mostly by whoever likes the wine least.
  - `styles.ts`, `food.ts`: hand-set wine style profiles and food pairings.
  - `sample.ts`: an invented wine list.
- `src/components/store.tsx` saves everything to the browser's local storage.

Rules worth keeping:

- Only recommend wines that are on the list.
- Say when a shop price is unknown. Never guess one silently.
- Keep a rating hidden, and out of the model, until everyone who drank the bottle has rated it.

## Known limits

- Data lives on one device, so two people rate by passing the phone.
- Wines are described by style, so two different Barolos look identical to the model.
- Style profiles, pairings and scoring thresholds are judgement calls, not fitted to data.

Real wine lists and personal ratings don't belong in this public repo. `/private/` is git-ignored for them.
