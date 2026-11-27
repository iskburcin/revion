'use client';

import { Check, Link2, Share2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState, useSyncExternalStore } from 'react';
import { createAppLogger } from '@/lib/logger';
import { SocialIcon } from './social-icon';

const log = createAppLogger('share');
const noopSubscribe = () => () => {};

/** Share-intent URLs only (no SDKs). Uses the native share sheet when available. */
export function ShareButtons({ url, title }: { url: string; title: string }) {
  const t = useTranslations('blog');
  const [copied, setCopied] = useState(false);
  // Client-only capability check without a hydration mismatch.
  const canShare = useSyncExternalStore(
    noopSubscribe,
    () => 'share' in navigator,
    () => false,
  );
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const targets = [
    { platform: 'whatsapp' as const, href: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`, label: 'WhatsApp' },
    { platform: 'linkedin' as const, href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`, label: 'LinkedIn' },
    { platform: 'x' as const, href: `https://x.com/intent/post?url=${encodedUrl}&text=${encodedTitle}`, label: 'X' },
    { platform: 'facebook' as const, href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`, label: 'Facebook' },
  ];

  const nativeShare = async () => {
    try {
      await navigator.share({ title, url });
      log.info('shared natively');
    } catch {
      // user cancelled
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      log.warn('copy failed', { err });
    }
  };

  const btn = 'inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-ink transition hover:border-accent hover:text-accent';

  return (
    <div className="flex flex-wrap items-center gap-2" aria-label={t('share')} role="group">
      <span className="mr-1 text-sm text-muted">{t('share')}</span>
      {canShare && (
        <button type="button" onClick={nativeShare} className={btn} aria-label={t('share')}>
          <Share2 className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
      {targets.map((target) => (
        <a key={target.platform} href={target.href} target="_blank" rel="noopener noreferrer" className={btn} aria-label={target.label}>
          <SocialIcon platform={target.platform} className="h-4 w-4" />
        </a>
      ))}
      <button type="button" onClick={copy} className={btn} aria-label={copied ? t('copied') : t('copyLink')}>
        {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Link2 className="h-4 w-4" aria-hidden="true" />}
      </button>
    </div>
  );
}
