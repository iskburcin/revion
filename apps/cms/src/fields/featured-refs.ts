import type { ArrayField, Field, FilterOptions } from 'payload';
import { LOCALES, REFERENCE_TARGETS, type ReferenceTarget } from '@revion/schemas';

/**
 * Curated placements (08-cms-content-model.md §8.5): an ordered array, one row
 * per referenced project / blog post, each with an explicit language choice.
 * The site resolves rows with `resolveRefs` (@revion/schemas) per locale, so a
 * Turkish-only post never appears on an English page.
 */
export function featuredRefs(
  name: string,
  options: {
    label: { tr: string; en: string };
    relationTo?: readonly ReferenceTarget[];
    maxRows?: number;
    filterOptions?: FilterOptions;
    description?: { tr: string; en: string };
  },
): ArrayField {
  const relationTo = [...(options.relationTo ?? REFERENCE_TARGETS)];
  return {
    name,
    type: 'array',
    label: options.label,
    maxRows: options.maxRows,
    labels: {
      singular: { tr: 'Referans', en: 'Reference' },
      plural: { tr: 'Referanslar', en: 'References' },
    },
    admin: {
      description: options.description ?? {
        tr: 'Sıra burada belirlenir. Seçilen dilde yayında olmayan içerik o dilde otomatik gizlenir.',
        en: 'Order is set here. Items not published in a language are hidden in that language.',
      },
      initCollapsed: false,
    },
    fields: [
      {
        type: 'row',
        fields: [
          itemField(relationTo, options.filterOptions),
          {
            // NOT "locales": `<array>_locales` collides with Payload's localized-table name.
            name: 'showIn',
            type: 'select',
            hasMany: true,
            required: true,
            defaultValue: [...LOCALES],
            options: LOCALES.map((l) => ({ value: l, label: l.toUpperCase() })),
            label: { tr: 'Göster', en: 'Show in' },
            admin: { width: '35%' },
          },
        ],
      },
    ],
  };
}

function itemField(relationTo: ReferenceTarget[], filterOptions?: FilterOptions): Field {
  const base = {
    name: 'item',
    required: true,
    filterOptions,
    label: { tr: 'İçerik', en: 'Item' },
    admin: { width: '65%' },
  } as const;
  return relationTo.length === 1
    ? { ...base, type: 'relationship', relationTo: relationTo[0]! }
    : { ...base, type: 'relationship', relationTo };
}

/** Restricts targets to items tagged with the door being edited (ADR-0008: no cross-door copy). */
export const sameDoorFilter: FilterOptions = ({ data }) => {
  const key = (data as { key?: string } | undefined)?.key;
  return key ? { doors: { in: [key] } } : true;
};
