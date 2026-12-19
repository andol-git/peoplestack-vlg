import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { employeeSalaryDetailsApi, type CreateEmployeeSalaryDetailRequest } from '../api/employee-salary-details-api';

export function useEmployeeSalaryDetailsQuery(customerId?: number) {
  const query = useQuery({
    queryKey: ['employee-salary-details', customerId],
    queryFn: () => employeeSalaryDetailsApi.getAll(customerId),
    enabled: customerId !== undefined,
  });
  return {
    ...query,
    data: query.data ?? [],
  };
}

// One employee's current salary; null when none has been set yet.
export function useEmployeeSalaryQuery(employeeId: number) {
  return useQuery({
    queryKey: ['employee-salary-details', 'employee', employeeId],
    // Rows come back current-first, so the first one for this employee is the current salary.
    queryFn: async () => {
      const rows = await employeeSalaryDetailsApi.getByEmployee(employeeId);
      return rows.find((row) => row.employeeId === employeeId) ?? null;
    },
  });
}

export function useCreateEmployeeSalaryDetail() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateEmployeeSalaryDetailRequest) => employeeSalaryDetailsApi.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['employee-salary-details'] }),
  });
}

export function useUpdateEmployeeSalaryDetail() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: CreateEmployeeSalaryDetailRequest }) =>
      employeeSalaryDetailsApi.update(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['employee-salary-details'] }),
  });
}
