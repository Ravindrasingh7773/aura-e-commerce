import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  // Returns rules mapping for search engine bots indexing the platform
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin/', '/dashboard/', '/api/', '/checkout/'],
    },
    sitemap: 'https://aura.com/sitemap.xml',
  };
}
