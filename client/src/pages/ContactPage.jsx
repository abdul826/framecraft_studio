import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { Badge } from '../components/ui/index.js';
import { sampleContact } from '../data/siteData.js';

function hasDigits(value) {
  return typeof value === 'string' && value.replace(/\D/g, '').length >= 8;
}

export function ContactPage({ contact = sampleContact }) {
  const hasWhatsapp = hasDigits(contact.whatsappNumber);
  const hasPhone = hasDigits(contact.phoneNumber);
  const hasEmail = typeof contact.email === 'string' && contact.email.includes('@');

  return (
    <section className="mx-auto flex max-w-[1280px] flex-col gap-gutter-xl px-gutter-lg py-section-sm sm:px-gutter-xl md:py-section-md">
      <header className="flex flex-col gap-gutter-md border-b border-light-outline-variant pb-gutter-xl dark:border-dark-outline-variant">
        <span className="font-label text-xs font-medium uppercase tracking-[0.16em] text-light-primary dark:text-dark-primary">
          {contact.eyebrow}
        </span>
        <h1 className="max-w-3xl text-balance font-display text-3xl font-medium leading-tight text-light-on-surface sm:text-5xl dark:text-dark-on-surface">
          {contact.headline}
        </h1>
        <p className="max-w-2xl text-pretty font-body text-base leading-relaxed text-light-on-surface-variant sm:text-lg dark:text-dark-on-surface-variant">
          {contact.description}
        </p>
      </header>

      <div className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-12">
        {/* Direct Contact Channels */}
        <div className="flex flex-col gap-gutter-md lg:col-span-7">
          {hasWhatsapp || hasPhone || hasEmail ? (
            <div className="flex flex-wrap gap-3">
              {hasWhatsapp && (
                <a
                  href={`https://wa.me/${contact.whatsappNumber.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded bg-light-primary px-6 py-3.5 font-label text-sm font-medium text-light-on-primary hover:opacity-90 dark:bg-dark-primary dark:text-dark-on-primary"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Message on WhatsApp</span>
                </a>
              )}
              {hasPhone && (
                <a
                  href={`tel:${contact.phoneNumber.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-2 rounded border border-light-outline px-6 py-3.5 font-label text-sm font-medium text-light-on-surface hover:border-light-primary dark:border-dark-outline dark:text-dark-on-surface dark:hover:border-dark-primary"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span>Call Studio</span>
                </a>
              )}
              {hasEmail && (
                <a
                  href={`mailto:${contact.email}`}
                  className="inline-flex items-center gap-2 rounded border border-light-outline px-6 py-3.5 font-label text-sm font-medium text-light-on-surface hover:border-light-primary dark:border-dark-outline dark:text-dark-on-surface dark:hover:border-dark-primary"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>{contact.email}</span>
                </a>
              )}
            </div>
          ) : (
            <div className="rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg dark:border-dark-outline-variant dark:bg-dark-surface-container">
              <Badge variant="outline" className="mb-3">
                Contact Details Pending Configuration
              </Badge>
              <p className="font-body text-sm leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Direct WhatsApp, phone, and email buttons will activate automatically once verified studio contact details are added through Website Settings. No placeholder phone numbers or broken external links are rendered here.
              </p>
            </div>
          )}

          {/* Project Discussion Process */}
          <div className="mt-4 flex flex-col gap-4">
            <h2 className="font-headline text-2xl font-medium text-light-on-surface dark:text-dark-on-surface">
              Project Discussion Process
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {contact.process.map((item, idx) => (
                <div
                  key={item.step}
                  className="rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-md dark:border-dark-outline-variant dark:bg-dark-surface-container"
                >
                  <span className="font-mono text-xs text-light-primary dark:text-dark-primary">
                    0{idx + 1}
                  </span>
                  <h3 className="mt-2 font-headline text-lg font-medium text-light-on-surface dark:text-dark-on-surface">
                    {item.step}
                  </h3>
                  <p className="mt-1.5 font-body text-xs leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Location & Social Details */}
        <aside className="flex flex-col gap-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg lg:col-span-5 dark:border-dark-outline-variant dark:bg-dark-surface-container">
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-light-primary dark:text-dark-primary" aria-hidden="true" />
            <div>
              <h2 className="font-headline text-2xl font-medium text-light-on-surface dark:text-dark-on-surface">
                Indore &amp; Bhopal
              </h2>
              <p className="mt-1 font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {contact.location}
              </p>
              <p className="mt-0.5 font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Serving {contact.serviceAreas}
              </p>
            </div>
          </div>

          <div className="border-t border-light-outline-variant pt-4 dark:border-dark-outline-variant">
            <p className="font-label text-xs font-medium uppercase tracking-widest text-light-primary dark:text-dark-primary">
              Social Channels
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {contact.socialLinks.map((social) =>
                social.url ? (
                  <a
                    key={social.label}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-light-outline-variant px-4 py-1.5 font-label text-xs font-medium text-light-on-surface hover:border-light-primary dark:border-dark-outline-variant dark:text-dark-on-surface dark:hover:border-dark-primary"
                  >
                    {social.label}
                  </a>
                ) : (
                  <span
                    key={social.label}
                    className="rounded-full border border-dashed border-light-outline-variant px-4 py-1.5 font-label text-xs text-light-on-surface-variant dark:border-dark-outline-variant dark:text-dark-on-surface-variant"
                  >
                    {social.label} (pending URL)
                  </span>
                ),
              )}
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
