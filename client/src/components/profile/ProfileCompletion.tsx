// ProfileCompletion.tsx — Visual progress bar for profile completeness.

interface Props {
  percentage: number;
  showLabel?: boolean;
}

export function ProfileCompletion({ percentage, showLabel = true }: Props) {
  const clamped = Math.min(100, Math.max(0, Math.round(percentage)));

  const color =
    clamped < 40
      ? 'bg-red-500'
      : clamped < 70
      ? 'bg-yellow-500'
      : 'bg-green-500';

  return (
    <div className="w-full">
      {showLabel && (
        <div className="mb-1 flex items-center justify-between text-sm">
          <span className="font-medium text-gray-700">Profile completion</span>
          <span className="font-semibold text-gray-900">{clamped}%</span>
        </div>
      )}
      <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
        <div
          className={`h-2 rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${clamped}%` }}
          role="progressbar"
          aria-valuenow={clamped}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
      {clamped < 60 && (
        <p className="mt-1 text-xs text-gray-500">
          Complete your profile to improve your match results.
        </p>
      )}
    </div>
  );
}
