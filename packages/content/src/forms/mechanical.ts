import type { FormDefinitionInput } from '@revion/schemas';
import { t } from '../helpers';
import { contactStep, dbGuide, filesStep, noiseTypeGuide, UNSURE } from './shared';

/** Mechanical & plant rooms: pumps, tanks, generators, chillers, building services. */
export const mechanicalForm = {
  id: 'mechanical-v1',
  door: 'mechanical',
  version: 1,
  steps: [
    {
      id: 'source',
      title: t('Ses veya titreşim hangi sistemden geliyor?', 'Which system causes the noise or vibration?'),
      fields: [
        {
          id: 'equipment',
          type: 'choice',
          multiple: true,
          required: true,
          pii: false,
          label: t('Kaynak', 'Source'),
          options: [
            { value: 'boosterPump', label: t('Hidrofor', 'Booster pump'), icon: 'droplets' },
            { value: 'waterTank', label: t('Su deposu', 'Water tank'), icon: 'box' },
            { value: 'generator', label: t('Jeneratör', 'Generator'), icon: 'zap' },
            { value: 'chiller', label: t('Chiller / soğutma grubu', 'Chiller / cooling unit'), icon: 'fan' },
            { value: 'boiler', label: t('Kazan / ısı merkezi', 'Boiler / heating plant'), icon: 'factory' },
            { value: 'lift', label: t('Asansör makine dairesi', 'Lift machine room'), icon: 'building' },
            { value: 'piping', label: t('Mekanik tesisat / borular', 'Mechanical piping'), icon: 'cog' },
            UNSURE,
          ],
        },
      ],
    },
    {
      id: 'effect',
      title: t('Sorun nasıl hissediliyor?', 'How is the problem felt?'),
      fields: [
        {
          id: 'effectType',
          type: 'choice',
          multiple: true,
          required: true,
          pii: false,
          label: t('Belirti', 'Symptom'),
          guide: noiseTypeGuide,
          options: [
            { value: 'hum', label: t('Uğultu / vınlama', 'Humming / droning') },
            { value: 'knock', label: t('Darbe / tık sesi', 'Knocking / clicking') },
            { value: 'vibration', label: t('Zeminde / duvarda titreşim', 'Vibration in floor / walls') },
            UNSURE,
          ],
        },
        {
          id: 'affectedArea',
          type: 'choice',
          required: true,
          pii: false,
          label: t('Etkilenen yer', 'Affected area'),
          options: [
            { value: 'flats', label: t('Daireler / konutlar', 'Flats / homes') },
            { value: 'offices', label: t('Ofisler / ticari alanlar', 'Offices / commercial') },
            { value: 'neighbours', label: t('Komşu bina / çevre', 'Neighbouring buildings') },
            UNSURE,
          ],
        },
        {
          id: 'whenHeard',
          type: 'choice',
          required: false,
          pii: false,
          label: t('Ne zaman duyuluyor?', 'When is it heard?'),
          options: [
            { value: 'whenRunning', label: t('Sistem çalışınca', 'When the system runs') },
            { value: 'night', label: t('Özellikle gece', 'Especially at night') },
            { value: 'constant', label: t('Sürekli', 'All the time') },
          ],
        },
        { id: 'measuredDb', type: 'number', label: t('Ölçülen seviye (varsa)', 'Measured level (if any)'), unit: 'dB(A)', min: 0, max: 200, required: false, pii: false, guide: dbGuide },
      ],
    },
    {
      id: 'building',
      title: t('Bina bilgisi', 'Building details'),
      fields: [
        {
          id: 'buildingType',
          type: 'choice',
          required: true,
          pii: false,
          label: t('Bina tipi', 'Building type'),
          options: [
            { value: 'apartment', label: t('Apartman / site', 'Apartment block / complex') },
            { value: 'office', label: t('Ofis / plaza', 'Office building') },
            { value: 'hotel', label: t('Otel / hastane', 'Hotel / hospital') },
            { value: 'industrial', label: t('Endüstriyel tesis', 'Industrial facility') },
          ],
        },
        {
          id: 'requester',
          type: 'choice',
          required: true,
          pii: false,
          label: t('Talebi kim iletiyor?', 'Who is making the request?'),
          options: [
            { value: 'management', label: t('Site / bina yönetimi', 'Building management') },
            { value: 'resident', label: t('Kat maliki / sakin', 'Owner / resident') },
            { value: 'facility', label: t('Tesis / teknik müdür', 'Facility / technical manager') },
            { value: 'contractor', label: t('Müteahhit / mekanik firma', 'Contractor / MEP firm') },
          ],
        },
      ],
    },
    filesStep(
      'mechanical',
      'Makinenin ve bağlantılarının fotoğrafı, çalışırken çekilmiş kısa video/ses kaydı, varsa ölçüm raporu (PDF). En fazla 10 dosya, dosya başına 50 MB.',
      'Photos of the machine and its connections, a short video/audio clip while running, a measurement report (PDF) if any. Up to 10 files, 50 MB each.',
    ),
    contactStep({ company: true }),
  ],
} satisfies FormDefinitionInput;
