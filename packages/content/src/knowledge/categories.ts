import type { KnowledgeCategory, LocalizedString } from '@revion/schemas';
import { t } from '../helpers';

/** Filter labels in display order (brief v3 §7.1; `process` = §7.3 "Süreç ve fiyat", ADR-0015). */
export const knowledgeCategoryLabels: Record<KnowledgeCategory, LocalizedString> = {
  basics: t('Temel kavramlar', 'Basic concepts'),
  'residential-impact': t('Konut ve darbe sesi', 'Homes and impact sound'),
  vibration: t('Titreşim', 'Vibration'),
  'building-types': t('Yapı tipleri', 'Building types'),
  measurement: t('Ölçüm ve standartlar', 'Measurement and standards'),
  process: t('Süreç ve fiyat', 'Process and price'),
};
