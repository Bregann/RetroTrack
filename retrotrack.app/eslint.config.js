// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const storybook = require('eslint-plugin-storybook');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', 'storybook-static/*'],
  },
  // Stories follow Storybook's own rules (named exports, no bare renderer imports and so on)
  ...storybook.configs['flat/recommended'],
]);
