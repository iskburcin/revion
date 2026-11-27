import type { SocialLink } from '@revion/schemas';
import { cn } from '@/lib/utils';
import { SocialIcon } from './social-icon';

const LABELS: Record<SocialLink['platform'], string> = {
  instagram: 'Instagram',
  linkedin: 'LinkedIn',
  youtube: 'YouTube',
  facebook: 'Facebook',
  x: 'X',
  tiktok: 'TikTok',
  whatsapp: 'WhatsApp',
};

/** Plain outbound links (no embeds/pixels → no data sent to platforms until clicked). */
export function SocialLinks({ links, className, showHandles = false }: { links: SocialLink[]; className?: string; showHandles?: boolean }) {
  return (
    <ul className={cn('flex flex-wrap gap-2', className)}>
      {links.map((link) => (
        <li key={link.platform}>
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-2 text-sm text-ink transition hover:border-accent hover:text-accent"
          >
            <SocialIcon platform={link.platform} />
            <span className={showHandles ? '' : 'sr-only'}>{showHandles ? link.handle : LABELS[link.platform]}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
