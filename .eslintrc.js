/*
 * Eslint config file
 * Documentation: https://eslint.org/docs/user-guide/configuring/
 * Install the Eslint extension before using this feature.
 */
module.exports = {
  env: {
    es6: true,
    browser: true,
    node: true,
  },
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
  },
  globals: {
    wx: true,
    App: true,
    Page: true,
    getCurrentPages: true,
    getApp: true,
    Component: true,
    Behavior: true,
    __wxConfig: 'readonly',
    requirePlugin: true,
    requireMiniProgram: true,
  },
  extends: 'eslint:recommended',
  // no-undef 是底线：模块里没有全局 app，App/Page 方法内的 app.xxx 在运行时才会 ReferenceError
  rules: {
    'no-unused-vars': ['error', { args: 'none' }],
    'no-empty': ['error', { allowEmptyCatch: true }],
  },
}
