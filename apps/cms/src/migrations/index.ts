import * as migration_20261128_185927_initial from './20261128_185927_initial';
import * as migration_20261128_192456_jobs_schedule_and_access from './20261128_192456_jobs_schedule_and_access';
import * as migration_20261130_080549_four_doors_site_settings from './20261130_080549_four_doors_site_settings';
import * as migration_20261201_115958_faqs from './20261201_115958_faqs';
import * as migration_20261201_124831_invites from './20261201_124831_invites';
import * as migration_20261201_125624_categories_projects_refs from './20261201_125624_categories_projects_refs';
import * as migration_20261201_131328_form_builder from './20261201_131328_form_builder';
import * as migration_20261210_191257_optional_contact from './20261210_191257_optional_contact';
import * as migration_20261210_193635_five_doors from './20261210_193635_five_doors';
import * as migration_20261220_120000_zarf_rebrand from './20261220_120000_zarf_rebrand';
import * as migration_20261220_153750_z2_three_doors_legal_cases from './20261220_153750_z2_three_doors_legal_cases';
import * as migration_20261220_204633_z7_payment_links from './20261220_204633_z7_payment_links';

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
    name: '20261201_115958_faqs',
  },
  {
    up: migration_20261201_124831_invites.up,
    down: migration_20261201_124831_invites.down,
    name: '20261201_124831_invites',
  },
  {
    up: migration_20261201_125624_categories_projects_refs.up,
    down: migration_20261201_125624_categories_projects_refs.down,
    name: '20261201_125624_categories_projects_refs',
  },
  {
    up: migration_20261201_131328_form_builder.up,
    down: migration_20261201_131328_form_builder.down,
    name: '20261201_131328_form_builder',
  },
  {
    up: migration_20261210_191257_optional_contact.up,
    down: migration_20261210_191257_optional_contact.down,
    name: '20261210_191257_optional_contact',
  },
  {
    up: migration_20261210_193635_five_doors.up,
    down: migration_20261210_193635_five_doors.down,
    name: '20261210_193635_five_doors',
  },
  {
    up: migration_20261220_120000_zarf_rebrand.up,
    down: migration_20261220_120000_zarf_rebrand.down,
    name: '20261220_120000_zarf_rebrand',
  },
  {
    up: migration_20261220_153750_z2_three_doors_legal_cases.up,
    down: migration_20261220_153750_z2_three_doors_legal_cases.down,
    name: '20261220_153750_z2_three_doors_legal_cases',
  },
  {
    up: migration_20261220_204633_z7_payment_links.up,
    down: migration_20261220_204633_z7_payment_links.down,
    name: '20261220_204633_z7_payment_links',
  },
];
