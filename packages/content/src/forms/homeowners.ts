import type { FormDefinitionInput } from '@revion/schemas';
import { t } from '../helpers';
import { contactStep, filesStep, noiseTypeGuide, UNSURE, wallTypeGuide } from './shared';

export const homeownersForm = {
  id: 'homeowners-v1',
  door: 'homeowners',
  version: 1,
  steps: [
    {
      id: 'room',
      title: t('Hangi odadan şikayetçisiniz?', 'Which room bothers you?'),
      fields: [
        {
          id: 'rooms',
          type: 'choice',
          multiple: true,
          required: true,
          pii: false,
          label: t('Odalar', 'Rooms'),
          options: [
            { value: 'bedroom', label: t('Yatak odası', 'Bedroom'), icon: 'bed' },
            { value: 'living', label: t('Salon', 'Living room'), icon: 'sofa' },
            { value: 'kids', label: t('Çocuk odası', "Children's room"), icon: 'baby' },
            { value: 'office', label: t('Çalışma odası', 'Home office'), icon: 'laptop' },
            { value: 'wholeHome', label: t('Evin genelinde', 'Whole home'), icon: 'home' },
          ],
        },
      ],
    },
    {
      id: 'source',
      title: t('Ses nereden geliyor?', 'Where does the noise come from?'),
      fields: [
        {
          id: 'source',
          type: 'choice',
          multiple: true,
          required: true,
          pii: false,
          label: t('Kaynak', 'Source'),
          options: [
            { value: 'sideWall', label: t('Yan duvar (komşu)', 'Side wall (neighbour)'), icon: 'brick-wall' },
            { value: 'ceiling', label: t('Tavan (üst kat)', 'Ceiling (upstairs)'), icon: 'arrow-up' },
            { value: 'floor', label: t('Zemin (alt kat)', 'Floor (downstairs)'), icon: 'arrow-down' },
            { value: 'plumbing', label: t('Tesisat / gider', 'Plumbing / drains'), icon: 'droplets' },
            { value: 'machinery', label: t('Asansör / hidrofor', 'Lift / booster pump'), icon: 'cog' },
            { value: 'outside', label: t('Dışarısı / sokak', 'Outside / street'), icon: 'car' },
          ],
        },
      ],
    },
    {
      id: 'noise',
      title: t('Sesi biraz tarif edelim', "Let's describe the noise"),
      fields: [
        {
          id: 'noiseType',
          type: 'choice',
          required: true,
          pii: false,
          multiple: false,
          label: t('Ses türü', 'Noise type'),
          guide: noiseTypeGuide,
          options: [
            { value: 'airborne', label: t('Konuşma, TV, müzik', 'Voices, TV, music'), hint: t('Hava doğuşlu ses', 'Airborne noise') },
            { value: 'impact', label: t('Ayak sesi, eşya çekme, tıkırtı', 'Footsteps, dragging, knocking'), hint: t('Darbe / titreşim sesi', 'Impact / vibration') },
            { value: 'both', label: t('İkisi de', 'Both') },
            UNSURE,
          ],
        },
        {
          id: 'timing',
          type: 'choice',
          multiple: true,
          required: false,
          pii: false,
          label: t('Ne zaman oluyor?', 'When does it happen?'),
          options: [
            { value: 'night', label: t('Gece', 'At night') },
            { value: 'day', label: t('Gündüz', 'During the day') },
            { value: 'constant', label: t('Sürekli', 'All the time') },
            { value: 'irregular', label: t('Düzensiz', 'Irregularly') },
          ],
        },
      ],
    },
    {
      id: 'structure',
      title: t('Duvarınızı tanıyalım', "Let's get to know your wall"),
      fields: [
        {
          id: 'wallType',
          type: 'choice',
          required: true,
          pii: false,
          multiple: false,
          label: t('Duvar tipi', 'Wall type'),
          guide: wallTypeGuide,
          options: [
            { value: 'solid', label: t('Tok / sert', 'Solid / dull'), hint: t('Betonarme veya tuğla', 'Concrete or brick') },
            { value: 'hollow', label: t('Boş / tınlayan', 'Hollow / ringing'), hint: t('Alçıpan veya hafif bölme', 'Plasterboard or light partition') },
            UNSURE,
          ],
        },
        {
          id: 'buildingAge',
          type: 'choice',
          required: false,
          pii: false,
          multiple: false,
          label: t('Bina yaşı', 'Building age'),
          options: [
            { value: 'new', label: t('0–5 yıl', '0–5 years') },
            { value: 'mid', label: t('5–20 yıl', '5–20 years') },
            { value: 'old', label: t('20+ yıl', '20+ years') },
            UNSURE,
          ],
        },
        { id: 'roomArea', type: 'number', label: t('Oda büyüklüğü (yaklaşık)', 'Room size (approx.)'), unit: 'm²', min: 1, max: 1000, required: false, pii: false },
      ],
    },
    filesStep(
      'homeowners',
      'Sesin olduğu anda kısa bir video veya ses kaydı çok işimize yarar. Fotoğraf, video ve ses dosyası (en fazla 10 dosya, dosya başına 50 MB).',
      'A short video or audio clip recorded while the noise happens helps a lot. Photos, video and audio (up to 10 files, 50 MB each).',
    ),
    contactStep(),
  ],
} satisfies FormDefinitionInput;
