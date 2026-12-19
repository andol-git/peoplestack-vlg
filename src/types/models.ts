// ─── Auth ────────────────────────────────────────────────────────────────────

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
}

export interface AuthUser {
  username: string;
  role: string;
}

// ─── Employee ────────────────────────────────────────────────────────────────

export interface PersonalDetails {
  id?: number;
  name: string;
  gender: 'Male' | 'Female' | 'Other';
  dateOfBirth: string; // YYYY-MM-DD
  bloodGroup?: string;
  maritalStatus?: 'Single' | 'Married' | 'Divorced' | 'Widowed';
  nationality: string;
  identificationMarks?: string;
  height?: number;
  weight?: number;
  chest?: number;
}

export interface FamilyDetails {
  id?: number;
  fathersName?: string;
  spouseName?: string;
  alternativeMobileNumber?: string;
  relation?: string;
}

export interface CareerDetails {
  id?: number;
  dateOfInterview?: string;
  joiningDate: string;
  reJoiningDate?: string | null;
  designationId?: number;
  designation?: Designation;
  organisation?: string;
  natureOfEmployment?: string;
  reasonForLeaving?: string;
  presentAddress?: string;
  presentAddress2?: string;
  fromDate?: string;
  tillDate?: string;
  ageAtMatriculation?: string;
  examinationPassed?: string;
  educationalQualifications?: string;
  schoolCollegeName?: string;
  stayingFrom?: string;
  referenceWithFullAddress?: string;
}

export interface LegalBackground {
  id?: number;
  everDetained: boolean;
  everBoundDown?: boolean;
  everFined: boolean;
  everConvicted: boolean;
  anyCasePending: boolean;
  everArrested: boolean;
  everProsecuted: boolean;
  dismissedOrRemoved: boolean;
  dischargedFromTraining?: boolean;
  previousEmploymentUnderGovt?: boolean;
  undertakingOwnedByGovt?: boolean;
  responsiblePersonsInfo?: string;
}

export interface Address {
  id?: number;
  addressType: 'PERMANENT' | 'CURRENT' | 'TEMPORARY';
  line1: string;
  district?: string;
  state: string;
  pincode: string;
}

export interface ComplianceDetails {
  id?: number;
  pfNo?: string;
  esicNo?: string;
  ifscCode?: string;
  bankAccountNumber?: string;
  pan?: string;
  aadhar?: string;
  passportNumber?: string;
  passportValidFrom?: string;
  passportValidTo?: string;
  passportSubmitted?: string;
  aepApplicationStatus?: 'Applied' | 'Completed' | 'Not Applied';
  aepType?: string;
  aepValidity?: string;
  aepNumber?: string;
  aepDate?: string;
  avsecValidFrom?: string;
  avsecValidTo?: string;
  avsecStatus?: 'Applied' | 'Completed' | 'Not Applied';
}

export interface WorkDetails {
  id?: number;
  site?: string;
  shift?: string;
  category?: string;
  uniform?: string;
  uniformSize?: string;
  shoes?: string;
  shoesSize?: string;
  certificates?: string;
  documentGiven?: string;
  previousExperience?: string;
  brokerName?: string;
  hostelJoiningDate?: string;
  transport?: string;
  pvcStatus?: string;
  leaveFromDate?: string;
  leaveToDate?: string;
  noticeDate?: string;
  noticeReason?: string;
  exitDate?: string;
  exitStatus?: string;
  remarks?: string;
  fullFinalSettlement?: string;
}

export interface Employee {
  id?: number;
  customerId?: number;
  serialNumberAssigned?: string;
  emailId?: string;
  phoneNo: string;
  profileImageId?: string | null;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
  personalDetails?: PersonalDetails;
  familyDetails?: FamilyDetails;
  careerDetails?: CareerDetails;
  legalBackground?: LegalBackground;
  addresses?: Address[];
  complianceDetails?: ComplianceDetails;
  workDetails?: WorkDetails;
  /** Create-only, write-only: the employee's first salary row (requires customerId). Never returned by the API. */
  salaryDetails?: InitialSalaryDetails;
}

export interface InitialSalaryDetails {
  basic: number;
  hra?: number;
  da?: number;
  others?: number;
}

// ─── Attendance ──────────────────────────────────────────────────────────────

/**
 * P = Present, A = Absent, WO = Week Off (paid), OT = Overtime only (a full extra day).
 * Present plus a full OT day on the same date (P+OT) is status P with `overtime: true`.
 */
export type AttendanceStatus = 'P' | 'A' | 'WO' | 'OT';

