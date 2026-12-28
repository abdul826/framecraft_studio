import { ArrowRight, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ContactCTAStrip } from '../components/home/ContactCTAStrip.jsx';
import { Button, ErrorBanner, Skeleton } from '../components/ui/index.js';
import { digitsOnly, mediaToUi } from '../lib/adapters.js';
import { useSeo } from '../lib/useSeo.js';
import { getApiErrorMessage } from '../store/api/baseApi.js';
import { useGetSiteQuery } from '../store/api/siteApi.js';

export function AboutPage() {
  const { data: site, isLoading, isError, error, refetch } = useGetSiteQuery();

  useSeo({
    title: `About — ${site?.brandName ?? 'FrameCraft Studio'}`,
    description: site?.about?.intro || site?.seoDefaults?.description,
  });

  if (isLoading) {
    return (
      <section className="mx-auto flex max-w-[1280px] flex-col gap-gutter-lg px-gutter-lg py-section-md sm:px-gutter-xl">
        <Skeleton className="h-12 w-2/3" />
        <Skeleton className="h-64 w-full" />
      </section>
    );
  }

  if (isError || !site) {
    return (
      <section className="mx-auto max-w-[1280px] px-gutter-lg py-section-md sm:px-gutter-xl">
        <ErrorBanner title="Could not load the About page" message={getApiErrorMessage(error)} onRetry={refetch} />
      </section>
    );
  }

  const profileImage = mediaToUi(site.about.profileImage);
  const serviceAreas = site.serviceAreas ?? [];

  return (
    <>
      <section className="mx-auto flex max-w-[1280px] flex-col gap-gutter-xl px-gutter-lg py-section-sm sm:px-gutter-xl md:py-section-md">
        <div className="grid grid-cols-1 items-center gap-gutter-xl lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="aspect-[3/4] overflow-hidden rounded-sm border border-light-outline-variant bg-light-surface-container dark:border-dark-outline-variant dark:bg-dark-surface-container">
              {profileImage && (
                <img src={profileImage.src} alt={profileImage.alt} className="h-full w-full object-cover" />
              )}
            </div>
          </div>

          <div className="flex flex-col gap-gutter-md lg:col-span-7 lg:pl-gutter-lg">
            <span className="font-label text-xs font-medium uppercase tracking-[0.16em] text-light-primary dark:text-dark-primary">
              About the Studio
            </span>
            <h1 className="text-balance font-display text-3xl font-medium leading-tight text-light-on-surface sm:text-5xl dark:text-dark-on-surface">
              {site.about.headline}
            </h1>
            {site.about.intro && (
              <p className="max-w-prose font-body text-base leading-relaxed text-light-on-surface-variant sm:text-lg dark:text-dark-on-surface-variant">
                {site.about.intro}
              </p>
            )}
            {site.about.bio && (
              <p className="max-w-prose whitespace-pre-line font-body text-sm leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {site.about.bio}
              </p>
            )}
            <div className="pt-2">
              <Button as={Link} to="/services" variant="outline">
                <span>Services Overview</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>

        {site.about.philosophy && (
          <div className="border-t border-light-outline-variant pt-gutter-xl dark:border-dark-outline-variant">
            <div className="rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg dark:border-dark-outline-variant dark:bg-dark-surface-container">
              <h2 className="font-headline text-2xl font-medium text-light-on-surface dark:text-dark-on-surface">
                Our Approach
              </h2>
              <p className="mt-3 whitespace-pre-line font-body text-sm leading-relaxed text-light-on-surface-variant sm:text-base dark:text-dark-on-surface-variant">
                {site.about.philosophy}
              </p>
            </div>
          </div>
        )}

        {serviceAreas.length > 0 && (
          <div className="flex flex-col gap-4 border-t border-light-outline-variant pt-gutter-xl dark:border-dark-outline-variant">
            <h2 className="font-headline text-2xl font-medium text-light-on-surface dark:text-dark-on-surface">
              Service Locations
            </h2>
            <div className="flex flex-wrap gap-2">
              {serviceAreas.map((area) => (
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
        )}
      </section>

      <ContactCTAStrip
        contact={{
          headline: "Let's discuss your upcoming project.",
          whatsappNumber: digitsOnly(site.whatsapp) || null,
          phoneNumber: digitsOnly(site.phone) ? site.phone : null,
          whatsappMessage: site.whatsappMessage,
          contactPageTo: '/contact',
        }}
      />
    </>
  );
}
