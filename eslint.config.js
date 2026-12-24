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
  {
    files: ['App.js', 'src/**/*.js'],
    rules: {
      // Entries are private: they must not end up in device logs or on a server
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'no-restricted-globals': [
        'error',
        ...['fetch', 'XMLHttpRequest', 'WebSocket'].map((name) => ({ name, message: 'EnergyTune never sends data anywhere.' })),
      ],
    },
  },
  { files: ['**/__tests__/**', 'jest.setup.js'], languageOptions: { globals: globals.jest } },
]);
