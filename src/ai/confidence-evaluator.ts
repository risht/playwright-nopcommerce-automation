import type {
  FailureClassification
} from './failure-classifier';

export type ConfidenceLevel =
  | 'high'
  | 'medium'
  | 'low';

export interface ConfidenceEvaluation {
  level: ConfidenceLevel;
  requiresHumanReview: boolean;
  recommendation: string;
}

export class ConfidenceEvaluator {

  evaluate(
    classification: FailureClassification
  ): ConfidenceEvaluation {

    const confidence = classification.confidence;

    if (confidence >= 0.85) {
      return {
        level: 'high',
        requiresHumanReview: false,
        recommendation: 'High-confidence classification. Review the suggested category.'
      };
    }

    if (confidence >= 0.65) {
      return {
        level: 'medium',
        requiresHumanReview: true,
        recommendation: 'Medium-confidence classification. Human verification recommended.'
      };
    }

    return {
      level: 'low',
      requiresHumanReview: true,
      recommendation: 'Low-confidence classification. Manual investigation required.'
    };
  }
}
