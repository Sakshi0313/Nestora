// format.ts — Shared formatting helpers used across the app.

export const formatRent = (amount: number): string =>
  `₹${amount.toLocaleString('en-IN')}`;

export const formatDate = (dateStr: string): string =>
  new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });

export const formatRelativeTime = (dateStr: string): string => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 30) return `${days} days ago`;
  if (days < 365) return `${Math.floor(days / 30)} months ago`;
  return `${Math.floor(days / 365)} years ago`;
};

export const slugify = (text: string): string =>
  text.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');

export const capitalize = (text: string): string =>
  text.charAt(0).toUpperCase() + text.slice(1);

export const formatListingType = (type: string): string => {
  const map: Record<string, string> = {
    'private-room': 'Private Room',
    'shared-room': 'Shared Room',
    'entire-flat': 'Entire Flat',
  };
  return map[type] ?? type;
};

export const formatPropertyType = (type: string): string =>
  type.charAt(0).toUpperCase() + type.slice(1);
