/**
 * Common utility functions used across the app.
 * Kept here to avoid duplicating logic in components.
 */

// format seconds into m:ss or h:mm:ss
export const formatDuration = (sec: number): string => {
  if (sec < 0) sec = 0;
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) {
    return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
  return `${m}:${s.toString().padStart(2, '0')}`;
};

// human readable version e.g. "2h 15m"
export const formatDurationHuman = (sec: number): string => {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
};

// truncate text with ellipsis
export const truncate = (str: string, max: number): string => {
  if (str.length <= max) return str;
  return str.slice(0, max) + '…';
};

// generate initials from full name
export const getInitials = (name: string): string => {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

// simple classname merge (avoids installing clsx for now)
export const cn = (...classes: (string | false | undefined | null)[]): string => {
  return classes.filter(Boolean).join(' ');
};

// delay promise – useful for testing loading states
export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
