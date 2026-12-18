module.exports = {
  testEnvironment: '<rootDir>/jest/environment.js',
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.ts'],
  testPathIgnorePatterns: [
    '/node_modules/',
    '<rootDir>/backend/',
    '<rootDir>/e2e/',
    '<rootDir>/evals/',
  ],
  moduleNameMapper: {
    '\\.module\\.css$': '<rootDir>/jest/cssModuleStub.js',
    '\\.svg$': '<rootDir>/jest/fileStub.js',
  },
};