export interface AttendanceRecord {
  id: number;
  employeeId: string;
  employeeName: string;
  attendanceDate: string; // YYYY-MM-DD
  status: AttendanceStatus;
  /** P+OT: a full OT day worked on top of a Present day. Only ever true with status P. */
  overtime?: boolean;
  /** @deprecated Use `status`. True for P and OT. */
  present: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AttendanceHistoryEntry {
  id: number;
  fileName: string;
  attendanceDate?: string; // YYYY-MM-DD; the date the uploaded rows are FOR
  status: string;
  createdByUsername?: string;
  createdAt?: string;
  updatedAt?: string;
}

/** One cell of the Add Attendance grid. status null = clear the day. */
export interface BulkAttendanceEntry {
  employeeId: number;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus | null;
  /** true = P+OT. Only allowed with status P. */
  overtime?: boolean;
}

export interface BulkAttendanceResponse {
  created: number;
  updated: number;
  cleared: number;
}

/** A payroll run's period; attendance inside it can no longer be changed. */
export interface AttendanceLockedPeriod {
  fromDate: string; // YYYY-MM-DD
  toDate: string; // YYYY-MM-DD
}

// ─── Employee Salary Details ───────────────────────────────────────────────────

export interface EmployeeSalaryDetail {
  id: number;
  employeeId: number;
  employeeName?: string;
  customerId: number;
  customerName?: string;
  basic: number;
  hra?: number | null;
  da?: number | null;
  others?: number | null;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

// ─── Payroll ─────────────────────────────────────────────────────────────────

export interface PayrollLine {
  employeeId: number;
  employeeName?: string;
  daysInPeriod: number;
  presentDays: number;
  weekOffDays?: number;
  otDays?: number;
  basic: number;
  hra: number;
  da: number;
  others: number;
  proratedBasic: number;
  proratedHra: number;
  proratedDa: number;
  proratedOthers: number;
  grossPay: number;
  bonus?: number;
  leaveWages?: number;
  otPay?: number;
  professionalTax: number;
  providentFund: number;
  esi?: number;
  otherDeductions?: number;
  deductionItems?: PayrollDeductionItem[];
  fixedDeductions?: number;
  fixedDeductionItems?: PayrollFixedDeductionItem[];
  netPay: number;
}

export interface PayrollFixedDeductionItem {
  fixedDeductionId: number;
  deductionTypeName: string;
  monthlyAmount: number;
  coveredFrom: string;
  coveredTo: string;
  days: number;
  amount: number;
}

export interface PayrollDeductionItem {
  id: number;
  deductionTypeName: string;
  amount: number;
  deductionDate: string;
  remarks?: string | null;
}

export interface SkippedEmployee {
  employeeId: number;
  employeeName?: string;
  reason: string;
}

export interface PayrollPreview {
  customerId: number;
  customerName: string;
  fromDate: string; // YYYY-MM-DD
  toDate: string; // YYYY-MM-DD
  daysInPeriod: number;
  employeeCount: number;
  totalGross: number;
  lines: PayrollLine[];
  skippedEmployees: SkippedEmployee[];
}

export interface PayrollRunSummary {
  id: number;
  customerId: number;
  customerName: string;
  fromDate: string;
  toDate: string;
  status: string;
  employeeCount: number;
  totalGross: number;
  createdByUsername?: string;
  createdAt?: string;
}

export interface PayrollRunDetail extends PayrollRunSummary {
  lines: PayrollLine[];
}

// ─── Customer ────────────────────────────────────────────────────────────────

export interface Customer {
  id?: number;
  name: string;
  code?: string;
  site?: string;
  contactNumber?: string;
  isActive?: boolean;
  assignedStaffCount?: number;
}

export interface DeductionType {
  id: number;
  name: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Designation {
  id: number;
  customer: Customer;
  name: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type EsiComponent = 'BASIC' | 'DA' | 'HRA';

export interface CustomerPayrollSettings {
  customerId: number;
  esiComponents: EsiComponent[];
  bonusEnabled: boolean;
  leaveWagesEnabled: boolean;
}

export interface StaffAssignment {
  id?: number;
  customerId: number;
  employeeId: number;
  assignedAt?: string;
}

// ─── UI / Pagination ─────────────────────────────────────────────────────────

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  width?: string;
}

export interface BreadcrumbItem {
  label: string;
  route?: string;
}

// ─── App Config (White-Label) ─────────────────────────────────────────────────

export interface AppConfig {
  appName: string;
  appShortName: string;
  logoUrl: string;
  faviconUrl: string;
  primaryColor: string;
  apiBaseUrl: string;
  supportEmail: string;
  companyName: string;
}

// ─── User & Role ──────────────────────────────────────────────────────────────

export interface Role {
  id: number;
  name: string;
  description?: string;
}

export interface User {
  id?: number;
  username: string;
  email: string;
  phone?: string;
  isActive?: boolean;
  roles?: Role[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateUserRequest {
  username: string;
  email: string;
  password: string;
  phone?: string;
  roleIds?: number[];
}

export interface UpdateUserStatusRequest {
  isActive: boolean;
}

export interface AssignRoleRequest {
  roleId: number;
}

// ─── API Error ────────────────────────────────────────────────────────────────

export interface ApiError {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  fieldErrors?: Record<string, string>;
}

export type EmployeeDeductionStatus = 'PENDING' | 'DEDUCTED';

export interface EmployeeDeduction {
  id: number;
  employeeId: number;
  employeeName?: string | null;
  deductionTypeId: number;
  deductionTypeName: string;
  amount: number;
  deductionDate: string;
  remarks?: string | null;
  status: EmployeeDeductionStatus;
  payrollRunId?: number | null;
  payrollRunFromDate?: string | null;
  payrollRunToDate?: string | null;
  createdAt?: string;
}

export interface EmployeeDeductionRequest {
  employeeId: number;
  deductionTypeId: number;
  amount: number;
  deductionDate: string;
  remarks?: string;
}

export type FixedDeductionStatus = 'UPCOMING' | 'ACTIVE' | 'ENDED';

export interface FixedDeduction {
  id: number;
  employeeId: number;
  employeeName?: string | null;
  deductionTypeId: number;
  deductionTypeName: string;
  monthlyAmount: number;
  startDate: string;
  endDate?: string | null;
  remarks?: string | null;
  status: FixedDeductionStatus;
  /** True once a payroll run has charged it; then only the end date and remarks can change. */
  charged: boolean;
  chargedUpTo?: string | null;
  createdAt?: string;
}

export interface FixedDeductionRequest {
  employeeId: number;
  deductionTypeId: number;
  monthlyAmount: number;
  startDate: string;
  endDate?: string | null;
  remarks?: string;
}
