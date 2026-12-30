import { storageEnabled } from '../../lib/db'
import { notFound } from 'next/navigation'
import { activities, legal, tr } from '../../lib/catalog'
import { ActivityPage } from '../../components/activity'
import Feedback, { LegalText } from '../../components/feedback'
export const revalidate = 300
export const dynamicParams = false
export function generateStaticParams() {
  return [...activities.map((a) => a.slug), ...Object.keys(legal)].map((slug) => ({ slug }))
}
type Input = { params: Promise<{ slug: string }> }
export async function generateMetadata({ params }: Input) {
  const { slug } = await params,
    a = activities.find((x) => x.slug === slug)
  const title = a ? tr(a.title, false) : slug[0].toUpperCase() + slug.slice(1)
  const description = a
    ? tr(a.desc, false) + ' ' + tr(a.instructions, false)
    : legal[slug]?.slice(0, 150)
  return {
    title,
    description,
    alternates: { canonical: '/' + slug },
    openGraph: { title: title + ' | FunVerse', description, url: '/' + slug, type: 'website' },
  }
}
export default async function Page({ params }: Input) {
  const { slug } = await params,
    a = activities.find((x) => x.slug === slug)
  if (a)
    return (
      <>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'WebApplication',
              name: tr(a.title, false),
              applicationCategory: 'GameApplication',
              operatingSystem: 'Any',
              description: tr(a.instructions, false),
              offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
            }),
          }}
        />
        <ActivityPage key={slug} a={a} />
      </>
    )
  if (!Object.hasOwn(legal, slug)) notFound()
  return (
    <main className="game panel stack">
      <LegalText slug={slug} />
      {slug === 'contact' && <Feedback enabled={storageEnabled()} />}
    </main>
  )
}
