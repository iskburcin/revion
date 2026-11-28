import type { FormDefinitionInput } from '@revion/schemas';
import { t } from '../helpers';
import { contactStep, filesStep, structureGuide, UNSURE } from './shared';

export const projectsForm = {
  id: 'projects-v1',
  door: 'projects',
  version: 1,
  steps: [
    {
      id: 'project',
      title: t('Projenizi tanıyalım', 'About your project'),
      fields: [
        {
          id: 'projectType',
          type: 'choice',
          required: true,
          pii: false,
          multiple: false,
          label: t('Proje tipi', 'Project type'),
          options: [
            { value: 'residential', label: t('Konut / apartman', 'Residential / apartments'), icon: 'building' },
            { value: 'villa', label: t('Villa', 'Villas'), icon: 'home' },
            { value: 'mixed', label: t('Karma kullanım', 'Mixed use'), icon: 'building-2' },
            { value: 'hospitality', label: t('Otel / konaklama', 'Hotel / hospitality'), icon: 'hotel' },
            { value: 'commercial', label: t('Ofis / ticari', 'Office / commercial'), icon: 'briefcase' },
          ],
        },
        {
          id: 'stage',
          type: 'choice',
          required: true,
          pii: false,
          multiple: false,
          label: t('Proje aşaması', 'Project stage'),
          options: [
            { value: 'design', label: t('Tasarım / çizim', 'Design / drawings') },
            { value: 'rough', label: t('Kaba inşaat', 'Shell & core') },
            { value: 'finishing', label: t('İnce işler', 'Fit-out') },
            { value: 'completed', label: t('Tamamlanmış (iyileştirme)', 'Completed (remedial)') },
          ],
        },
        {
          id: 'structureSystem',
          type: 'choice',
          required: true,
          pii: false,
          multiple: false,
          label: t('Taşıyıcı sistem', 'Structural system'),
          guide: structureGuide,
          options: [
            { value: 'concrete', label: t('Betonarme', 'Reinforced concrete') },
            { value: 'lightSteel', label: t('Hafif çelik', 'Light-gauge steel') },
            { value: 'heavySteel', label: t('Ağır çelik', 'Heavy steel') },
            { value: 'mixed', label: t('Karma', 'Mixed') },
            UNSURE,
          ],
        },
      ],
    },
    {
      id: 'scope',
      title: t('Kapsam', 'Scope'),
      fields: [
        { id: 'totalArea', type: 'number', label: t('Toplam inşaat alanı', 'Total floor area'), unit: 'm²', min: 10, max: 2_000_000, required: true, pii: false },
        { id: 'unitCount', type: 'number', label: t('Bağımsız bölüm sayısı', 'Number of units'), min: 1, max: 10_000, required: false, pii: false },
        {
          id: 'targets',
          type: 'choice',
          multiple: true,
          required: true,
          pii: false,
          label: t('Hangi alanlarda çözüm arıyorsunuz?', 'Which areas need a solution?'),
          options: [
            { value: 'floors', label: t('Döşemeler (darbe sesi)', 'Floors (impact noise)') },
            { value: 'partyWalls', label: t('Daire arası duvarlar', 'Party walls') },
            { value: 'facade', label: t('Cephe / dış ses', 'Façade / external noise') },
            { value: 'plantRooms', label: t('Mekanik hacimler', 'Plant rooms') },
            { value: 'shafts', label: t('Tesisat şaftları', 'Service shafts') },
            UNSURE,
          ],
        },
        {
          id: 'deadline',
          type: 'choice',
          required: false,
          pii: false,
          multiple: false,
          label: t('Uygulama ne zaman?', 'When is installation needed?'),
          options: [
            { value: 'within3', label: t('3 ay içinde', 'Within 3 months') },
            { value: 'within6', label: t('3–6 ay', '3–6 months') },
            { value: 'later', label: t('6 aydan sonra', 'Later than 6 months') },
          ],
        },
      ],
    },
    filesStep(
      'projects',
      'Mimari/statik proje (PDF veya DWG), şantiye fotoğrafları. En fazla 10 dosya, dosya başına 50 MB.',
      'Architectural/structural drawings (PDF or DWG), site photos. Up to 10 files, 50 MB each.',
    ),
    contactStep({
      company: true,
      companyRequired: true,
      extraFields: [
        {
          id: 'role',
          type: 'choice',
          required: true,
          pii: false,
          label: t('Rolünüz', 'Your role'),
          options: [
            { value: 'contractor', label: t('Müteahhit', 'Contractor') },
            { value: 'architect', label: t('Mimar', 'Architect') },
            { value: 'developer', label: t('Yatırımcı / geliştirici', 'Developer') },
            { value: 'engineer', label: t('Mühendis / danışman', 'Engineer / consultant') },
          ],
        },
      ],
    }),
  ],
} satisfies FormDefinitionInput;
