import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { employeeApi } from '../api/employee-api';
import type { Employee } from '../types/models';

export function useEmployeesQuery(active: boolean, customerId?: number, search?: string) {
  return useQuery({
    queryKey: ['employees', active ? 'active' : 'inactive', customerId ?? 'All', search ?? ''],
    queryFn: () =>
      active ? employeeApi.getAll(customerId, search) : employeeApi.getAllInactive(customerId, search),
  });
}

export function useEmployeesByCustomer() {
  return useMutation({
    mutationFn: (customerId: number) => employeeApi.getAll(customerId),
  });
}

export function useEmployeesByCustomerQuery(customerId: number | undefined) {
  const query = useQuery({
    queryKey: ['employees', 'by-customer', customerId],
    queryFn: () => employeeApi.getAll(customerId),
    enabled: customerId !== undefined,
  });
  return {
    ...query,
    data: query.data ?? [],
  };
}

export function useEmployeeQuery(id: number | undefined) {
  return useQuery({
    queryKey: ['employee', id],
    queryFn: () => employeeApi.getById(id as number),
    enabled: id !== undefined,
  });
}

export function useCreateEmployee() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (employee: Employee) => employeeApi.create(employee),
    onSuccess: (_data, employee) => {
      qc.invalidateQueries({ queryKey: ['employees'] });
      // Create can also insert the employee's first salary row (Salary Details step).
      if (employee.salaryDetails) qc.invalidateQueries({ queryKey: ['employee-salary-details'] });
    },
  });
}

export function useUpdateEmployee() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, employee }: { id: number; employee: Employee }) => employeeApi.update(id, employee),
    onSuccess: (updated, vars) => {
      // Updates send the whole employee, so the next edit must start from what was just saved
      // rather than from the old copy while the refetch is still running.
      qc.setQueryData(['employee', vars.id], updated);
      qc.invalidateQueries({ queryKey: ['employees'] });
      qc.invalidateQueries({ queryKey: ['employee', vars.id] });
    },
  });
}

export function useInactivateEmployee() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => employeeApi.inactivate(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['employees'] }),
  });
}

export function useDeleteEmployee() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => employeeApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['employees'] }),
  });
}
