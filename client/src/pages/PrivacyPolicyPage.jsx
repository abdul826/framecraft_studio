import { useSeo } from '../lib/useSeo.js';
import { useGetSiteQuery } from '../store/api/siteApi.js';

export function PrivacyPolicyPage() {
  const { data: site } = useGetSiteQuery();
  useSeo({ title: `Privacy Policy — ${site?.brandName ?? 'FrameCraft Studio'}` });

  const contactChannels = [site?.email, site?.phone].filter(Boolean).join(' / ');

  const sections = [
    {
      title: 'Information you share with the studio',
      body: 'This website has no visitor accounts, online checkout or inquiry forms, and it does not store messages from visitors. If you choose to contact the studio by phone, WhatsApp or email, your message is handled directly on those services and is subject to their own privacy terms.',
    },
    {
      title: 'Portfolio media',
      body: 'Photos and films are published with the permission of the people and clients featured. If you appear in published work and would like it updated or removed, contact the studio using the details below.',
    },
    {
      title: 'Storage in your browser',
      body: 'The site saves only your light or dark theme choice in your browser (local storage key "framecraft-theme") so it is remembered on your next visit. The site does not use advertising cookies, analytics or third-party trackers. Cookies are used only for the studio owner’s private sign-in to the content management area.',
    },
    {
      title: 'Third-party services',
      body: 'Portfolio images and videos are delivered from the Cloudinary media network, site content is loaded from the studio’s own server, and the site’s fonts are loaded from Google Fonts. When your browser loads these, the providers receive standard technical information such as your IP address and browser type. Tapping a WhatsApp, phone or email link opens that app or service.',
    },
    {
      title: 'Contact for privacy questions',
      body: contactChannels
        ? `For privacy questions or media removal requests, contact the studio: ${contactChannels}.`
        : 'For privacy questions or media removal requests, please use the contact details on the Contact page.',
    },
  ];

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-gutter-xl px-gutter-lg py-section-sm sm:px-gutter-xl md:py-section-md">
      <header className="flex flex-col gap-gutter-md border-b border-light-outline-variant pb-gutter-lg dark:border-dark-outline-variant">
        <h1 className="font-display text-3xl font-medium text-light-on-surface sm:text-5xl dark:text-dark-on-surface">
          Privacy Policy
        </h1>
        <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          How this website handles information about its visitors.
        </p>
      </header>

      <div className="flex flex-col gap-gutter-lg">
        {sections.map((section) => (
          <section key={section.title} className="flex flex-col gap-2">
            <h2 className="font-headline text-2xl font-medium text-light-on-surface dark:text-dark-on-surface">
              {section.title}
            </h2>
            <p className="font-body text-sm leading-relaxed text-light-on-surface-variant sm:text-base dark:text-dark-on-surface-variant">
              {section.body}
            </p>
          </section>
        ))}
      </div>
    </article>
  );
}
