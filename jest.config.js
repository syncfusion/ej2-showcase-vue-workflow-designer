module.exports = {
  preset: '@vue/cli-plugin-unit-jest/presets/typescript-and-babel',
  testEnvironment: 'jsdom',
  testMatch: ['<rootDir>/tests/**/*.spec.ts'],
  globals: { __BACKEND_BASE_URL__: '', __AI_ASSIST_URL__: '' },
  moduleNameMapper: { '\\.(css|svg)$': '<rootDir>/tests/stub.js', '^@/(.*)$': '<rootDir>/src/$1' }
};
