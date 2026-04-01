import type { Metadata } from 'next'
import { playfair, inter } from '@/lib/fonts'
import './globals.css'

export const metadata: Metadata = {
  title: {
    default: 'Maison Sabathé — Boucherie artisanale à Ségoufielle',
    template: '%s — Maison Sabathé',
  },
  description:
    'Boucherie artisanale à Ségoufielle (32600). Produits de qualité, lots et click & collect.',
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr" className={`${playfair.variable} ${inter.variable}`}>
      <body>{children}</body>
    </html>
  )
}
