import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { employeeDeductionApi, type EmployeeDeductionFilters } from '../api/employee-deduction-api';
import type { EmployeeDeductionRequest } from '../types/models';

const KEY = 'employee-deductions';

export function useEmployeeDeductionsQuery(filters: EmployeeDeductionFilters | null) {
  const query = useQuery({
    queryKey: [KEY, filters],
    queryFn: () => employeeDeductionApi.list(filters as EmployeeDeductionFilters),
    enabled: filters !== null,
  });
  return { ...query, data: query.data ?? [] };
}

export function useCreateEmployeeDeduction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (request: EmployeeDeductionRequest) => employeeDeductionApi.create(request),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [KEY] });
      qc.invalidateQueries({ queryKey: ['payroll-preview'] });
    },
  });
}

export function useUpdateEmployeeDeduction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, request }: { id: number; request: EmployeeDeductionRequest }) =>
      employeeDeductionApi.update(id, request),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [KEY] });
      qc.invalidateQueries({ queryKey: ['payroll-preview'] });
    },
  });
}

export function useDeleteEmployeeDeduction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => employeeDeductionApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [KEY] });
      qc.invalidateQueries({ queryKey: ['payroll-preview'] });
    },
  });
}
