import type { FormDefinitionInput } from '@revion/schemas';
import { t } from '../helpers';
import { contactStep, dbGuide, filesStep, structureGuide, UNSURE } from './shared';

export const engineeringForm = {
  id: 'engineering-v1',
  door: 'engineering',
  version: 1,
  steps: [
    {
      id: 'facility',
      title: t('Tesis / alan tipi', 'Facility type'),
      fields: [
        {
          id: 'facilityType',
          type: 'choice',
          required: true,
          pii: false,
          multiple: false,
          label: t('Alan', 'Space'),
          options: [
            { value: 'studio', label: t('Stüdyo / prova odası', 'Studio / rehearsal room'), icon: 'mic' },
            { value: 'factory', label: t('Fabrika / üretim alanı', 'Factory / production'), icon: 'factory' },
            { value: 'generator', label: t('Jeneratör odası', 'Generator room'), icon: 'zap' },
            { value: 'hvac', label: t('HVAC / mekanik oda', 'HVAC / plant room'), icon: 'fan' },
            { value: 'buildingPlant', label: t('Bina mekanik dairesi (asansör, hidrofor, kazan)', 'Building plant (lift, pumps, boiler)'), icon: 'cog' },
            { value: 'other', label: t('Diğer', 'Other'), icon: 'circle-help' },
          ],
        },
      ],
    },
    {
      id: 'source',
      title: t('Kaynak ve hedef', 'Source and target'),
      fields: [
        {
          id: 'problemType',
          type: 'choice',
          multiple: true,
          required: true,
          pii: false,
          label: t('Problem', 'Problem'),
          options: [
            { value: 'airborne', label: t('Hava doğuşlu gürültü', 'Airborne noise') },
            { value: 'structureBorne', label: t('Yapı doğuşlu titreşim', 'Structure-borne vibration') },
            { value: 'impact', label: t('Darbe / şok', 'Impact / shock') },
            { value: 'acoustics', label: t('İç akustik (yankı, tını)', 'Room acoustics (reverb)') },
            UNSURE,
          ],
        },
        { id: 'equipment', type: 'text', label: t('Makine / ekipman (marka, model, devir)', 'Machine / equipment (make, model, rpm)'), maxLength: 300, required: false, pii: false },
        { id: 'measuredDb', type: 'number', label: t('Ölçülen seviye (varsa)', 'Measured level (if any)'), unit: 'dB(A)', min: 0, max: 200, required: false, pii: false, guide: dbGuide },
        { id: 'targetDb', type: 'number', label: t('Hedef seviye (varsa)', 'Target level (if any)'), unit: 'dB(A)', min: 0, max: 200, required: false, pii: false },
        {
          id: 'operatingHours',
          type: 'choice',
          required: false,
          pii: false,
          multiple: false,
          label: t('Çalışma düzeni', 'Operating pattern'),
          options: [
            { value: 'day', label: t('Gündüz', 'Daytime') },
            { value: 'shifts', label: t('Vardiyalı', 'Shifts') },
            { value: 'continuous', label: t('7/24', '24/7') },
            { value: 'occasional', label: t('Ara sıra (ör. jeneratör testi)', 'Occasional (e.g. generator test)') },
          ],
        },
      ],
    },
    {
      id: 'structure',
      title: t('Yapı', 'Structure'),
      fields: [
        {
          id: 'structure',
          type: 'choice',
          required: true,
          pii: false,
          multiple: false,
          label: t('Zemin / yapı', 'Floor / structure'),
          guide: structureGuide,
          options: [
            { value: 'concrete', label: t('Betonarme', 'Reinforced concrete') },
            { value: 'steel', label: t('Çelik konstrüksiyon', 'Steel frame') },
            { value: 'industrialSlab', label: t('Endüstriyel zemin / radye', 'Industrial slab / raft') },
            UNSURE,
          ],
        },
        {
          id: 'service',
          type: 'choice',
          multiple: true,
          required: false,
          pii: false,
          label: t('İhtiyaç duyduğunuz hizmet', 'Services needed'),
          options: [
            { value: 'measurement', label: t('Ölçüm & rapor', 'Measurement & report') },
            { value: 'design', label: t('Tasarım / proje', 'Design') },
            { value: 'installation', label: t('Uygulama', 'Installation') },
          ],
        },
      ],
    },
    filesStep(
      'engineering',
      'Ölçüm raporu, teknik çizim (PDF/DWG), makine fotoğrafı, video veya ses kaydı. En fazla 10 dosya, dosya başına 50 MB.',
      'Measurement report, drawings (PDF/DWG), machine photos, video or audio. Up to 10 files, 50 MB each.',
    ),
    contactStep({ company: true }),
  ],
} satisfies FormDefinitionInput;
