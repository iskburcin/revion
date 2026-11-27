import { MessageCircle } from 'lucide-react';

/** Floating WhatsApp click-to-chat link (no widget script, nothing loads until clicked). */
export function WhatsAppButton({ number, message, label }: { number: string; message: string; label: string }) {
  const href = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="fixed right-4 bottom-4 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#1f8f4e] text-white shadow-card transition hover:scale-105 sm:right-6 sm:bottom-6"
    >
      <MessageCircle className="h-7 w-7" aria-hidden="true" />
    </a>
  );
}
