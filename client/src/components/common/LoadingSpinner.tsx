// LoadingSpinner.tsx — Reusable centered loading indicator.
interface Props {
  size?: 'sm' | 'md' | 'lg';
  fullScreen?: boolean;
}

const sizeMap = { sm: 'h-4 w-4', md: 'h-8 w-8', lg: 'h-12 w-12' };

export function LoadingSpinner({ size = 'md', fullScreen = false }: Props) {
  const spinner = (
    <div
      className={`${sizeMap[size]} animate-spin rounded-full border-4 border-brand-200 border-t-brand-500`}
      role="status"
      aria-label="Loading"
    />
  );

  if (fullScreen) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        {spinner}
      </div>
    );
  }

  return <div className="flex items-center justify-center p-4">{spinner}</div>;
}
