import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fixedDeductionApi } from '../api/fixed-deduction-api';
import type { FixedDeductionRequest } from '../types/models';

const KEY = 'fixed-deductions';

function useInvalidate() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: [KEY] });
    qc.invalidateQueries({ queryKey: ['payroll-preview'] });
  };
}

export function useFixedDeductionsQuery(customerId: number | undefined) {
  const query = useQuery({
    queryKey: [KEY, customerId],
    queryFn: () => fixedDeductionApi.list(customerId as number),
    enabled: customerId !== undefined,
  });
  return { ...query, data: query.data ?? [] };
}

export function useCreateFixedDeduction() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (request: FixedDeductionRequest) => fixedDeductionApi.create(request),
    onSuccess: invalidate,
  });
}

export function useUpdateFixedDeduction() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ id, request }: { id: number; request: FixedDeductionRequest }) => fixedDeductionApi.update(id, request),
    onSuccess: invalidate,
  });
}

export function useStopFixedDeduction() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ id, endDate }: { id: number; endDate: string }) => fixedDeductionApi.stop(id, endDate),
    onSuccess: invalidate,
  });
}

export function useDeleteFixedDeduction() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (id: number) => fixedDeductionApi.delete(id),
    onSuccess: invalidate,
  });
}
