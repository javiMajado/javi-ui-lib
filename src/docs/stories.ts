import { FOUNDATION_AND_FORM_STORIES } from './stories-part1.js';
import { LAYOUT_AND_FEEDBACK_STORIES } from './stories-part2.js';
import { FORM_STORIES } from './stories-forms.js';
import { NAV_STORIES } from './stories-nav.js';
import { SURFACE_STORIES } from './stories-surfaces.js';
import { CHART_STORIES } from './stories-charts.js';
import { COLLECTION_STORIES } from './stories-collections.js';
import { SCHEDULER_STORIES } from './stories-scheduler.js';
import { CAROUSEL_STORIES } from './stories-carousel.js';
import { MENU_STORIES } from './stories-menus.js';
import { PICKER_STORIES } from './stories-pickers.js';
import { PAGE_STORIES } from './stories-page.js';
import type { ComponentStory } from './types.js';

export * from './types.js';

export const ALL_STORIES: ComponentStory[] = [
  ...FOUNDATION_AND_FORM_STORIES,
  ...FORM_STORIES,
  ...LAYOUT_AND_FEEDBACK_STORIES,
  ...PAGE_STORIES,
  ...MENU_STORIES,
  ...PICKER_STORIES,
  ...CAROUSEL_STORIES,
  ...SURFACE_STORIES,
  ...SCHEDULER_STORIES,
  ...COLLECTION_STORIES,
  ...NAV_STORIES,
  ...CHART_STORIES,
];
