import { Category } from '../categories/category.model.js';
import { Project } from '../projects/project.model.js';
import { env } from '../../config/env.js';

const STATIC_PATHS = ['/', '/portfolio', '/services', '/about', '/contact', '/privacy'];

const escapeXml = (value) =>
  String(value).replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]);

// sitemap.xml lists public pages and published projects only (never drafts or admin routes).
export async function getSitemap(_req, res) {
  const activeCategoryIds = (await Category.find({ isActive: true }).select('_id')).map((c) => c._id);
  const projects = await Project.find({ status: 'published', categoryId: { $in: activeCategoryIds } })
    .select('slug updatedAt')
    .sort({ publishedAt: -1 });

  const entries = [
    ...STATIC_PATHS.map((path) => ({ loc: `${env.siteUrl}${path === '/' ? '' : path}` || env.siteUrl })),
    ...projects.map((p) => ({
      loc: `${env.siteUrl}/portfolio/${p.slug}`,
      lastmod: p.updatedAt.toISOString(),
    })),
  ];

  const body = entries
    .map((e) => `  <url><loc>${escapeXml(e.loc)}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ''}</url>`)
    .join('\n');

  res
    .type('application/xml')
    .set('Cache-Control', 'public, max-age=3600')
    .send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`);
}
