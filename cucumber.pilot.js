// Pilot: support files + prepare.ts (hooks) + only these step files.
module.exports = {
  "default": {
    "requireModule": [
      "ts-node/register"
    ],
    "require": [
      "cucumber-tsflow-specs/src/support/**/*.ts",
      "cucumber-tsflow-specs/src/step_definitions/prepare.ts",
      "cucumber-tsflow-specs/src/step_definitions/pilot_generated.ts"
    ],
    "tags": "not @oldApis",
    "worldParameters": {
      "foo": "bar"
    }
  }
};
