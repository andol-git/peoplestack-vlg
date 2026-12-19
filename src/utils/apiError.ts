// The backend's validation errors carry the useful text in `fieldErrors`; its top-level
// message is only a count ("2 validation error(s) found.").
export function apiErrorMessage(err: unknown, fallback: string): string {
  const data = (err as { response?: { data?: { message?: string; fieldErrors?: Record<string, string> } } })?.response?.data;
  const fieldMessages = Object.values(data?.fieldErrors ?? {});
  if (fieldMessages.length) return fieldMessages.join('. ');
  return data?.message ?? fallback;
}
