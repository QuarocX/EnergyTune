const { version } = require('./package.json');

// app.json holds the static config. The app version comes from package.json,
// which semantic-release updates, so there is one place to look.
module.exports = ({ config }) => ({ ...config, version });
