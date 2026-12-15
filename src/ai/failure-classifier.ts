export type FailureCategory =
  | 'application_bug'
  | 'locator_issue'
  | 'test_data_issue'
  | 'environment_issue'
  | 'assertion_issue'
  | 'unknown';

export interface FailureDetails {
  testName: string;
  errorMessage: string;
  stackTrace?: string;
}

export interface FailureClassification {
  category: FailureCategory;
  confidence: number;
  reasoning: string;
}
