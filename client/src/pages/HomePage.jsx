import { AboutPreview } from '../components/home/AboutPreview.jsx';
import { ContactCTAStrip } from '../components/home/ContactCTAStrip.jsx';
import { FeaturedProjects } from '../components/home/FeaturedProjects.jsx';
import { HeroSection } from '../components/home/HeroSection.jsx';
import { PortfolioPreview } from '../components/home/PortfolioPreview.jsx';
import { ServicesPreview } from '../components/home/ServicesPreview.jsx';
import { sampleHomepageConfig } from '../data/homepageData.js';

export function HomePage({ data = sampleHomepageConfig }) {
  return (
    <>
      <HeroSection hero={data.hero} />
      <AboutPreview about={data.about} />
      <FeaturedProjects projects={data.featuredProjects} />
      <ServicesPreview services={data.servicesPreview} />
      <PortfolioPreview
        categories={data.portfolioPreviewCategories}
        items={data.portfolioPreviewItems}
      />
      <ContactCTAStrip contact={data.contactCta} />
    </>
  );
}
