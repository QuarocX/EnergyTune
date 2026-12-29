## [1.4.0](https://github.com/QuarocX/EnergyTune/compare/v1.3.0...v1.4.0) (2026-12-29)

### ✨ Features

* **analytics:** use one time frame for the whole page ([030ed30](https://github.com/QuarocX/EnergyTune/commit/030ed30b6a7c5772145e353b24c22a5e08137542))

## [1.3.0](https://github.com/QuarocX/EnergyTune/compare/v1.2.0...v1.3.0) (2026-12-24)

### ✨ Features

* **analytics:** suggest what to try and split effects into short lists ([82dbda2](https://github.com/QuarocX/EnergyTune/commit/82dbda2e37423c00d5d5879add83718ad6b24e90))

### 🏗️ Build

* **ios:** stop Xcode Cloud builds when lint or tests fail ([70e4071](https://github.com/QuarocX/EnergyTune/commit/70e4071db470fb004abd72bf5d304d784dfb17fa))

## [1.2.0](https://github.com/QuarocX/EnergyTune/compare/v1.1.0...v1.2.0) (2026-12-24)

### ✨ Features

* **analytics:** redesign analytics around clear effects and a new chart ([20b6bd7](https://github.com/QuarocX/EnergyTune/commit/20b6bd7232ba911941286278026e9faed1c8391e))
* **analytics:** show certainty per rating and compare only with enough days ([e142b00](https://github.com/QuarocX/EnergyTune/commit/e142b004cde8c931f66eaff63a77223aa9de950e))
* **insights:** estimate what lifts and drains energy with an on-device model ([3ecc331](https://github.com/QuarocX/EnergyTune/commit/3ecc33150d67ba37da7e662a65705345d78f7a60))

### 🐛 Fixes

* keep line breaks in CSV imports, validate imported values and repair haptics ([63a40a4](https://github.com/QuarocX/EnergyTune/commit/63a40a44fcb5a7a199f5fe8153be92080ece7510))
* **summary:** say that weekly topics come from the user's own notes ([6cc0caa](https://github.com/QuarocX/EnergyTune/commit/6cc0caa75d40b8b8b8af3d18fc495c13b3aa3dc3))

### 📝 Documentation

* add AGENTS.md and correct setup instructions ([d214e5c](https://github.com/QuarocX/EnergyTune/commit/d214e5c0b1bbcfa474883c430071753aa2f1f1e1))
* describe the release checks and generated native projects ([3cdf897](https://github.com/QuarocX/EnergyTune/commit/3cdf8971e02da61ebfc525b4b10543d40e01efa3))

### 🏗️ Build

* **deps:** update Expo SDK 57 patches and drop unused keyboard package ([1abafb0](https://github.com/QuarocX/EnergyTune/commit/1abafb0b70d0dc2e661d611817aa73ff89203674))
* **ios:** add the Xcode Cloud script that generates the project ([c49aa51](https://github.com/QuarocX/EnergyTune/commit/c49aa5146eec7ebdc501b88452ba8e47121c6845))
* use package.json as the only app version and allow EAS store builds ([b215f11](https://github.com/QuarocX/EnergyTune/commit/b215f1103a69628fb48856391f4c3f9f7e898795))

### 👷 CI

* enforce privacy rules, coverage, audit and native project checks ([6e2ab4d](https://github.com/QuarocX/EnergyTune/commit/6e2ab4dab33d86b7c136f9b332c40dd1af04351c))
* run lint, tests and bundling before every release ([64cafb1](https://github.com/QuarocX/EnergyTune/commit/64cafb147b5dbfa90cad6a8484abfed609538655))

### 🔧 Chores

* **ios27:** updated packages for ios27 and adopted notifications when fille dalready ([5702212](https://github.com/QuarocX/EnergyTune/commit/5702212592a50c97d5d0cf02de64dff4439b43c2))
* **small-fixes:** change notification default number! ([46d828e](https://github.com/QuarocX/EnergyTune/commit/46d828e1b98a3aab37e526722e8e717596ee604d))

## [1.1.0](https://github.com/QuarocX/EnergyTune/compare/v1.0.1...v1.1.0) (2026-03-29)

### ✨ Features

* **stress:** improved stress emoji formulations ([e2fbbec](https://github.com/QuarocX/EnergyTune/commit/e2fbbec7d124e79d3f54825b526e42c3b8003ffa))
* **testflight:** energytune now available and adopted for apple testflight ([df0e86d](https://github.com/QuarocX/EnergyTune/commit/df0e86d8a66cff16039255fec7a1cd240450c77c))

### 🔧 Chores

* **backmerge:** merge main into dev ([f245aed](https://github.com/QuarocX/EnergyTune/commit/f245aed49c05f6dcff0ded0a2fa1d801a3f7f4bf))

## [1.0.1](https://github.com/QuarocX/EnergyTune/compare/v1.0.0...v1.0.1) (2026-01-25)

### 🐛 Fixes

* **visualisation:** changed stress emojis ([dbbd6ce](https://github.com/QuarocX/EnergyTune/commit/dbbd6ce01f4f77dc1a5727bc81924dd24184193d))

### 🔧 Chores

* **backmerge:** merge main into dev ([fa1f535](https://github.com/QuarocX/EnergyTune/commit/fa1f535f7afa3c9a7310648e3044b9e438df7ef8))
* **readme:** add semantic release information to readme ([c6ca767](https://github.com/QuarocX/EnergyTune/commit/c6ca7672263cc50bfb7e835269374ba3c5b2f899))

## 1.0.0 (2026-01-25)

### ✨ Features

* add semantic release ([6633826](https://github.com/QuarocX/EnergyTune/commit/663382617e5ef0457d8898fd28e53d81b79784fb))
* add semantic release ([aad3a66](https://github.com/QuarocX/EnergyTune/commit/aad3a6674a189fc72e0b572e8edfcb9c19dc90f0))

### 🐛 Fixes

* **semantic release:** fix release pipeline ([e57735b](https://github.com/QuarocX/EnergyTune/commit/e57735bb51cd3254a0985d2dc4fc23f1fb30c790))
* **semantic release:** fix release pipeline ([faa01f2](https://github.com/QuarocX/EnergyTune/commit/faa01f2f31b79724e2f2ad6553e0ea5a99aa1d0f))
