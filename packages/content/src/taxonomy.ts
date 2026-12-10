import type { BuildingType, LocalizedString, NoiseType } from '@revion/schemas';
import { t } from './helpers';

/**
 * Labels for the shared vocabulary (brief v3 §2, §4.5, §6). Keys come from
 * `@revion/schemas` taxonomy; page content for each building type belongs to the
 * building-types module.
 */
export const buildingTypeLabels: Record<BuildingType, LocalizedString> = {
  concrete: t('Betonarme', 'Reinforced concrete'),
  'light-steel': t('Hafif çelik (LGSF)', 'Light steel (LGSF)'),
  'steel-frame': t('Çelik karkas (ağır çelik)', 'Steel frame (heavy steel)'),
  'timber-clt': t('Ahşap / CLT', 'Timber / CLT'),
  'masonry-aac': t('Yığma / gazbeton', 'Masonry / AAC'),
  'prefab-panel': t('Prefabrik / sandviç panel', 'Prefab / sandwich panel'),
  unknown: t('Bilmiyorum', 'I don’t know'),
};

/** Shown next to "Bilmiyorum" (brief §6). */
export const buildingTypeUnknownHint = t(
  'Binanızın yapım yılını ve kaç katlı olduğunu yazın, yapıyı biz keşifte belirleriz.',
  'Tell us the year the building was built and how many floors it has; we identify the structure during the survey.',
);

export const noiseTypeLabels: Record<NoiseType, LocalizedString> = {
  airborne: t('Konuşma, müzik, TV', 'Speech, music, TV'),
  impact: t('Ayak sesi, darbe', 'Footsteps, impact'),
  machine: t('Makine uğultusu, titreşim', 'Machine hum, vibration'),
  unsure: t('Emin değilim', 'Not sure'),
};
