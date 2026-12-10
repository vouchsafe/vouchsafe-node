import * as core from '../../../../core';
import { CaseStatus, caseStatus } from './CaseStatus';
import { IdentityProfile, identityProfile } from './IdentityProfile';
import {
  ClaimDetails,
  claimDetails,
  claimDetailsRequest,
  claimDetailsResponse,
} from './ClaimDetails';
import {
  VerificationCheck,
  verificationCheck,
  verificationCheckRequest,
  verificationCheckResponse,
} from './VerificationCheck';
import {
  VerificationEnrichment,
  verificationEnrichment,
  verificationEnrichmentRequest,
  verificationEnrichmentResponse,
} from './VerificationEnrichment';
import {
  CertifiedDetails,
  certifiedDetails,
  certifiedDetailsRequest,
  certifiedDetailsResponse,
} from './CertifiedDetails';

export interface GetVerificationResponse {
  /** Unique ID for tracking a verification session over time. */
  id: string;
  status: CaseStatus;
  /** When it was originally requested or begun. */
  created_at: string;
  /** When the personal data for this verification was erased to fulfil an erasure request, or `null`
if it has not been erased. The status and timestamps are retained, but personal data fields
(`claim_details`, check `extracted_details`, artefacts and enrichments) will be empty once erased. */
  erased_at?: string | null;
  /** Email of the operator who erased the personal data, or `null` if it has not been erased. */
  erased_by?: string | null;
  /** When the user will stop getting reminders. */
  expires_at: string;
  /** The originally supplied email address. */
  email: string | null;
  /** The URL to send the user to once they're verified. If null, the flow's URL is used. */
  redirect_url: string | null;
  /** The URL to send the user to when they've finished but there's no outcome yet, such as when the status is `ReadyForReview`. If null, the flow's URL is used. */
  pending_redirect_url: string | null;
  /** The URL to send the user to when the verification ends without them being verified, such as when the status is `Refused` or `LockedOut`. Not used for expired verifications. If null, the flow's URL is used. */
  failure_redirect_url: string | null;
  /** The verification flow it belongs to. */
  flow_id?: string | null;
  /** To be deprecated - Use flow_id instead. */
  workflow_id?: string | null;
  /** An identifier from your own systems, to avoid needing to store Vouchsafe's own ID Provided at request time. */
  external_id: string | null;
  identity_profile?: IdentityProfile;
  claim_details: ClaimDetails;
  /** The evidence collected and validated. */
  checks: VerificationCheck[];
  /** The enrichments performed on the verification. */
  enrichments: VerificationEnrichment[];
  /** UK DVS trust framework certified check details. Only present for certified (Right to Work, Right to Rent, DBS) verifications. */
  certified_details?: CertifiedDetails;
}

/**
 * Cast schema for the GetVerificationResponse model — a bare identity (see cast.ts): this
 * export is never itself used for wire<->app rename, only referenced by name from other files.
 */
export const getVerificationResponse = core.cast.identity<GetVerificationResponse>();

/**
 * Cast schema for mapping API responses to the GetVerificationResponse application shape.
 * Renames wire keys to idiomatic property names; performs no validation (see cast.ts).
 */
export const getVerificationResponseResponse = core.cast.object(
  (raw: any): any => {
    if (raw === null || raw === undefined) {
      return raw;
    }
    const __declaredKeys = new Set<string>([
      'id',
      'status',
      'created_at',
      'erased_at',
      'erased_by',
      'expires_at',
      'email',
      'redirect_url',
      'pending_redirect_url',
      'failure_redirect_url',
      'flow_id',
      'workflow_id',
      'external_id',
      'identity_profile',
      'claim_details',
      'checks',
      'enrichments',
      'certified_details',
    ]);
    const __extras: { [key: string]: unknown } = {};
    for (const __key of globalThis.Object.keys(raw as object)) {
      if (!__declaredKeys.has(__key)) {
        __extras[__key] = (raw as { [key: string]: unknown })[__key];
      }
    }
    return {
      ...__extras,
      id: raw['id'],
      status: raw['status'],
      created_at: raw['created_at'],
      erased_at: raw['erased_at'],
      erased_by: raw['erased_by'],
      expires_at: raw['expires_at'],
      email: raw['email'],
      redirect_url: raw['redirect_url'],
      pending_redirect_url: raw['pending_redirect_url'],
      failure_redirect_url: raw['failure_redirect_url'],
      flow_id: raw['flow_id'],
      workflow_id: raw['workflow_id'],
      external_id: raw['external_id'],
      identity_profile: raw['identity_profile'],
      claim_details:
        raw['claim_details'] == null
          ? raw['claim_details']
          : claimDetailsResponse.parse(raw['claim_details']),
      checks: raw['checks'],
      enrichments: raw['enrichments'],
      certified_details:
        raw['certified_details'] == null
          ? raw['certified_details']
          : certifiedDetailsResponse.parse(raw['certified_details']),
    };
  },
  [
    'id',
    'status',
    'created_at',
    'expires_at',
    'email',
    'redirect_url',
    'pending_redirect_url',
    'failure_redirect_url',
    'external_id',
    'claim_details',
    'checks',
    'enrichments',
  ],
);

/**
 * Cast schema for mapping the GetVerificationResponse application shape to API requests.
 * Renames idiomatic property names back to wire keys; performs no validation (see cast.ts).
 */
export const getVerificationResponseRequest = core.cast.object(
  (raw: any): any => {
    if (raw === null || raw === undefined) {
      return raw;
    }
    return {
      id: raw['id'],
      status: raw['status'],
      created_at: raw['created_at'],
      erased_at: raw['erased_at'],
      erased_by: raw['erased_by'],
      expires_at: raw['expires_at'],
      email: raw['email'],
      redirect_url: raw['redirect_url'],
      pending_redirect_url: raw['pending_redirect_url'],
      failure_redirect_url: raw['failure_redirect_url'],
      flow_id: raw['flow_id'],
      workflow_id: raw['workflow_id'],
      external_id: raw['external_id'],
      identity_profile: raw['identity_profile'],
      claim_details:
        raw['claim_details'] == null
          ? raw['claim_details']
          : claimDetailsRequest.parse(raw['claim_details']),
      checks: raw['checks'],
      enrichments: raw['enrichments'],
      certified_details:
        raw['certified_details'] == null
          ? raw['certified_details']
          : certifiedDetailsRequest.parse(raw['certified_details']),
    };
  },
  [
    'id',
    'status',
    'created_at',
    'expires_at',
    'email',
    'redirect_url',
    'pending_redirect_url',
    'failure_redirect_url',
    'external_id',
    'claim_details',
    'checks',
    'enrichments',
  ],
);
