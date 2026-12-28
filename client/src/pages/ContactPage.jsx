import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { Badge, ErrorBanner, Skeleton } from '../components/ui/index.js';
import { digitsOnly } from '../lib/adapters.js';
import { useSeo } from '../lib/useSeo.js';
import { getApiErrorMessage } from '../store/api/baseApi.js';
import { useGetSiteQuery } from '../store/api/siteApi.js';

const PROCESS_STEPS = [
  {
    step: 'Share Your Dates & Brief',
    description: 'Send your event date, shoot type, and location in Indore, Bhopal, or nearby areas.',
  },
  {
    step: 'Creative Alignment',
    description: 'Discuss visual direction, deliverables, and timeline with the studio directly.',
  },
  {
    step: 'Production & Delivery',
    description: 'Thoughtful on-location capture followed by curated editing and color grading.',
  },
];

const SOCIAL_CHANNELS = [
  { key: 'instagram', label: 'Instagram' },
  { key: 'youtube', label: 'YouTube' },
  { key: 'facebook', label: 'Facebook' },
];

function hasDigits(value) {
  return digitsOnly(value).length >= 8;
}

export function ContactPage() {
  const { data: site, isLoading, isError, error, refetch } = useGetSiteQuery();

  useSeo({
    title: `Contact — ${site?.brandName ?? 'FrameCraft Studio'}`,
    description: 'Discuss your photography or film project directly with the studio.',
  });

  if (isLoading) {
    return (
      <section className="mx-auto flex max-w-[1280px] flex-col gap-gutter-lg px-gutter-lg py-section-md sm:px-gutter-xl">
        <Skeleton className="h-12 w-2/3" />
        <Skeleton className="h-40 w-full" />
      </section>
    );
  }

  if (isError || !site) {
    return (
      <section className="mx-auto max-w-[1280px] px-gutter-lg py-section-md sm:px-gutter-xl">
        <ErrorBanner title="Could not load contact details" message={getApiErrorMessage(error)} onRetry={refetch} />
      </section>
    );
  }

  const hasWhatsapp = hasDigits(site.whatsapp);
  const hasPhone = hasDigits(site.phone);
  const hasEmail = typeof site.email === 'string' && site.email.includes('@');
  const whatsappHref = hasWhatsapp
    ? `https://wa.me/${digitsOnly(site.whatsapp)}?text=${encodeURIComponent(site.whatsappMessage || '')}`
    : null;
  const socials = SOCIAL_CHANNELS.map((channel) => ({ ...channel, url: site.socialLinks?.[channel.key] || null }));

  return (
    <section className="mx-auto flex max-w-[1280px] flex-col gap-gutter-xl px-gutter-lg py-section-sm sm:px-gutter-xl md:py-section-md">
      <header className="flex flex-col gap-gutter-md border-b border-light-outline-variant pb-gutter-xl dark:border-dark-outline-variant">
        <span className="font-label text-xs font-medium uppercase tracking-[0.16em] text-light-primary dark:text-dark-primary">
          Direct Inquiries
        </span>
        <h1 className="max-w-3xl text-balance font-display text-3xl font-medium leading-tight text-light-on-surface sm:text-5xl dark:text-dark-on-surface">
          Let&apos;s Discuss Your Next Visual Project.
        </h1>
        <p className="max-w-2xl text-pretty font-body text-base leading-relaxed text-light-on-surface-variant sm:text-lg dark:text-dark-on-surface-variant">
          Pricing varies per assignment and is shared directly after discussing your dates, location, and deliverables.
          Reach out personally—no rigid packages or automated booking forms.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-12">
        <div className="flex flex-col gap-gutter-md lg:col-span-7">
          {hasWhatsapp || hasPhone || hasEmail ? (
            <div className="flex flex-wrap gap-3">
              {whatsappHref && (
                <a
                  href={whatsappHref}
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
                  href={`tel:${site.phone.replace(/[^\d+]/g, '')}`}
                  className="inline-flex items-center gap-2 rounded border border-light-outline px-6 py-3.5 font-label text-sm font-medium text-light-on-surface hover:border-light-primary dark:border-dark-outline dark:text-dark-on-surface dark:hover:border-dark-primary"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span>Call Studio</span>
                </a>
              )}
              {hasEmail && (
                <a
                  href={`mailto:${site.email}`}
                  className="inline-flex items-center gap-2 rounded border border-light-outline px-6 py-3.5 font-label text-sm font-medium text-light-on-surface hover:border-light-primary dark:border-dark-outline dark:text-dark-on-surface dark:hover:border-dark-primary"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>{site.email}</span>
                </a>
              )}
            </div>
          ) : (
            <div className="rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg dark:border-dark-outline-variant dark:bg-dark-surface-container">
              <Badge variant="outline" className="mb-3">
                Contact Details Coming Soon
              </Badge>
              <p className="font-body text-sm leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                The studio&apos;s direct contact details will appear here shortly.
              </p>
            </div>
          )}

          <div className="mt-4 flex flex-col gap-4">
            <h2 className="font-headline text-2xl font-medium text-light-on-surface dark:text-dark-on-surface">
              Project Discussion Process
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {PROCESS_STEPS.map((item, idx) => (
                <div
                  key={item.step}
                  className="rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-md dark:border-dark-outline-variant dark:bg-dark-surface-container"
                >
                  <span className="font-mono text-xs text-light-primary dark:text-dark-primary">0{idx + 1}</span>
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

        <aside className="flex flex-col gap-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg lg:col-span-5 dark:border-dark-outline-variant dark:bg-dark-surface-container">
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-light-primary dark:text-dark-primary" aria-hidden="true" />
            <div>
              <h2 className="font-headline text-2xl font-medium text-light-on-surface dark:text-dark-on-surface">
                {site.location}
              </h2>
              {site.serviceAreas?.length > 0 && (
                <p className="mt-1 font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Serving {site.serviceAreas.join(', ')}
                </p>
              )}
            </div>
          </div>

          {socials.some((social) => social.url) && (
            <div className="border-t border-light-outline-variant pt-4 dark:border-dark-outline-variant">
              <p className="font-label text-xs font-medium uppercase tracking-widest text-light-primary dark:text-dark-primary">
                Social Channels
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {socials
                  .filter((social) => social.url)
                  .map((social) => (
                    <a
                      key={social.key}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-light-outline-variant px-4 py-1.5 font-label text-xs font-medium text-light-on-surface hover:border-light-primary dark:border-dark-outline-variant dark:text-dark-on-surface dark:hover:border-dark-primary"
                    >
                      {social.label}
                    </a>
                  ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
