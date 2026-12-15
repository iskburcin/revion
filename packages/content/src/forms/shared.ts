import type { Guide } from '@revion/schemas';
import { t } from '../helpers';

/** Inline guides used by the pre-analysis form (content is data, ADR-0018). */

export const noiseTypeGuide: Guide = {
  title: t('Ses türünü nasıl ayırt ederim?', 'How do I tell the noise type?'),
  body: t(
    'Konuşma, TV, müzik gibi havadan gelen sesler "hava doğuşlu"dur; duvara yaklaşınca artar. Ayak sesi, eşya çekme, asansör/hidrofor tıkırtısı gibi yapıya çarparak yayılan sesler "darbe/titreşim"dir; zeminde veya duvarda hissedebilirsiniz.',
    'Voices, TV or music travel through the air ("airborne") and get louder near the wall. Footsteps, dragged furniture or lift/pump knocks travel through the structure ("impact/vibration"); you can often feel them in the floor or wall.',
  ),
  blogSlug: 'darbe-sesi-ve-hava-dogusu-ses-farki',
};

export const structureGuide: Guide = {
  title: t('Yapı sistemi neden önemli?', 'Why does the structural system matter?'),
  body: t(
    'Betonarme yapılar kütlesi sayesinde sesi daha iyi keser; hafif ve ağır çelik yapılarda kütle azdır, bu yüzden ayrık (kütle-yay-kütle) katmanlarla tasarım gerekir.',
    'Concrete buildings block sound thanks to their mass; light and heavy steel buildings have little mass, so they need decoupled (mass-spring-mass) build-ups.',
  ),
  blogSlug: 'celik-ve-betonarme-yapilarda-ses-yalitimi',
};

/** Client answer v1 Q42 (2026-12-11): optional phone sound-meter tip. */
export const soundMeterGuide: Guide = {
  title: t('Telefonla ölçmek ister misiniz?', 'Want to measure with your phone?'),
  body: t(
    'Ücretsiz bir ses ölçer uygulamasıyla ölçüp ekran görüntüsünü ekleyebilirsiniz; sonuç yaklaşıktır.',
    'You can measure with a free sound-meter app and attach a screenshot; the result is approximate.',
  ),
};

/** "Emin değilim" / "Bilmiyorum" answers share one value. */
export const UNSURE = { value: 'unsure', label: t('Emin değilim', "I'm not sure") } as const;
