import { FOUNDATION_AND_FORM_STORIES } from './stories-part1.js';
import { LAYOUT_AND_FEEDBACK_STORIES } from './stories-part2.js';
import { FORM_STORIES } from './stories-forms.js';
import { SURFACE_STORIES } from './stories-surfaces.js';
import { CHART_STORIES } from './stories-charts.js';
import type { ComponentStory } from './types.js';

export * from './types.js';

export const ALL_STORIES: ComponentStory[] = [
  ...FOUNDATION_AND_FORM_STORIES,
  ...FORM_STORIES,
  ...LAYOUT_AND_FEEDBACK_STORIES,
  ...SURFACE_STORIES,
  ...CHART_STORIES,
];
