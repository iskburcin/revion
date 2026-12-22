import type { Guide } from '@zarf/schemas';
import { t } from '../helpers';

/** Inline guides used by the pre-assessment form (content is data, ADR-0018/0023). */

export const noiseTypeGuide: Guide = {
  title: t('Kaynağı nasıl ayırt ederim?', 'How do I tell the source?'),
  body: t(
    'Konuşma, TV, müzik gibi havadan gelen sesler duvara yaklaşınca artar. Ayak sesi, eşya çekme gibi darbeler yapıya çarparak yayılır. Hidrofor, pompa, jeneratör ve tesisat sesi çoğunlukla titreşim ya da uğultu olarak gelir; zeminde veya duvarda hissedebilirsiniz.',
    'Voices, TV or music travel through the air and get louder near the wall. Footsteps or dragged furniture hit the structure and spread through it. Booster pumps, pumps, generators and pipework usually arrive as vibration or hum; you can often feel them in the floor or wall.',
  ),
  blogSlug: 'darbe-sesi-ve-hava-dogusu-ses-farki',
};

/** "Emin değilim" / "Bilmiyorum" answers share one value. */
export const UNSURE = { value: 'unsure', label: t('Emin değilim', "I'm not sure") } as const;
