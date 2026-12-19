// FormError.tsx — Displays a form-level error message (from API responses).
interface Props {
  message?: string;
}

export function FormError({ message }: Props) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
    >
      {message}
    </div>
  );
}
