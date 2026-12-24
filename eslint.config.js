const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const globals = require('globals');

module.exports = defineConfig([
  expoConfig,
  { ignores: ['node_modules/', 'dist/', 'ios/', 'android/', '.expo/'] },
  {
    // These rules only matter with the React Compiler, which this app does not use.
    rules: {
      'react-hooks/immutability': 'off',
      'react-hooks/purity': 'off',
      'react-hooks/refs': 'off',
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/static-components': 'off',
    },
  },
  { files: ['**/__tests__/**', 'jest.setup.js'], languageOptions: { globals: globals.jest } },
]);
