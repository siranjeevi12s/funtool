import type { Metadata } from 'next'
import '@fontsource-variable/outfit/index.css'
import './globals.css'
import { Shell } from '../components/shell'
import { site } from '../lib/catalog'
import { config } from '../lib/db'
export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: {
    default: 'FunVerse • Free games, quizzes and daily brain puzzles',
    template: '%s | FunVerse',
  },
  description:
    'Play quick games, measure your reaction speed and solve a new brain puzzle every day. Free, with no account required.',
  alternates: { canonical: '/' },
  openGraph: { title: 'FunVerse • Discover. Play. Challenge Yourself.', url: '/', type: 'website' },
  ...(process.env.NEXT_PUBLIC_AD_CLIENT
    ? { other: { 'google-adsense-account': process.env.NEXT_PUBLIC_AD_CLIENT } }
    : {}),
}
export default async function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Shell config={await config()}>{children}</Shell>
      </body>
    </html>
  )
}
