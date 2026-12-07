import { AlertAccountStatus, alertAccountStatus } from '../../../../types/AlertAccountStatus';

export interface ListAccountsRequest {
  /** Filter by alert status */
  status?: AlertAccountStatus;
  /** Cursor for pagination (ID of last item from previous page) */
  cursor?: string;
}
