// Jev Choice adapter placeholder.
import type {
  FailureDetails,
  FailureClassification
} from './failure-classifier';

import type { AIDecisionEngine } from './decision-engine';

/**
 * MOCK IMPLEMENTATION
 * Simulates Jev Choice responses.
 * Does not make live AI API calls.
 */
export class MockJevAdapter implements AIDecisionEngine {

  async classifyFailure(
    failure: FailureDetails
  ): Promise<FailureClassification> {

    const error = failure.errorMessage.toLowerCase();

    if (
      error.includes('locator') ||
      error.includes('not visible') ||
      error.includes('not found')
    ) {
      return {
        category: 'locator_issue',
        confidence: 0.90,
        reasoning: 'Mock result: Locator-related error detected.'
      };
    }

    if (
      error.includes('timeout') ||
      error.includes('net::') ||
      error.includes('network')
    ) {
      return {
        category: 'environment_issue',
        confidence: 0.85,
        reasoning: 'Mock result: Timeout or network-related error detected.'
      };
    }

    if (
      error.includes('expect') ||
      error.includes('assertion')
    ) {
      return {
        category: 'assertion_issue',
        confidence: 0.88,
        reasoning: 'Mock result: Assertion-related error detected.'
      };
    }

    return {
      category: 'unknown',
      confidence: 0.50,
      reasoning: 'Mock result: Failure could not be classified confidently.'
    };
  }
}