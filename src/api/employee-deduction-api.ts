import { http } from '../lib/http';
import type { EmployeeDeduction, EmployeeDeductionRequest } from '../types/models';

export interface EmployeeDeductionFilters {
  customerId: number;
  fromDate: string;
  toDate: string;
}

export const employeeDeductionApi = {
  list(filters: EmployeeDeductionFilters) {
    return http.get<EmployeeDeduction[]>('/api/employee-deductions', { params: filters }).then((r) => r.data);
  },
  create(request: EmployeeDeductionRequest) {
    return http.post<EmployeeDeduction>('/api/employee-deductions', request).then((r) => r.data);
  },
  update(id: number, request: EmployeeDeductionRequest) {
    return http.put<EmployeeDeduction>(`/api/employee-deductions/${id}`, request).then((r) => r.data);
  },
  delete(id: number) {
    return http.delete<void>(`/api/employee-deductions/${id}`).then((r) => r.data);
  },
};
