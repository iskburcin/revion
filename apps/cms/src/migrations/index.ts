import * as migration_20261128_185927_initial from './20261128_185927_initial';
import * as migration_20261128_192456_jobs_schedule_and_access from './20261128_192456_jobs_schedule_and_access';
import * as migration_20261130_080549_four_doors_site_settings from './20261130_080549_four_doors_site_settings';
import * as migration_20261201_115958_faqs from './20261201_115958_faqs';

export const migrations = [
  {
    up: migration_20261128_185927_initial.up,
    down: migration_20261128_185927_initial.down,
    name: '20261128_185927_initial',
  },
  {
    up: migration_20261128_192456_jobs_schedule_and_access.up,
    down: migration_20261128_192456_jobs_schedule_and_access.down,
    name: '20261128_192456_jobs_schedule_and_access',
  },
  {
    up: migration_20261130_080549_four_doors_site_settings.up,
    down: migration_20261130_080549_four_doors_site_settings.down,
    name: '20261130_080549_four_doors_site_settings',
  },
  {
    up: migration_20261201_115958_faqs.up,
    down: migration_20261201_115958_faqs.down,
    name: '20261201_115958_faqs'
  },
];
