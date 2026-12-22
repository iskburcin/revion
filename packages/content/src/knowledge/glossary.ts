import type { GlossaryTermInput } from '@zarf/schemas';
import { t } from '../helpers';

/**
 * "?" terms (brief v3 §7.2). Each definition is ONE sentence of at most 25 words, taken from
 * the first knowledge centre (ADR-0015). `questionSlug` is a topic (`topics.ts`), so
 * "Devamı" opens the article section or FAQ entry that answers it now (ADR-0026).
 * TODO(client S45): confirm the one-sentence definitions.
 * §7.2 also lists "Ln,w": §7.3 only defines L’nT,w (a different, field quantity), so no
 * "Ln,w" alias is added until the client supplies a definition (TODO(client), see ADR-0015).
 */
export const glossaryTerms: GlossaryTermInput[] = [
  {
    id: 'desibel',
    term: t('desibel', 'decibel'),
    definition: t('Desibel, ses seviyesini ölçen logaritmik bir birimdir.', 'The decibel is a logarithmic unit that measures sound level.'),
    questionSlug: 'desibel-nedir',
    aliases: { tr: ['dB'], en: ['dB'] },
  },
  {
    id: 'kutle-yay-kutle',
    term: t('kütle-yay-kütle', 'mass-spring-mass'),
    definition: t(
      'İki ağır katmanın arasında esnek bir “yay” görevi gören hava boşluğu ve/veya elastik katman bulunan sistemdir.',
      'A system with an air gap and/or elastic layer acting as a flexible “spring” between two heavy layers.',
    ),
    questionSlug: 'kutle-yay-kutle',
  },
  {
    id: 'yuzer-doseme',
    term: t('yüzer döşeme', 'floating floor'),
    definition: t(
      'Taşıyıcı döşemenin üzerine elastik bir katman serilir, onun üzerine ayrı bir döşeme katmanı (genellikle şap) konur.',
      'An elastic layer is laid on the structural slab, and a separate floor layer (usually screed) is placed on top of it.',
    ),
    questionSlug: 'yuzer-doseme-nedir',
  },
  {
    id: 'yuzer-sap',
    term: t('yüzer şap', 'floating screed'),
    definition: t('“Yüzer şap”, kütleli ve elastik katmanla ayrılmış bir sistemdir.', 'A “floating screed” is a system with mass, separated by an elastic layer.'),
    questionSlug: 'yuzer-sap-yuzer-parke-farki',
    aliases: { tr: ['yüzer şab'], en: [] },
  },
  {
    id: 'ses-koprusu',
    term: t('ses köprüsü', 'sound bridge'),
    definition: t('Yalıtım katmanını “atlayarak” sesin geçtiği sert bağlantıdır.', 'A rigid connection through which sound “bypasses” the insulation layer.'),
    questionSlug: 'ses-koprusu',
    aliases: { tr: ['ses köprü'], en: [] },
  },
  {
    id: 'darbe-sesi',
    term: t('darbe sesi', 'impact sound'),
    definition: t(
      'Darbe sesi (ayak sesi, düşen cisim) doğrudan yapıya çarparak yapıyı titreştirir.',
      'Impact sound (footsteps, a dropped object) strikes the structure directly and makes it vibrate.',
    ),
    questionSlug: 'havadan-ses-darbe-sesi-farki',
  },
  {
    id: 'havadan-gelen-ses',
    term: t('havadan gelen ses', 'airborne sound'),
    definition: t(
      'Havadan gelen ses (konuşma, müzik, TV) havada yayılır ve duvarı ya da döşemeyi titreştirerek diğer tarafa geçer.',
      'Airborne sound (speech, music, TV) travels through the air and passes to the other side by making the wall or floor vibrate.',
    ),
    questionSlug: 'havadan-ses-darbe-sesi-farki',
    aliases: { tr: ['havadan ses', 'hava doğuşlu ses'], en: [] },
  },
  {
    id: 'yapisal-titresim',
    term: t('yapısal titreşim', 'structure-borne vibration'),
    definition: t(
      'Makine, pompa, jeneratör gibi kaynakların, kendi hareketini bağlı olduğu yapıya mekanik olarak aktarmasıdır.',
      'When sources such as machines, pumps or generators transfer their own motion mechanically to the structure they are attached to.',
    ),
    questionSlug: 'yapisal-titresim',
  },
  {
    id: 'takoz',
    term: t('takoz', 'anti-vibration mount'),
    definition: t(
      'Takoz (titreşim izolatörü), makine ile taşıyıcı yapı arasına konan elastik bir elemandır.',
      'An anti-vibration mount (vibration isolator) is an elastic element placed between a machine and the supporting structure.',
    ),
    questionSlug: 'takoz-nasil-calisir',
    aliases: { tr: [], en: ['vibration isolator'] },
  },
  {
    id: 'dogal-frekans',
    term: t('doğal frekans', 'natural frequency'),
    definition: t(
      'Bir sistemin serbest bırakıldığında kendiliğinden salındığı frekanstır.',
      'The frequency at which a system oscillates by itself when released.',
    ),
    questionSlug: 'dogal-frekans',
  },
  {
    id: 'yanki-suresi',
    term: t('yankı süresi', 'reverberation time'),
    definition: t(
      'Yankı süresi (reverberasyon süresi), ses kesildikten sonra oda içindeki ses seviyesinin 60 dB düşmesi için geçen süredir.',
      'Reverberation time is the time it takes for the sound level in a room to drop by 60 dB after the sound stops.',
    ),
    questionSlug: 'yanki-suresi',
    aliases: { tr: ['yankı'], en: ['reverberation'] },
  },
  {
    id: 'ses-emilimi',
    term: t('ses emilimi (yutum)', 'sound absorption'),
    definition: t(
      'Ses emilimi oda içindeki yankıyı azaltır ve genellikle gözenekli, yumuşak malzemelerle yapılır.',
      'Sound absorption reduces reverberation inside a room and is usually done with porous, soft materials.',
    ),
    questionSlug: 'ses-yalitimi-ses-emilimi-farki',
    aliases: { tr: ['ses emilimi', 'ses yutumu', 'yutum'], en: [] },
  },
  {
    id: 'rw',
    term: t('Rw', 'Rw'),
    definition: t(
      'Rw, bir yapı elemanının (duvar, döşeme) laboratuvarda ölçülen havadan ses yalıtımıdır, yüksek değer iyidir.',
      'Rw is the airborne sound insulation of a building element (wall, floor) measured in the laboratory; a higher value is better.',
    ),
    questionSlug: 'rw-dntw-lntw-gostergeler',
  },
  {
    id: 'dntw',
    term: t('DnT,w', 'DnT,w'),
    definition: t(
      'DnT,w, sahada iki oda arasında ölçülen havadan ses yalıtımıdır, yüksek değer iyidir.',
      'DnT,w is the airborne sound insulation measured on site between two rooms; a higher value is better.',
    ),
    questionSlug: 'rw-dntw-lntw-gostergeler',
  },
  {
    id: 'lntw',
    term: t('L’nT,w', 'L’nT,w'),
    definition: t(
      'L’nT,w, sahada üst kattan alt kata ölçülen darbe sesi seviyesidir, düşük değer iyidir.',
      'L’nT,w is the impact sound level measured on site from the floor above to the floor below; a lower value is better.',
    ),
    questionSlug: 'rw-dntw-lntw-gostergeler',
    aliases: { tr: ["L'nT,w"], en: ["L'nT,w"] },
  },
  {
    id: 'akredite-olcum',
    term: t('akredite ölçüm', 'accredited measurement'),
    definition: t(
      'Akredite ölçüm, ölçümü yapan laboratuvarın yeterliliğinin bağımsız bir kuruluşça belgelendiği ölçümdür.',
      'An accredited measurement is one where the competence of the laboratory performing it is certified by an independent body.',
    ),
    questionSlug: 'akredite-olcum',
  },
];
