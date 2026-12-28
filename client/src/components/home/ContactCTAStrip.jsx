import { ArrowRight, MessageCircle, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';

function isValidDigits(value) {
  return typeof value === 'string' && value.replace(/\D/g, '').length >= 8;
}

export function ContactCTAStrip({ contact }) {
  if (!contact) return null;

  const {
    eyebrow = 'Start a Conversation',
    headline = "Let's Create Something Beautiful.",
    description,
    backgroundImage,
    whatsappNumber,
    phoneNumber,
    whatsappMessage = 'Hello FrameCraft Studio, I would like to discuss a project.',
    contactPageTo = '/contact',
  } = contact;

  const hasWhatsapp = isValidDigits(whatsappNumber);
  const hasPhone = isValidDigits(phoneNumber);
  const whatsappHref = hasWhatsapp
    ? `https://wa.me/${whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(whatsappMessage)}`
    : null;
  const phoneHref = hasPhone ? `tel:${phoneNumber.replace(/\s+/g, '')}` : null;

  return (
    <section
      id="contact"
      className="relative overflow-hidden bg-dark-surface py-section-md lg:py-section-lg"
    >
      <div className="absolute inset-0">
        {backgroundImage && (
          <img
            src={backgroundImage.src}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-dark-surface/75" aria-hidden="true" />
      </div>

      <div className="relative z-10 mx-auto flex max-w-[1280px] flex-col items-center gap-gutter-md px-gutter-lg text-center sm:gap-gutter-lg sm:px-gutter-xl">
        {eyebrow && (
          <span className="font-label text-xs font-medium uppercase tracking-[0.16em] text-dark-primary">
            {eyebrow}
          </span>
        )}

        <h2 className="max-w-2xl text-balance font-display text-[28px] font-medium leading-[34px] text-dark-on-surface sm:text-4xl sm:leading-[44px] lg:text-5xl lg:leading-[54px]">
          {headline}
        </h2>

        {description && (
          <p className="max-w-xl text-pretty font-body text-base leading-relaxed text-dark-on-surface/85 sm:text-lg">
            {description}
          </p>
        )}

        <div className="flex w-full flex-col items-center justify-center gap-gutter-sm pt-gutter-xs sm:w-auto sm:flex-row sm:flex-wrap sm:gap-gutter-md">
          {whatsappHref && (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded bg-dark-primary px-8 py-3.5 font-label text-sm font-medium text-dark-on-primary transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-primary sm:w-auto"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Message on WhatsApp</span>
            </a>
          )}

          {phoneHref && (
            <a
              href={phoneHref}
              className="inline-flex w-full items-center justify-center gap-2 rounded border border-dark-on-surface/40 bg-dark-surface/50 px-8 py-3.5 font-label text-sm font-medium text-dark-on-surface transition-colors duration-150 hover:bg-dark-surface/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-primary sm:w-auto"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              <span>Call Now</span>
            </a>
          )}

          {!whatsappHref && !phoneHref && (
            <Link
              to={contactPageTo}
              className="inline-flex w-full items-center justify-center gap-2 rounded bg-dark-primary px-8 py-3.5 font-label text-sm font-medium text-dark-on-primary transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-primary sm:w-auto"
            >
              <span>Visit Contact Page</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
