import type { FormDefinitionInput } from '@revion/schemas';
import { t } from '../helpers';
import { contactStep, filesStep, noiseTypeGuide, UNSURE } from './shared';

/**
 * Commercial & large venues (brief v3 §5.5). Interim per-door form until the shared
 * pre-analysis form (brief §8) replaces the door forms.
 */
export const commercialForm = {
  id: 'commercial-v1',
  door: 'commercial',
  version: 1,
  steps: [
    {
      id: 'venue',
      title: t('Mekân', 'Venue'),
      fields: [
        {
          id: 'venueType',
          type: 'choice',
          required: true,
          pii: false,
          multiple: false,
          label: t('Mekân tipi', 'Venue type'),
          options: [
            { value: 'restaurantBar', label: t('Restoran, kafe, bar', 'Restaurant, café, bar'), icon: 'utensils' },
            { value: 'office', label: t('Ofis, toplantı odası', 'Office, meeting room'), icon: 'briefcase' },
            { value: 'hall', label: t('Konferans, kültür merkezi, salon', 'Conference, cultural centre, hall'), icon: 'theater' },
            { value: 'hotelHospital', label: t('Otel, hastane', 'Hotel, hospital'), icon: 'bed' },
            { value: 'other', label: t('Diğer', 'Other'), icon: 'circle-help' },
          ],
        },
      ],
    },
    {
      id: 'need',
      title: t('İhtiyaç', 'Need'),
      fields: [
        {
          id: 'concern',
          type: 'choice',
          multiple: true,
          required: true,
          pii: false,
          label: t('Sorun', 'Problem'),
          guide: noiseTypeGuide,
          options: [
            { value: 'toNeighbours', label: t('Ses komşuya / diğer odalara gidiyor', 'Sound reaches neighbours / other rooms') },
            { value: 'fromOutside', label: t('Dışarıdan ses giriyor', 'Noise comes in from outside') },
            { value: 'machinery', label: t('Klima, havalandırma, mutfak ekipmanı', 'HVAC, ventilation, kitchen equipment') },
            { value: 'roomAcoustics', label: t('İçeride yankı, konuşma anlaşılmıyor', 'Echo inside, speech is hard to follow') },
            UNSURE,
          ],
        },
        {
          id: 'operatingHours',
          type: 'choice',
          required: false,
          pii: false,
          multiple: false,
          label: t('Mekân ne zaman açık?', 'When is the venue open?'),
          options: [
            { value: 'day', label: t('Gündüz', 'Daytime') },
            { value: 'evening', label: t('Akşam ve gece', 'Evening and night') },
            { value: 'continuous', label: t('7/24', '24/7') },
          ],
        },
      ],
    },
    filesStep(
      'commercial',
      'Mekân fotoğrafı, plan (PDF/DWG), video veya ses kaydı. En fazla 10 dosya, dosya başına 50 MB.',
      'Venue photos, plans (PDF/DWG), video or audio. Up to 10 files, 50 MB each.',
    ),
    contactStep({ company: true }),
  ],
} satisfies FormDefinitionInput;
