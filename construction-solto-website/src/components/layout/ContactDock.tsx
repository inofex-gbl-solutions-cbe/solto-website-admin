import { Phone } from 'lucide-react';
import { SITE, waLink } from '../../config/site';
import { WhatsAppIcon } from '../corp/ui';

/** Always-visible WhatsApp and call buttons (bottom right), shown once the admin has set the numbers. */
export default function ContactDock() {
  if (!SITE.whatsapp && !SITE.phone) return null;
  return (
    <div className="dock-in fixed bottom-5 left-5 z-40 flex flex-col gap-3">
      {SITE.whatsapp && (
        <a href={waLink('Hello, I have an enquiry.')} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"
          className="group relative grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_12px_30px_-10px_rgba(37,211,102,.9)] transition hover:scale-105">
          <span className="absolute inset-0 animate-ping rounded-full bg-[#25D366]/40 [animation-duration:2.4s]" />
          <span className="relative"><WhatsAppIcon size={26} /></span>
          <span className="pointer-events-none absolute left-full ml-3 whitespace-nowrap rounded-lg bg-ink px-3 py-1.5 text-[12.5px] font-medium text-white opacity-0 transition group-hover:opacity-100">Chat on WhatsApp</span>
        </a>
      )}
      {SITE.phone && (
        <a href={SITE.phoneHref} aria-label={`Call ${SITE.phone}`}
          className="group relative grid h-14 w-14 place-items-center rounded-full bg-brand text-white shadow-[0_12px_30px_-10px_rgba(217,82,11,.9)] transition hover:scale-105">
          <Phone size={22} />
          <span className="pointer-events-none absolute left-full ml-3 whitespace-nowrap rounded-lg bg-ink px-3 py-1.5 text-[12.5px] font-medium text-white opacity-0 transition group-hover:opacity-100">Call {SITE.phone}</span>
        </a>
      )}
    </div>
  );
}
