import type { KeyboardEvent } from 'react';
import dayjs from 'dayjs';
import type { FormRule } from 'antd';
import type { Address, WorkDetails } from '../types/models';

// Nested date fields that need dayjs <-> 'YYYY-MM-DD' string conversion around an antd Form.
export const CAREER_DATE_FIELDS = ['dateOfInterview', 'joiningDate', 'reJoiningDate', 'fromDate', 'tillDate'] as const;
export const COMPLIANCE_DATE_FIELDS = ['passportValidFrom', 'passportValidTo', 'aepDate', 'avsecValidFrom', 'avsecValidTo'] as const;
export const WORK_DATE_FIELDS = ['hostelJoiningDate', 'leaveFromDate', 'leaveToDate', 'noticeDate', 'exitDate'] as const;

export const LEGAL_BACKGROUND_FIELDS = [
  ['everDetained', 'Ever Detained'],
  ['everBoundDown', 'Ever Bound Down'],
  ['everFined', 'Ever Fined'],
  ['everConvicted', 'Ever Convicted'],
  ['anyCasePending', 'Any Case Pending'],
  ['everArrested', 'Ever Arrested'],
  ['everProsecuted', 'Ever Prosecuted'],
  ['dismissedOrRemoved', 'Dismissed or Removed'],
  ['dischargedFromTraining', 'Discharged from Training'],
  ['previousEmploymentUnderGovt', 'Previous Employment under Govt.'],
  ['undertakingOwnedByGovt', 'Undertaking Owned/Controlled by Govt.'],
] as const;

// The backend requires every Legal Background flag on every submission — default them so a
// brand-new form (where the switches haven't been touched) still submits valid boolean values.
export const LEGAL_BACKGROUND_DEFAULTS: Record<string, boolean> = {
  everDetained: false,
  everBoundDown: false,
  everFined: false,
  everConvicted: false,
  anyCasePending: false,
  everArrested: false,
  everProsecuted: false,
  dismissedOrRemoved: false,
  dischargedFromTraining: false,
  previousEmploymentUnderGovt: false,
  undertakingOwnedByGovt: false,
};

// Generic over T (rather than returning a loose Record<string, any>) so spreading the result
// alongside other typed objects doesn't make every property of the merged literal optional.
export function toDayjsFields<T extends Record<string, any> | undefined>(obj: T, fields: readonly string[]): T {
  if (!obj) return obj;
  const result: any = { ...obj };
  for (const f of fields) {
    if (result[f]) result[f] = dayjs(result[f]);
  }
  return result;
}

export function toStringFields<T extends Record<string, any> | undefined>(obj: T, fields: readonly string[]): T {
  if (!obj) return obj;
  const result: any = { ...obj };
  for (const f of fields) {
    if (result[f] && typeof result[f].format === 'function') result[f] = result[f].format('YYYY-MM-DD');
  }
  return result;
}

export const ADDRESS_TYPE_LABELS: Record<Address['addressType'], string> = {
  PERMANENT: 'Permanent',
  CURRENT: 'Current',
  TEMPORARY: 'Temporary',
};

const ADDRESS_VALUE_FIELDS = ['line1', 'district', 'state', 'pincode'] as const;

function hasAddressValues(row?: Partial<Address>): boolean {
  return ADDRESS_VALUE_FIELDS.some((f) => !!row?.[f]?.trim());
}

// The form always offers a Permanent and a Temporary row, whether or not they're saved yet.
export function toAddressRows(addresses: Address[] = []): Partial<Address>[] {
  const permanent = addresses.find((a) => a.addressType === 'PERMANENT');
  const temporary = addresses.find((a) => a.addressType === 'TEMPORARY');
  return [
    permanent ?? { addressType: 'PERMANENT' },
    temporary ?? { addressType: 'TEMPORARY' },
    ...addresses.filter((a) => a !== permanent && a !== temporary),
  ];
}

// Rows left completely blank are not sent: that's how an address is skipped or removed.
export function fromAddressRows(rows: Partial<Address>[] = []): Address[] {
  return rows.filter(hasAddressValues) as Address[];
}

// The backend requires line 1, state and pincode on any address that is sent.
export function requiredInAddress(index: number, label: string): FormRule {
  return ({ getFieldValue }) => ({
    validator: async (_, value?: string) => {
      if (!value?.trim() && hasAddressValues(getFieldValue(['addresses', index]))) {
        throw new Error(`${label} is required`);
      }
    },
  });
}

export function isOpted(value?: string): boolean {
  return !!value && value !== 'Not Opted';
}

// Size / hostel date inputs are hidden unless opted for, so drop any value left over from before.
export function clearUnoptedFields<T extends WorkDetails | undefined>(work: T): T {
  if (!work) return work;
  return {
    ...work,
    uniformSize: isOpted(work.uniform) ? work.uniformSize : undefined,
    shoesSize: isOpted(work.shoes) ? work.shoesSize : undefined,
    hostelJoiningDate: isOpted(work.category) ? work.hostelJoiningDate : undefined,
  };
}

// Blocks any non-digit keystroke so phone-style fields can only ever contain digits.
export function blockNonDigits(e: KeyboardEvent<HTMLInputElement>) {
  if (!/[0-9]/.test(e.key) && !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.key)) {
    e.preventDefault();
  }
}
