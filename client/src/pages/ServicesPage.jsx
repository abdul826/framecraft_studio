import { ContactCTAStrip } from '../components/home/ContactCTAStrip.jsx';
import { ServiceCard } from '../components/public/ServiceCard.jsx';
import { EmptyState, ErrorBanner, Skeleton } from '../components/ui/index.js';
import { digitsOnly, serviceToCard } from '../lib/adapters.js';
import { useSeo } from '../lib/useSeo.js';
import { getApiErrorMessage } from '../store/api/baseApi.js';
import { useGetServicesQuery } from '../store/api/serviceApi.js';
import { useGetSiteQuery } from '../store/api/siteApi.js';

export function ServicesPage() {
  const servicesQuery = useGetServicesQuery();
  const site = useGetSiteQuery();
  const services = (servicesQuery.data ?? []).map(serviceToCard);

  useSeo({
    title: 'Services — FrameCraft Studio',
    description: 'Photography, cinematography and editing services in Indore, Bhopal and nearby areas.',
  });

  return (
    <>
      <section className="mx-auto flex max-w-[1280px] flex-col gap-gutter-xl px-gutter-lg py-section-sm sm:px-gutter-xl md:py-section-md">
        <header className="flex flex-col gap-gutter-md border-b border-light-outline-variant pb-gutter-xl dark:border-dark-outline-variant">
          <span className="font-label text-xs font-medium uppercase tracking-[0.16em] text-light-primary dark:text-dark-primary">
            Studio Capabilities
          </span>
          <h1 className="max-w-3xl text-balance font-display text-3xl font-medium leading-tight text-light-on-surface sm:text-5xl lg:text-[56px] lg:leading-[62px] dark:text-dark-on-surface">
            Photography, Cinema &amp; Post-Production
          </h1>
          <p className="max-w-2xl text-pretty font-body text-base leading-relaxed text-light-on-surface-variant sm:text-lg dark:text-dark-on-surface-variant">
            Every assignment is quoted personally based on scope, dates, location, and deliverables. No fixed public pricing or rigid packages.
          </p>
        </header>

        {servicesQuery.isError ? (
          <ErrorBanner
            title="Could not load services"
            message={getApiErrorMessage(servicesQuery.error)}
            onRetry={servicesQuery.refetch}
          />
        ) : servicesQuery.isLoading ? (
          <div className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-72 w-full" />
            ))}
          </div>
        ) : services.length === 0 ? (
          <EmptyState
            title="No services listed yet"
            description="Active services managed in the Admin CMS will appear here."
          />
        ) : (
          <div className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        )}
      </section>

      <ContactCTAStrip
        contact={{
          headline: 'Ready to plan your shoot?',
          whatsappNumber: digitsOnly(site.data?.whatsapp) || null,
          phoneNumber: digitsOnly(site.data?.phone) ? site.data.phone : null,
          whatsappMessage: site.data?.whatsappMessage,
          contactPageTo: '/contact',
        }}
      />
    </>
  );
}
