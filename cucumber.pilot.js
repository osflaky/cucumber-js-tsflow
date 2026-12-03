// Pilot: support files + prepare.ts (hooks) + only these step files.
module.exports = {
  "default": {
    "requireModule": [
      "ts-node/register"
    ],
    "require": [
      "cucumber-tsflow-specs/src/support/**/*.ts",
      "cucumber-tsflow-specs/src/step_definitions/prepare.ts",
      "cucumber-tsflow-specs/src/step_definitions/file_steps.ts",
      "cucumber-tsflow-specs/src/step_definitions/cucumber_steps.ts",
      "cucumber-tsflow-specs/src/step_definitions/scenario_steps.ts"
    ],
    "tags": "not @oldApis",
    "worldParameters": {
      "foo": "bar"
    }
  }
};
