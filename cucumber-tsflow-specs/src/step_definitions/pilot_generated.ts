import * as messages from "@cucumber/messages";
import assert from "assert";
import { binding, given, then, when } from "cucumber-tsflow";
import { TestRunner } from "../support/runner";

@binding([TestRunner])
class HookSteps {
  public constructor(private readonly runner: TestRunner) {}

  @given("a file named {string} with:")
  public writeFile(filePath: string, content: string) {
    this.runner.dir.writeFile(filePath, content);
  }

  @when("I run cucumber-js")
  public async runCucumber() {
    await this.runner.run();
  }

  @then("it passes")
  public checkPassed() {
    const { lastRun } = this.runner;

    assert.ok(
      lastRun.error == null,
      `Last run errored unexpectedly. Output:\n\n${lastRun.output}\n\n` +
        `Error Output:\n\n${lastRun.errorOutput}`,
    );
  }

  @then("the hook {string} was executed exactly once on scenario {string}")
  public checkHookExecutedOnce(hookName: string, scenarioName: string) {
    const hook = this.runner.extractor.getHookByName(hookName);
    const { envelopes } = this.runner.lastRun;

    const pickles = envelopes
      .map((envelope) => envelope.pickle)
      .filter(
        (pickle): pickle is messages.Pickle =>
          pickle !== undefined && pickle.name === scenarioName,
      );

    assert.strictEqual(
      pickles.length,
      1,
      `Expected exactly one scenario named "${scenarioName}"`,
    );

    const pickleId = pickles[0].id;

    const hookStepIds = new Set(
      envelopes
        .map((envelope) => envelope.testCase)
        .filter(
          (testCase): testCase is messages.TestCase =>
            testCase !== undefined && testCase.pickleId === pickleId,
        )
        .flatMap((testCase) => testCase.testSteps)
        .filter((testStep) => testStep.hookId === hook.id)
        .map((testStep) => testStep.id),
    );

    const executions = envelopes.filter(
      (envelope) =>
        envelope.testStepFinished !== undefined &&
        hookStepIds.has(envelope.testStepFinished.testStepId),
    );

    assert.strictEqual(
      executions.length,
      1,
      `Expected hook "${hookName}" to be executed exactly once on scenario "${scenarioName}", ` +
        `but it was executed ${executions.length.toString()} times`,
    );
  }
}

export = HookSteps;
