import * as migration_20261128_185927_initial from './20261128_185927_initial';
import * as migration_20261128_192456_jobs_schedule_and_access from './20261128_192456_jobs_schedule_and_access';

export const migrations = [
  {
    up: migration_20261128_185927_initial.up,
    down: migration_20261128_185927_initial.down,
    name: '20261128_185927_initial',
  },
  {
    up: migration_20261128_192456_jobs_schedule_and_access.up,
    down: migration_20261128_192456_jobs_schedule_and_access.down,
    name: '20261128_192456_jobs_schedule_and_access'
  },
];
