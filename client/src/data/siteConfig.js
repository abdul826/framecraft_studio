// Configurable studio metadata (placeholder values until real studio details are finalized).
// Replace with API-loaded SiteSettings in a later integration phase.
export const siteConfig = {
  brandName: 'FrameCraft Studio',
  brandShortName: 'FrameCraft',
  cmsLabel: 'Studio CMS',
  tagline: 'Photography, Videography, Cinematography & Creative Editing.',
  location: 'Indore, Madhya Pradesh',
  serviceArea: 'Serving Indore, Bhopal & nearby areas',
  phoneDisplay: '+91 [Studio Phone Placeholder]',
  emailDisplay: 'hello@framecraftstudio.example',
  socialLinks: [
    { label: 'Instagram', href: '#instagram', placeholder: true },
    { label: 'YouTube', href: '#youtube', placeholder: true },
    { label: 'Facebook', href: '#facebook', placeholder: true },
  ],
};

export const publicNavItems = [
  { label: 'Home', to: '/', end: true },
  { label: 'Portfolio', to: '/portfolio' },
  { label: 'Services', to: '/services' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export const adminNavItems = [
  { label: 'Overview', to: '/admin', icon: 'LayoutDashboard', end: true, title: 'Dashboard Overview', description: 'Studio summary metrics and quick actions.' },
  { label: 'Projects', to: '/admin/projects', icon: 'Images', title: 'Projects', description: 'Manage published and draft portfolio projects.' },
  { label: 'Media Manager', to: '/admin/media', icon: 'FolderKanban', title: 'Media Manager', description: 'Organize photos and video assets.' },
  { label: 'Categories', to: '/admin/categories', icon: 'Tag', title: 'Categories', description: 'Manage portfolio categories and display order.' },
  { label: 'Services', to: '/admin/services', icon: 'Briefcase', title: 'Services', description: 'Manage service offerings and descriptions.' },
  { label: 'Homepage Editor', to: '/admin/homepage', icon: 'LayoutTemplate', title: 'Homepage Editor', description: 'Configure hero mode, headlines, and featured projects.' },
  { label: 'About Page', to: '/admin/about', icon: 'User', title: 'About Page', description: 'Edit studio introduction and biography.' },
  { label: 'Website Settings', to: '/admin/settings', icon: 'Settings', title: 'Website Settings', description: 'Configure brand, contacts, socials, and SEO defaults.' },
];
