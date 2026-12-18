import type { AttendanceStatus } from '../types/models';

/** The four stored statuses. Used for per-status day counts (a P+OT day counts once as P and once as OT). */
export const ATTENDANCE_STATUSES: AttendanceStatus[] = ['P', 'A', 'WO', 'OT'];

/**
 * What a day can be marked as on screen: a status, or P+OT (regular duty plus a full
 * overtime day on the same date — stored as status P with `overtime: true`).
 */
export type AttendanceMark = AttendanceStatus | 'P+OT';

/** Every mark, in the order shown in pickers, menus, legends and filters. */
export const ATTENDANCE_MARKS: AttendanceMark[] = ['P', 'P+OT', 'A', 'WO', 'OT'];

/** Label, colours and keyboard shortcut for each mark, shared by all attendance screens. */
export const ATTENDANCE_STATUS_META: Record<
  AttendanceMark,
  { label: string; color: string; background: string; tagColor: string; shortcut: string }
> = {
  P: { label: 'Present', color: '#15803d', background: '#dcfce7', tagColor: 'success', shortcut: 'P' },
  'P+OT': {
    label: 'Present + Overtime',
    color: '#15803d',
    background: 'linear-gradient(90deg, #dcfce7 50%, #fef3c7 50%)',
    tagColor: 'lime',
    shortcut: '+',
  },
  A: { label: 'Absent', color: '#b91c1c', background: '#fee2e2', tagColor: 'error', shortcut: 'A' },
  WO: { label: 'Week Off', color: '#475569', background: '#e2e8f0', tagColor: 'default', shortcut: 'W' },
  OT: { label: 'Overtime', color: '#b45309', background: '#fef3c7', tagColor: 'warning', shortcut: 'O' },
};

/** The on-screen mark for a stored record. */
export function toMark(status: AttendanceStatus, overtime?: boolean): AttendanceMark {
  return status === 'P' && overtime ? 'P+OT' : status;
}

/** The stored status + overtime flag for a mark. */
export function fromMark(mark: AttendanceMark): { status: AttendanceStatus; overtime: boolean } {
  return mark === 'P+OT' ? { status: 'P', overtime: true } : { status: mark, overtime: false };
}

/** Adds one day marked `mark` to per-status counts: P+OT counts as one P day and one OT day, matching payroll. */
export function countMark(counts: Record<AttendanceStatus, number>, mark: AttendanceMark): void {
  if (mark === 'P+OT') {
    counts.P++;
    counts.OT++;
  } else {
    counts[mark]++;
  }
}
