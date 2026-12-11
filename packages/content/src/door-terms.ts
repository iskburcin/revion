import type { TermRef } from '@revion/schemas';
import { t } from './helpers';

/**
 * Knowledge-centre answers the door pages link to (`/bilgi-merkezi#<slug>`, brief §7.2).
 * The knowledge-centre module owns the answers and their final slugs: this is the one
 * place to rename a slug if that module picks a different one.
 * Slugs match the knowledge-centre question table (its ADR, branch claude/bilgi-merkezi).
 * HOOK(knowledge-centre): after merge, add a test that every slug below exists in its data.
 */
const ref = (slug: string, tr: string, en: string): TermRef => ({ slug, label: t(tr, en) });

export const doorTerms = {
  airborneImpact: ref('havadan-ses-darbe-sesi-farki', 'Havadan ses / darbe sesi nedir?', 'Airborne vs impact noise?'),
  massSpringMass: ref('kutle-yay-kutle', 'Kütle-yay-kütle nedir?', 'What is mass-spring-mass?'),
  soundBridge: ref('ses-koprusu', 'Ses köprüsü nedir?', 'What is a sound bridge?'),
  floatingFloor: ref('yuzer-doseme-nedir', 'Yüzer döşeme nedir?', 'What is a floating floor?'),
  edgeStrip: ref('kenar-bandi', 'Kenar bandı neden önemlidir?', 'Why does the edge strip matter?'),
  footsteps: ref('ayak-sesi-nasil-azaltilir', 'Ayak sesi neden geçer?', 'Why do footsteps come through?'),
  structureBorne: ref('yapisal-titresim', 'Yapısal titreşim nedir?', 'What is structure-borne vibration?'),
  mount: ref('takoz-nasil-calisir', 'Takoz nasıl çalışır?', 'How does an isolator work?'),
  mountTypes: ref('elastomerik-yayli-takoz-farki', 'Elastomerik ve yaylı takoz farkı', 'Elastomeric vs spring mounts'),
  naturalFrequency: ref('dogal-frekans', 'Doğal frekans nedir?', 'What is natural frequency?'),
  insulationVsAbsorption: ref(
    'ses-yalitimi-ses-emilimi-farki',
    'Ses yalıtımı ile ses emilimi aynı mı?',
    'Insulation vs absorption?',
  ),
  weakLinks: ref('kapi-pencere-havalandirma-zayif-halka', 'Kapı ve havalandırma neden zayıf halka?', 'Why are doors and vents weak links?'),
  lowFrequency: ref('dusuk-frekans-bas-sesler', 'Bas sesler neden zor yalıtılır?', 'Why is bass hard to insulate?'),
  lightSteel: ref('hafif-celik-ses-yalitimi', 'Hafif çelikte yalıtım neden zor?', 'Why is light steel harder?'),
  concrete: ref('betonarme-ses-duyulur', 'Betonarmede neden hâlâ ses duyulur?', 'Why is concrete still noisy?'),
  regulation: ref('ses-yalitimi-yonetmeligi', 'Yönetmelik var mı?', 'Is there a regulation?'),
  floatingScreedVsParquet: ref('yuzer-sap-yuzer-parke-farki', 'Yüzer şap ile yüzer parke aynı mı?', 'Floating screed vs floating parquet?'),
  spaceLoss: ref('yalitim-oda-yuksekligi-alani', 'Yalıtım odayı küçültür mü?', 'Does insulation make the room smaller?'),
  duration: ref('uygulama-suresi-tasinma', 'Uygulama ne kadar sürer?', 'How long does the work take?'),
  price: ref('fiyat-nasil-belirlenir', 'Fiyat nasıl belirlenir?', 'How is the price set?'),
  silence: ref('ses-tamamen-kesilir-mi', 'Ses tamamen kesilir mi?', 'Will the noise stop completely?'),
} as const satisfies Record<string, TermRef>;

/** Every slug the door pages link to (used by tests and the hand-over to the knowledge centre). */
export const doorTermSlugs: readonly string[] = Object.values(doorTerms).map((term) => term.slug);
