import { ArrowRight, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ContactCTAStrip } from '../components/home/ContactCTAStrip.jsx';
import { Badge, Button } from '../components/ui/index.js';
import { sampleHomepageConfig } from '../data/homepageData.js';
import { sampleAbout } from '../data/siteData.js';

export function AboutPage({ about = sampleAbout }) {
  return (
    <>
      <section className="mx-auto flex max-w-[1280px] flex-col gap-gutter-xl px-gutter-lg py-section-sm sm:px-gutter-xl md:py-section-md">
        <div className="grid grid-cols-1 items-center gap-gutter-xl lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="aspect-[3/4] overflow-hidden rounded-sm border border-light-outline-variant bg-light-surface-container dark:border-dark-outline-variant dark:bg-dark-surface-container">
              {about.profileImage && (
                <img
                  src={about.profileImage.src}
                  alt={about.profileImage.alt}
                  className="h-full w-full object-cover"
                />
              )}
            </div>
          </div>

          <div className="flex flex-col gap-gutter-md lg:col-span-7 lg:pl-gutter-lg">
            <span className="font-label text-xs font-medium uppercase tracking-[0.16em] text-light-primary dark:text-dark-primary">
              {about.eyebrow}
            </span>
            <h1 className="text-balance font-display text-3xl font-medium leading-tight text-light-on-surface sm:text-5xl dark:text-dark-on-surface">
              {about.headline}
            </h1>
            <p className="max-w-prose font-body text-base leading-relaxed text-light-on-surface-variant sm:text-lg dark:text-dark-on-surface-variant">
              {about.intro}
            </p>
            <div className="rounded-md border border-light-outline-variant bg-light-surface-container p-5 dark:border-dark-outline-variant dark:bg-dark-surface-container">
              <Badge variant="outline" className="mb-3">
                Sample Content — Replace Before Launch
              </Badge>
              <p className="font-body text-sm leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {about.bio}
              </p>
            </div>
            <div className="pt-2">
              <Button as={Link} to="/services" variant="outline">
                <span>Services Overview</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>

        {/* Creative Philosophy & Approach */}
        <div className="grid grid-cols-1 gap-gutter-lg border-t border-light-outline-variant pt-gutter-xl md:grid-cols-2 dark:border-dark-outline-variant">
          {about.pillars.map((pillar) => (
            <div
              key={pillar.title}
              className="rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg dark:border-dark-outline-variant dark:bg-dark-surface-container"
            >
              <h2 className="font-headline text-2xl font-medium text-light-on-surface dark:text-dark-on-surface">
                {pillar.title}
              </h2>
              <p className="mt-3 font-body text-sm leading-relaxed text-light-on-surface-variant sm:text-base dark:text-dark-on-surface-variant">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>

        {/* Service Locations */}
        <div className="flex flex-col gap-4 border-t border-light-outline-variant pt-gutter-xl dark:border-dark-outline-variant">
          <h2 className="font-headline text-2xl font-medium text-light-on-surface dark:text-dark-on-surface">
            Service Locations
          </h2>
          <div className="flex flex-wrap gap-2">
            {about.serviceAreas.map((area) => (
              <span
                key={area}
                className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container px-4 py-1.5 font-label text-xs font-medium text-light-on-surface dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface"
              >
                <MapPin className="h-3.5 w-3.5 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                {area}
              </span>
            ))}
          </div>
        </div>
      </section>

      <ContactCTAStrip
        contact={{
          ...sampleHomepageConfig.contactCta,
          headline: "Let's discuss your upcoming project.",
        }}
      />
    </>
  );
}
