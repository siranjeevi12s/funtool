import { activities, legal, site } from '../lib/catalog'
export default function sitemap() {
  return ['', ...activities.map((a) => a.slug), ...Object.keys(legal)].map((s) => ({
    url: site + '/' + s,
  }))
}
