// ListingBadge.tsx — Status and emergency badges for listing cards.

import { Clock, Zap } from 'lucide-react';

interface EmergencyBadgeProps {
  expiresAt: string | null;
}

export function EmergencyBadge({ expiresAt }: EmergencyBadgeProps) {
  if (!expiresAt) return null;

  const remaining = new Date(expiresAt).getTime() - Date.now();
  if (remaining <= 0) return <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-500">Expired</span>;

  const hours = Math.floor(remaining / (1000 * 60 * 60));
  const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
  const timeLabel = hours > 0 ? `${hours}h ${minutes}m left` : `${minutes}m left`;

  return (
    <span className="flex items-center gap-1 rounded-full bg-orange-100 px-2 py-0.5 text-xs font-semibold text-orange-700">
      <Zap size={10} className="fill-orange-500" />
      URGENT · {timeLabel}
    </span>
  );
}

interface StatusBadgeProps {
  status: string;
}

const STATUS_STYLES: Record<string, string> = {
  active:  'bg-green-100 text-green-700',
  rented:  'bg-blue-100 text-blue-700',
  expired: 'bg-gray-100 text-gray-500',
  flagged: 'bg-yellow-100 text-yellow-700',
  removed: 'bg-red-100 text-red-700',
};

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${STATUS_STYLES[status] ?? 'bg-gray-100 text-gray-600'}`}>
      {status}
    </span>
  );
}

interface RemainingTimeProps {
  expiresAt: string;
}

export function RemainingTime({ expiresAt }: RemainingTimeProps) {
  const remaining = new Date(expiresAt).getTime() - Date.now();
  if (remaining <= 0) return <span className="text-xs text-gray-400">Expired</span>;
  const hours = Math.floor(remaining / (1000 * 60 * 60));
  const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
  return (
    <span className="flex items-center gap-1 text-xs text-orange-600">
      <Clock size={12} />
      {hours > 0 ? `${hours}h ${minutes}m remaining` : `${minutes} minutes remaining`}
    </span>
  );
}
