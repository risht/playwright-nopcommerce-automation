import type {
  FailureDetails,
  FailureClassification
} from './failure-classifier';

import type { AIDecisionEngine } from './decision-engine';

export class AIDecisionService {

  constructor(
    private readonly engine: AIDecisionEngine
  ) {}

  async analyzeFailure(
    failure: FailureDetails
  ): Promise<FailureClassification> {

    return await this.engine.classifyFailure(failure);
  }
}
