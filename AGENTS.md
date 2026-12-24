# EnergyTune

React Native app (Expo SDK 57, JavaScript, no TypeScript) for logging energy and stress three times a day. Runs on iOS, Android and web. There is no backend.

## Rules that are easy to break

- **Nothing leaves the device.** No analytics, tracking, remote APIs or model downloads. This is the product's main promise.
- **Never log what users write.** Entries are private. Do not print sources or notes to the console, not even while debugging.
- **Never lose entries.** They live in one AsyncStorage key, `energytune_entries`, keyed by date. Read, merge and write; do not overwrite. Changes to the format must still read old data.
- **Dates are local `YYYY-MM-DD` strings.** Use `formatDate`, `parseLocalDate` and `getTodayString` from `src/utils/helpers.js`. `toISOString()` and `new Date('2026-01-31')` use UTC and give the wrong day.
- **Ratings are 1 to 10, or `null` for "not logged".** Never treat `null` as 0.

## Commands

```bash
npm ci                 # install
npm run lint           # ESLint; errors fail CI
npm test               # Jest
npm run test:ci        # Jest with the minimum coverage CI requires
npm run check          # lint and tests
npm run demo-data      # writes demo-data.json, import it under Profile
npx expo start         # development server
```

Add or update packages with `npx expo install <package>`, not `npm install`, so versions match the Expo SDK.

## Where things are

| Path | Contents |
|---|---|
| `src/screens` | One file per screen |
| `src/components` | UI, grouped by feature |
| `src/services` | Storage, notifications, weekly summary |
| `src/insights` | Analysis. Pure functions without React, fully tested |
| `src/config/texts.js` | All text shown to users |
| `src/config/theme.js` | Colours and typography, light and dark |
| `scripts/demoData.js` | Demo entries with known effects, also used by the tests |

## The analysis (`src/insights`)

- `topics.js` turns free text into topics. The first match in the list wins, so put specific topics before general ones. "Good sleep" and "bad sleep" must stay separate topics.
- `model.js` estimates each topic's effect with a Bayesian regression that accounts for weekends, trends, other topics and carry-over between days.
- `insights.js` decides what is shown as "clear", "early sign" or "no clear effect".
- `trends.js` prepares chart points and averages.

The tests run the analysis on simulated diaries where the real effects are known. After changing the model or its limits, those tests must still pass. Do not loosen them to make a change fit.

Findings show what goes together, not what causes what. Keep the wording that way.

## Releases

- Commits follow [Conventional Commits](https://www.conventionalcommits.org/). `feat:` and `fix:` create a release, `chore:` does not.
- Work happens on `dev` or feature branches. A push to `main` runs the checks and then semantic-release.
- The app version comes from `package.json`, which semantic-release updates. Do not edit it by hand.
- The checks in `.github/workflows/ci.yml` must pass first: lint with privacy rules, tests with minimum coverage, security audit, bundling and native project generation.
- `ios/` and `android/` are generated and not in git. Change native settings in `app.json`. Only `ios/ci_scripts` is tracked, for Xcode Cloud.
- Xcode Cloud also builds every push to `main` and sends it to TestFlight. A release pushes twice (the change, then the version bump), and auto-cancel keeps only the second build, which has the right version.
- `./build-testflight.sh` builds the signed iOS app and raises the build number in `app.json`.
