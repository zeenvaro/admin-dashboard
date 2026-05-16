import { MetadataRoute } from 'next';
import { posts } from '../lib/blog';
import { products } from '../lib/products';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://zeenvaro.com';
  const locales = ['ar', 'en', 'fr'];
  const routes = ['', '/products', '/about', '/contact', '/blog'];

  const staticUrls = locales.flatMap(locale => 
    routes.map(route => ({
      url: `${baseUrl}/${locale}${route}`,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: route === '' ? 1 : 0.8,
    }))
  );

  const productUrls = locales.flatMap(locale =>
    products.map(product => ({
      url: `${baseUrl}/${locale}/products/${product.slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    }))
  );

  const blogUrls = locales.flatMap(locale =>
    posts.map(post => ({
      url: `${baseUrl}/${locale}/blog/${post.slug}`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    }))
  );

  return [...staticUrls, ...productUrls, ...blogUrls];
}
