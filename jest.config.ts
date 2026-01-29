// jest.config.ts
import type { Config } from 'jest';

const config: Config = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: 'src',
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
  },
  moduleNameMapper: {
    '^@auth/(.*)$': '<rootDir>/auth/$1',
    '^@families/(.*)$': '<rootDir>/families/$1',
    '^@shared/(.*)$': '<rootDir>/shared/$1',
    '^@source-form/(.*)$': '<rootDir>/source-form/$1',
  },
  testEnvironment: 'node',
};

export default config;
