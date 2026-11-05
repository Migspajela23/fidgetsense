/** Values taken from the Tailwind classes in the Figma Make code. */
export const colors = {
  teal400: '#2DD4BF',
  teal500: '#14B8A6',
  teal600: '#0D9488',
  teal50: '#F0FDFA',
  teal200: '#99F6E4',
  emerald500: '#10B981',
  emerald600: '#059669',
  slate50: '#F8FAFC',
  slate200: '#E2E8F0',
  slate400: '#94A3B8',
  slate500: '#64748B',
  slate600: '#475569',
  slate700: '#334155',
  slate900: '#0F172A',
  white: '#FFFFFF',
  amber50: '#FFFBEB',
  amber300: '#FCD34D',
  amber500: '#F59E0B',
  amber800: '#92400E',
};

/** The design's teal-to-emerald gradient. */
export const brandGradient = [colors.teal500, colors.emerald600] as const;

export const radius = {
  card: 12,
  tile: 8,
};

export const shadow = {
  sm: { boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)' },
  md: { boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)' },
};
