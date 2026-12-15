import type {
  FullConfig,
  FullResult,
  Reporter,
  TestCase,
  TestResult
} from '@playwright/test/reporter';

import { MockJevAdapter } from '../ai/jev-adapter';
import { AIDecisionService } from '../ai/ai-decision-service';
import { ConfidenceEvaluator } from '../ai/confidence-evaluator';

export default class AIFailureReporter implements Reporter {

  private readonly aiService = new AIDecisionService(
    new MockJevAdapter()
  );
  private readonly confidenceEvaluator = new ConfidenceEvaluator();

  async onTestEnd(
    test: TestCase,
    result: TestResult
  ): Promise<void> {

    if (result.status !== 'failed' || !result.error) {
      return;
    }

    const failure = {
      testName: test.title,
      errorMessage: result.error.message ?? 'Unknown error',
      stackTrace: result.error.stack ?? 'Unknown stack trace'
    };

    const classification =
      await this.aiService.analyzeFailure(failure);
    const evaluation =
      this.confidenceEvaluator.evaluate(classification);

    console.log('\n========== AI FAILURE ANALYSIS ==========');
    console.log('Test:', failure.testName);
    console.log('Category:', classification.category);
    console.log('Confidence:', classification.confidence);
    console.log('Confidence Level:', evaluation.level);
    console.log('Human Review Required:', evaluation.requiresHumanReview);
    console.log('Recommendation:', evaluation.recommendation);
    console.log('Reasoning:', classification.reasoning);
    console.log('=========================================\n');
  }
}