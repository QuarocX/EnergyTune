#!/bin/sh
# Xcode Cloud runs this after cloning the repository. The Xcode project is not in git,
# so it is generated here before Xcode Cloud builds it.
set -eu

export LANG=en_US.UTF-8
export CI=true # Xcode Cloud sets "TRUE", which Expo does not accept
export HOMEBREW_NO_AUTO_UPDATE=1

cd "$CI_PRIMARY_REPOSITORY_PATH"

brew install node@24
PATH="$(brew --prefix node@24)/bin:$PATH"
export PATH
npm ci

# Xcode Cloud does not wait for the GitHub checks, so stop here if they would fail
npm run lint
npm run test:ci

# --clean also removes this folder, so bring it back from git
npx expo prebuild --platform ios --clean --no-install
git checkout -- ios/ci_scripts

cd ios
# Used by the build steps inside Xcode, which do not see the variables above
{
  echo "export NODE_BINARY=$(command -v node)"
  echo "export CI=true"
} > .xcode.env.local
pod install
