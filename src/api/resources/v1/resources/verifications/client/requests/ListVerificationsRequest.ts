import { CaseStatus, caseStatus } from '../../../../types/CaseStatus';

export interface ListVerificationsRequest {
  /** Optional status filter. */
  status?: CaseStatus;
}
