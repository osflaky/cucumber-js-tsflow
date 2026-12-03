import { binding, given, then, when } from "cucumber-tsflow";
import * as messages from "@cucumber/messages";
import assert from "assert";
import { TestRunner } from "../support/runner";

@binding([TestRunner])
class HooksSteps {
  public constructor(private readonly runner: TestRunner) {}

  @given("a file named {string} with:")
  public writeFile(filePath: string, fileContent: string) {
    this.runner.dir.writeFile(filePath, fileContent);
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
      `Expected run to pass but it failed. Output:\n\n${lastRun.output}\n\n` +
        `Error Output:\n\n${lastRun.errorOutput}`,
    );
  }

  @then("the hook {string} was executed on scenario {string}")
  public checkHookExecuted(hookName: string, scenarioName: string) {
    const hook = this.runner.extractor.getHookByName(hookName);
    const envelopes = this.runner.lastRun.envelopes;

    const pickle = envelopes.find(
      (envelope) => envelope.pickle?.name === scenarioName,
    )?.pickle;
    assert.ok(pickle, `Scenario "${scenarioName}" was not found`);

    const testCases = envelopes
      .map((envelope) => envelope.testCase)
      .filter(
        (testCase): testCase is messages.TestCase =>
          testCase !== undefined && testCase.pickleId === pickle.id,
      );

    const hookStepIds = new Set(
      testCases.flatMap((testCase) =>
        testCase.testSteps
          .filter((testStep) => testStep.hookId === hook.id)
          .map((testStep) => testStep.id),
      ),
    );
    assert.ok(
      hookStepIds.size > 0,
      `Hook "${hookName}" is not part of scenario "${scenarioName}"`,
    );

    const testCaseIds = new Set(testCases.map((testCase) => testCase.id));
    const testCaseStartedIds = new Set(
      envelopes
        .map((envelope) => envelope.testCaseStarted)
        .filter(
          (started): started is messages.TestCaseStarted =>
            started !== undefined && testCaseIds.has(started.testCaseId),
        )
        .map((started) => started.id),
    );

    const executions = envelopes
      .map((envelope) => envelope.testStepFinished)
      .filter(
        (finished): finished is messages.TestStepFinished =>
          finished !== undefined &&
          hookStepIds.has(finished.testStepId) &&
          testCaseStartedIds.has(finished.testCaseStartedId),
      );

    assert.ok(
      executions.length > 0,
      `Hook "${hookName}" was not executed on scenario "${scenarioName}"`,
    );
    assert.ok(
      executions.every(
        (execution) =>
          execution.testStepResult.status ===
          messages.TestStepResultStatus.PASSED,
      ),
      `Hook "${hookName}" did not pass on scenario "${scenarioName}"`,
    );
  }
}

export = HooksSteps;
