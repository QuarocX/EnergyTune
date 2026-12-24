const { version } = require('./package.json');

// app.json holds the static config. The app version comes from package.json,
// which semantic-release updates, so there is one place to look.
// The team ID is only needed for signing. Xcode Cloud sets CI_TEAM_ID.
const appleTeamId = process.env.CI_TEAM_ID ?? process.env.APPLE_TEAM_ID;

module.exports = ({ config }) => ({
  ...config,
  version,
  ios: { ...config.ios, ...(appleTeamId && { appleTeamId }) },
});
