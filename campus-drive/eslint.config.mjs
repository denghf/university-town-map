const simulationFiles = [
  'src/{navigation,cityWalls,cityPlaces,flight}.js',
  'src/interior/profile.js',
  'src/flight/*.js',
  'src/world/*{Motion,Routes}.js',
  'src/world/{transit,eastHill,districtClearance}.js',
  'src/sysu/geo.js',
  'src/town/{points,directions}.js',
]
import globals from 'globals'

export default [
  {
    files: ['src/**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      globals: {
        ...globals.browser,
        __STATIC_EXTERIOR__: 'readonly',
        __TEST__: 'readonly',
        __WEB__: 'readonly',
      },
    },
    rules: {
      'no-undef': 'error',
      'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none' }],
      'no-duplicate-imports': 'error',
      'no-dupe-args': 'error',
      'no-dupe-keys': 'error',
      'no-unreachable': 'error',
      'no-func-assign': 'error',
      'no-const-assign': 'error',
    },
  },
  {
    files: [...simulationFiles, 'src/shared/*.js'],
    rules: {
      'no-restricted-globals': [
        'error',
        'document',
        'window',
        'navigator',
        'localStorage',
        'sessionStorage',
        'requestAnimationFrame',
      ],
    },
  },
]
