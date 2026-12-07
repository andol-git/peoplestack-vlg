import { http } from '../lib/http';
import type { FixedDeduction, FixedDeductionRequest } from '../types/models';

export const fixedDeductionApi = {
  list(customerId: number) {
    return http.get<FixedDeduction[]>('/api/employee-fixed-deductions', { params: { customerId } }).then((r) => r.data);
  },
  create(request: FixedDeductionRequest) {
    return http.post<FixedDeduction>('/api/employee-fixed-deductions', request).then((r) => r.data);
  },
  update(id: number, request: FixedDeductionRequest) {
    return http.put<FixedDeduction>(`/api/employee-fixed-deductions/${id}`, request).then((r) => r.data);
  },
  stop(id: number, endDate: string) {
    return http.post<FixedDeduction>(`/api/employee-fixed-deductions/${id}/stop`, { endDate }).then((r) => r.data);
  },
  delete(id: number) {
    return http.delete<void>(`/api/employee-fixed-deductions/${id}`).then((r) => r.data);
  },
};
