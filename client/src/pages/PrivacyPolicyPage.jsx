import { Badge } from '../components/ui/index.js';

const SECTIONS = [
  {
    title: '1. Information You Share Directly',
    body: 'This website does not include visitor accounts, online checkout, or automated inquiry databases in v1. If you choose to contact the studio by phone, WhatsApp, or email, your message is handled directly on those channels.',
  },
  {
    title: '2. Portfolio Media & Client Consent',
    body: 'Photos and films published on this portfolio should only appear with appropriate client authorization. Requests to update or remove media should be directed to the studio once verified contact details are published.',
  },
  {
    title: '3. Theme Preferences & Local Storage',
    body: 'The site stores only your light or dark theme preference locally in your browser under the key "framecraft-theme" so your choice persists across visits. No advertising cookies or third-party trackers are implemented.',
  },
  {
    title: '4. Contact for Privacy Questions',
    body: 'Replace this placeholder section with the studio’s verified contact email, hosting provider disclosure, media CDN details, and legally reviewed privacy practices before production launch.',
  },
];

export function PrivacyPolicyPage() {
  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-gutter-xl px-gutter-lg py-section-sm sm:px-gutter-xl md:py-section-md">
      <header className="flex flex-col gap-gutter-md border-b border-light-outline-variant pb-gutter-lg dark:border-dark-outline-variant">
        <Badge variant="warning" className="w-fit">
          Placeholder — Legal Review Required Before Launch
        </Badge>
        <h1 className="font-display text-3xl font-medium text-light-on-surface sm:text-5xl dark:text-dark-on-surface">
          Privacy Policy
        </h1>
        <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          [Placeholder Notice] Replace all sections below with accurate, verified privacy disclosures reflecting the actual hosting, analytics, and media providers used in production.
        </p>
      </header>

      <div className="flex flex-col gap-gutter-lg">
        {SECTIONS.map((sec) => (
          <section key={sec.title} className="flex flex-col gap-2">
            <h2 className="font-headline text-2xl font-medium text-light-on-surface dark:text-dark-on-surface">
              {sec.title}
            </h2>
            <p className="font-body text-sm leading-relaxed text-light-on-surface-variant sm:text-base dark:text-dark-on-surface-variant">
              {sec.body}
            </p>
          </section>
        ))}
      </div>
    </article>
  );
}
