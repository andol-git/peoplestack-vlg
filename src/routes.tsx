import { Navigate, Route, Routes } from 'react-router-dom';
import { GuestRoute, ProtectedRoute } from './components/ProtectedRoute';
import { ShellLayout } from './layout/ShellLayout';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { EmployeeListPage } from './pages/employees/EmployeeListPage';
import { EmployeeFormPage } from './pages/employees/EmployeeFormPage';
import { EmployeeDetailPage } from './pages/employees/EmployeeDetailPage';
import { SalaryDetailsListPage } from './pages/employees/SalaryDetailsListPage';
import { CustomerListPage } from './pages/customers/CustomerListPage';
import { CustomerFormPage } from './pages/customers/CustomerFormPage';
import { CustomerDetailPage } from './pages/customers/CustomerDetailPage';
import { AssignStaffPage } from './pages/customers/AssignStaffPage';
import { UserListPage } from './pages/users/UserListPage';
import { UserFormPage } from './pages/users/UserFormPage';
import { UserDetailPage } from './pages/users/UserDetailPage';
import { TodayAttendancePage } from './pages/attendance/TodayAttendancePage';
import { AttendanceSheetPage } from './pages/attendance/AttendanceSheetPage';
import { AddAttendancePage } from './pages/attendance/AddAttendancePage';
import { RunPayrollPage } from './pages/payments/RunPayrollPage';
import { MiscDeductionsPage } from './pages/payments/MiscDeductionsPage';
import { FixedDeductionsPage } from './pages/payments/FixedDeductionsPage';
import { DeductionTypesPage } from './pages/settings/DeductionTypesPage';
import { DesignationsPage } from './pages/settings/DesignationsPage';
import { PayrollSettingsPage } from './pages/settings/PayrollSettingsPage';
import { IdCardGeneratorPage } from './pages/idcard/IdCardGeneratorPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<ShellLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />

          <Route path="/employees" element={<EmployeeListPage />} />
          <Route path="/employees/new" element={<EmployeeFormPage />} />
          <Route path="/employees/:id/edit" element={<EmployeeFormPage />} />
          <Route path="/employees/:id" element={<EmployeeDetailPage />} />
          <Route path="/employees/salary-details" element={<SalaryDetailsListPage />} />

          <Route path="/customers" element={<CustomerListPage />} />
          <Route path="/customers/new" element={<CustomerFormPage />} />
          <Route path="/customers/:id/edit" element={<CustomerFormPage />} />
          <Route path="/customers/:id" element={<CustomerDetailPage />} />

          <Route path="/assignments" element={<AssignStaffPage />} />

          <Route path="/users" element={<UserListPage />} />
          <Route path="/users/new" element={<UserFormPage />} />
          <Route path="/users/:id/edit" element={<UserFormPage />} />
          <Route path="/users/:id" element={<UserDetailPage />} />

          <Route path="/attendance" element={<Navigate to="/attendance/today" replace />} />
          <Route path="/attendance/today" element={<TodayAttendancePage />} />
          <Route path="/attendance/sheet" element={<AttendanceSheetPage />} />
          <Route path="/attendance/add" element={<AddAttendancePage />} />

          <Route path="/payments/run-payroll" element={<RunPayrollPage />} />
          <Route path="/payments/misc-deductions" element={<MiscDeductionsPage />} />
          <Route path="/payments/fixed-deductions" element={<FixedDeductionsPage />} />
          {/* Old location, kept so bookmarks still work. */}
          <Route path="/payments/deduction-types" element={<Navigate to="/settings/deduction-types" replace />} />

          <Route path="/settings/designations" element={<DesignationsPage />} />
          <Route path="/settings/payroll" element={<PayrollSettingsPage />} />

          <Route path="/settings/deduction-types" element={<DeductionTypesPage />} />

          <Route path="/id-cards" element={<IdCardGeneratorPage />} />

        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
