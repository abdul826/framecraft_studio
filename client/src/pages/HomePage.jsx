import { useMemo } from 'react';
import { AboutPreview } from '../components/home/AboutPreview.jsx';
import { ContactCTAStrip } from '../components/home/ContactCTAStrip.jsx';
import { FeaturedProjects } from '../components/home/FeaturedProjects.jsx';
import { HeroSection } from '../components/home/HeroSection.jsx';
import { PortfolioPreview } from '../components/home/PortfolioPreview.jsx';
import { ServicesPreview } from '../components/home/ServicesPreview.jsx';
import { ErrorBanner, Skeleton } from '../components/ui/index.js';
import { buildHomepageData } from '../lib/adapters.js';
import { useSeo } from '../lib/useSeo.js';
import { getApiErrorMessage } from '../store/api/baseApi.js';
import { useGetCategoriesQuery } from '../store/api/categoryApi.js';
import { useGetProjectsQuery } from '../store/api/projectApi.js';
import { useGetServicesQuery } from '../store/api/serviceApi.js';
import { useGetSiteQuery } from '../store/api/siteApi.js';

export function HomePage() {
  const site = useGetSiteQuery();
  const projects = useGetProjectsQuery({ limit: 12 });
  const services = useGetServicesQuery();
  const categories = useGetCategoriesQuery();

  const data = useMemo(
    () =>
      buildHomepageData({
        site: site.data,
        projects: projects.data?.items ?? [],
        services: services.data ?? [],
        categories: categories.data ?? [],
      }),
    [site.data, projects.data, services.data, categories.data],
  );

  useSeo({
    title: site.data?.seoDefaults?.title,
    description: site.data?.seoDefaults?.description,
    image: data.hero.posterImage?.src ?? data.hero.slides[0]?.src,
  });

  const queries = [site, projects, services, categories];
  const failed = queries.find((query) => query.isError);
  const retryAll = () => queries.forEach((query) => query.isError && query.refetch());

  return (
    <>
      {failed && (
        <div className="mx-auto max-w-[1280px] px-gutter-lg pt-gutter-lg sm:px-gutter-xl">
          <ErrorBanner
            title="Some content could not be loaded"
            message={getApiErrorMessage(failed.error)}
            onRetry={retryAll}
          />
        </div>
      )}

      {site.isLoading ? (
        <Skeleton className="h-[600px] w-full rounded-none sm:h-[680px] lg:h-[760px]" />
      ) : (
        <HeroSection hero={data.hero} />
      )}
      <AboutPreview about={data.about} />
      <FeaturedProjects projects={data.featuredProjects} isLoading={site.isLoading || projects.isLoading} />
      <ServicesPreview services={data.servicesPreview} isLoading={services.isLoading} />
      <PortfolioPreview
        categories={data.portfolioPreviewCategories}
        items={data.portfolioPreviewItems}
        isLoading={projects.isLoading || categories.isLoading}
      />
      <ContactCTAStrip contact={data.contactCta} />
    </>
  );
}
