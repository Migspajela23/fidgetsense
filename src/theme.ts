export const colors = {
  paper: '#F5F3EC',
  surface: '#FFFDF8',
  ink: '#1C2321',
  muted: '#5B6662',
  line: '#DEDACE',
  pine: '#1F5C4D',
  pinePressed: '#174638',
  onPine: '#FFFDF8',
  scrim: 'rgba(28, 35, 33, 0.6)',
  noticeText: '#7A4E00',
  noticeTint: '#F6E9CC',
  // Validated as a pair for colour-blind separation. Change them together.
  relaxed: '#2B6CA3',
  stressed: '#C8601A',
  /** The Stressed zone on the baseline gauge. */
  stressedTint: '#F4DECD',
  calibrating: '#B9B5A8',
};

/** Each weight is its own family, so don't pair these with `fontWeight`. */
export const fonts = {
  regular: 'IBMPlexSans_400Regular',
  medium: 'IBMPlexSans_500Medium',
  semibold: 'IBMPlexSans_600SemiBold',
  /** Readings only: equal-width digits stop numbers jumping as they update. */
  numeric: 'IBMPlexMono_500Medium',
};

export const radius = {
  panel: 14,
  control: 10,
};
