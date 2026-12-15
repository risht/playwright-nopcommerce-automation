import {
  FailureDetails,
  FailureClassification
} from './failure-classifier';

export interface AIDecisionEngine {
  classifyFailure(
    failure: FailureDetails
  ): Promise<FailureClassification>;
}
