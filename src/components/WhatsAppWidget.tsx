import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, X } from 'lucide-react';
import { useSiteData } from '../context/SiteContext';

const DEFAULT_WHATSAPP_MESSAGE =
  'Hello Zaffran Hospitality, I am interested in your catering services. I would like to discuss my upcoming event.';

export function buildWhatsAppUrl(rawNumber: string, message: string = DEFAULT_WHATSAPP_MESSAGE): string | null {
  const digits = rawNumber.replace(/\D/g, '');
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function WhatsAppWidget() {
  const { settings } = useSiteData();
  const [showNotice, setShowNotice] = useState(false);

  const waUrl = buildWhatsAppUrl(settings.whatsappNumber);

  if (waUrl) {
    return (
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Zaffran Hospitality on WhatsApp"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 bg-[#641E2B] text-[#F8F4EA] border border-[#C8A45D] px-4 py-3 shadow-lg hover:bg-[#4B141E] transition-colors"
      >
        <MessageCircle className="w-5 h-5 text-[#C8A45D]" aria-hidden="true" />
        <span className="text-sm font-medium whitespace-nowrap">WhatsApp</span>
      </a>
    );
  }

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {showNotice && (
        <div className="mb-3 w-72 bg-[#171717] text-[#F8F4EA] border border-[#C8A45D]/50 p-4 shadow-xl">
          <div className="flex items-start justify-between gap-2 mb-2">
            <p className="font-serif text-base text-[#C8A45D]">WhatsApp Concierge</p>
            <button
              type="button"
              onClick={() => setShowNotice(false)}
              aria-label="Close WhatsApp notice"
              className="text-[#F8F4EA]/70 hover:text-[#F8F4EA] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-[#F8F4EA]/80 leading-relaxed mb-3">
            The WhatsApp business number can be configured in Admin Settings. In the meantime, you can submit your event enquiry directly online.
          </p>
          <div className="flex items-center gap-2">
            <Link
              to="/book"
              onClick={() => setShowNotice(false)}
              className="px-3 py-1.5 bg-[#C8A45D] text-[#171717] text-xs font-semibold hover:bg-[#DFC488] transition-colors whitespace-nowrap"
            >
              Book an Event
            </Link>
            <Link
              to="/admin"
              onClick={() => setShowNotice(false)}
              className="px-3 py-1.5 border border-[#C8A45D]/50 text-[#F8F4EA] text-xs hover:border-[#C8A45D] transition-colors whitespace-nowrap"
            >
              Admin Settings
            </Link>
          </div>
        </div>
      )}
      <button
        type="button"
        onClick={() => setShowNotice((prev) => !prev)}
        aria-label="WhatsApp Enquiry"
        className="inline-flex items-center gap-2.5 bg-[#641E2B] text-[#F8F4EA] border border-[#C8A45D] px-4 py-3 shadow-lg hover:bg-[#4B141E] transition-colors cursor-pointer"
      >
        <MessageCircle className="w-5 h-5 text-[#C8A45D]" aria-hidden="true" />
        <span className="text-sm font-medium whitespace-nowrap">WhatsApp</span>
      </button>
    </div>
  );
}
