import type { postsTr } from './posts-tr';

type PostInput = (typeof postsTr)[number];

/** English versions share slugs with the Turkish originals (translation key = slug). */
export const postsEn: PostInput[] = [
  {
    slug: 'darbe-sesi-ve-hava-dogusu-ses-farki',
    title: 'Impact noise or airborne noise? Tell them apart in one minute',
    excerpt:
      "The first step to the right fix is knowing the noise type. Why can't a neighbour's TV and footsteps upstairs be solved the same way?",
    doors: ['homeowners', 'projects'],
    category: 'Guide',
    publishedAt: '2026-11-20',
    readingMinutes: 3,
    body: `## Two kinds of noise, two paths

- **Airborne noise:** voices, TV, music. Sound travels through the air and makes the wall vibrate.
- **Impact (structure-borne) noise:** footsteps, dragged chairs, lift or pump knocks. Energy enters the structure directly and travels through slabs and columns.

## Quick self-test

1. **Put your ear near the wall.** If it gets clearly louder, it is probably airborne.
2. **Put your hand on the floor or wall.** If you feel a slight vibration, it is impact/vibration.
3. **Think about direction.** Noise that seems to come "from everywhere" is usually structure-borne.

Airborne noise needs **mass and airtightness**; impact noise needs **decoupling** from the structure. Not sure? Choose **"I'm not sure"** in the form and we will check on site.`,
  },
  {
    slug: 'duvar-tipinizi-nasil-anlarsiniz',
    title: 'How to find out what your wall is made of',
    excerpt: 'Concrete, brick, aerated block or plasterboard — the wall type decides which system fits.',
    doors: ['homeowners'],
    category: 'Guide',
    publishedAt: '2026-11-18',
    readingMinutes: 2,
    body: `## The knock test

- **Dull, solid, short sound:** likely concrete or solid brick.
- **Hollow, ringing sound:** likely plasterboard or a lightweight partition.

## Socket check

With the power off, a **cavity** behind a socket box points to a light wall.

## Why we ask

Light walls resonate and need a different build-up; solid walls usually benefit most from a decoupled lining.`,
  },
  {
    slug: 'apartmanda-asansor-ve-hidrofor-gurultusu',
    title: 'Lift and booster pump noise in apartment buildings',
    excerpt: 'Night-time humming and knocking usually comes from building machinery. The fix is to decouple it from the structure.',
    doors: ['homeowners', 'mechanical'],
    category: 'Building Services',
    publishedAt: '2026-11-15',
    readingMinutes: 3,
    body: `## Where it comes from

Lift machines, booster pumps and boiler pumps generate **vibration** that travels from their bases into slabs, columns and beams.

## Approach

1. **Measure** frequency and vibration level.
2. **Select isolators** (springs or elastomers) for weight and speed.
3. **Flexible connections** for pipes and ducts.
4. **Verify** with a follow-up measurement.

This work is usually planned with the **building management**.`,
  },
  {
    slug: 'celik-ve-betonarme-yapilarda-ses-yalitimi',
    title: 'Why steel and concrete buildings need different acoustic design',
    excerpt: 'The mass law, the mass-spring-mass principle and the acoustic challenges of steel structures — a summary for contractors and architects.',
    doors: ['projects', 'engineering'],
    category: 'Engineering',
    publishedAt: '2026-11-10',
    readingMinutes: 4,
    body: `## The mass law

For a single-leaf element, doubling the mass adds roughly **6 dB** of sound insulation — concrete has a natural advantage.

## Steel structures

Low surface mass and many junctions make steel buildings prone to **flanking transmission**. Simply adding thickness is inefficient.

## Mass-spring-mass

A resilient layer between two masses gives far better insulation above the **resonance frequency**. Used in floating screeds, decoupled stud walls and resilient ceilings. Early design decisions keep the per-m² cost low.`,
  },
  {
    slug: 'endustriyel-gurultu-ve-ses-basinci',
    title: 'Industrial noise: reducing sound pressure levels',
    excerpt: 'The source–path–receiver approach for factories and generator rooms, and why measurement comes first.',
    doors: ['engineering', 'mechanical'],
    category: 'Industrial',
    publishedAt: '2026-11-05',
    readingMinutes: 3,
    body: `## Source – path – receiver

1. **At the source:** isolators, enclosures, silencers.
2. **Along the path:** barriers, panels, floating floors, flexible connections.
3. **At the receiver:** control rooms, PPE (last resort).

## Measure first

We measure **dB(A)** and frequency content, plus vibration where relevant, then set targets against regulations. For generator rooms, **exhaust** and **ventilation** openings are usually the weakest link.`,
  },
];
