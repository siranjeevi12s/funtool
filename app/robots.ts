import { site } from '../lib/catalog'
export default function robots() {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/admin'] },
    sitemap: site + '/sitemap.xml',
  }
}
