export const trackerUrgeGradientEnd = "#829BB2";

export const slipTones = {
  gradient: ['#F0ECFA', '#E3E2FC', '#DBDFF8'] as const,
  selected: '#CCCFF0', primaryDisabled: '#DBDFF8', primary: '#BDC4E9',
  edge: '#A4ACD2', selectedEdge: '#6975A8', ink: '#282C52',
} as const;
export const supportTones = {
  page: '#EDF5FC', professional: '#DCECF9', hero: '#C9DFF1', border: '#A6BFD7',
} as const;

export const fieldGuideToolTones = {
  urgent:   { card: '#E0E6FA', page: '#F0F3FC', border: '#AABCE8' },
  urge:     { card: '#D9F0EA', page: '#EBF8F4', border: '#A4CCC0' },
  journal:  { card: '#DCF1F1', page: '#EFF9F8', border: '#A5CDD0' },
  workbook: { card: '#DFEDF7', page: '#EDF6FC', border: '#A6C7DF' },
  newYou:   { card: '#D8F0F2', page: '#ECF8F8', border: '#96C2C6' },
  support:  { card: supportTones.hero, page: supportTones.page, border: supportTones.border },
  guides:   { card: trackerUrgeGradientEnd, page: '#E0EBF3', border: '#566F86' },
} as const;

export type FieldGuideTool = keyof typeof fieldGuideToolTones;

export const newYouAccent = '#245960';
export const newYouChildPage = '#F3FBFB';
export const newYouSaveAction = { backgroundColor:'#EAF8F8', borderColor:fieldGuideToolTones.newYou.border, textColor:'#21464E' } as const;
export const newYouWhiteAction = { backgroundColor:'#FFFFFF', borderColor:fieldGuideToolTones.newYou.border, textColor:'#21464E' } as const;
