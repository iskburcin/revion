import { MessageCircle } from 'lucide-react';
import { whatsappHref } from '@/lib/site-links';

/**
 * Floating WhatsApp click-to-chat link from `lg` (no widget script, nothing loads
 * until clicked). Below `lg` the sticky bottom bar carries WhatsApp instead.
 */
export function WhatsAppButton({ number, message, label }: { number: string; message: string; label: string }) {
  return (
    <a
      href={whatsappHref(number, message)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="fixed right-6 bottom-6 z-40 hidden h-14 w-14 items-center justify-center rounded-full bg-accent text-accent-ink shadow-card transition hover:scale-105 lg:inline-flex"
    >
      <MessageCircle className="h-7 w-7" aria-hidden="true" />
    </a>
  );
}
