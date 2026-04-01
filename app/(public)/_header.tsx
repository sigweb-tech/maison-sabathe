'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ShoppingCart, Menu, X, ExternalLink } from 'lucide-react'

const navLinks = [
  { label: 'Accueil', href: '/' },
  { label: 'Notre histoire', href: '/notre-histoire' },
  { label: 'Nos Produits', href: '/nos-produits' },
  { label: 'Nos lots du quotidien', href: '/lots-perennes' },
  { label: 'Nos lots de saison', href: '/lots-saisons' },
  { label: 'Traiteur', href: '/traiteur' },
]

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      setScrolled((prev) => {
        if (!prev && y > 80) return true
        if (prev && y < 20) return false
        return prev
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className="sticky top-0 z-50 transition-all duration-300">

      {/* ================================================================== */}
      {/* ROW MOBILE — lg:hidden                                             */}
      {/* ================================================================== */}
      <div className="lg:hidden flex items-center h-20 bg-white border-b border-stone-100">

        {/* Burger — gauche */}
        <div className="w-14 flex justify-center">
          <button
            type="button"
            className="p-1.5 text-charbon/70 hover:text-charbon transition-colors"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {/* Logo — centre */}
        <div className="flex-1 flex justify-center">
          <Link href="/" aria-label="Maison Sabathé — Accueil">
            <Image
              src="/logo.png"
              alt="Maison Sabathé"
              width={512}
              height={300}
              className="h-16 w-auto"
              priority
            />
          </Link>
        </div>

        {/* Panier — droite */}
        <div className="w-14 flex justify-center">
          <Link
            href="/panier"
            className="p-1.5 text-charbon/70 hover:text-charbon transition-colors"
            aria-label="Voir le panier"
          >
            <ShoppingCart size={20} />
          </Link>
        </div>
      </div>

      {/* ================================================================== */}
      {/* ROW DESKTOP — hidden lg:flex                                        */}
      {/* ================================================================== */}
      <div className={`hidden lg:flex items-stretch bg-charbon text-white transition-all duration-300 ${scrolled ? 'lg:h-16' : 'lg:h-32'}`}>

        {/* Zone marque */}
        <Link
          href="/"
          className="shrink-0 flex items-center px-12 bg-white border-r border-black/10 hover:bg-white/90 transition-colors"
          aria-label="Maison Sabathé — Accueil"
        >
          <Image
            src="/logo.png"
            alt="Maison Sabathé"
            width={512}
            height={300}
            className={`w-auto transition-all duration-300 ${scrolled ? 'lg:h-10' : 'lg:h-24'}`}
            priority
          />
        </Link>

        {/* Zone navigation + actions */}
        <div className="flex flex-1 items-center px-8 gap-4 min-w-0">

          <nav className="flex items-center gap-0.5 flex-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="px-2.5 py-1.5 font-inter text-xs text-white/80 hover:text-white hover:bg-white/10 rounded transition-colors whitespace-nowrap"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1 shrink-0">
            <Link
              href="/click-collect"
              className="inline-flex items-center px-3 py-1.5 rounded-btn bg-beige-dore hover:bg-beige-dore-hover text-charbon font-inter text-xs font-medium transition-colors whitespace-nowrap"
            >
              Click &amp; Collect
            </Link>
            <a
              href="https://boucherie-sabathe.fr"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 px-2.5 py-1.5 font-inter text-xs text-white/70 hover:text-white hover:bg-white/10 rounded transition-colors whitespace-nowrap"
            >
              Livraison à domicile
              <ExternalLink size={11} />
            </a>
            <Link
              href="/panier"
              className="flex items-center gap-1.5 px-2.5 py-1.5 font-inter text-sm text-white/80 hover:text-white hover:bg-white/10 rounded transition-colors"
              aria-label="Voir le panier"
            >
              <ShoppingCart size={18} />
              <span className="font-inter text-xs">Panier</span>
            </Link>
          </div>
        </div>
      </div>

      {/* ================================================================== */}
      {/* NAV MOBILE (drawer)                                                 */}
      {/* ================================================================== */}
      {menuOpen && (
        <nav className="lg:hidden border-t border-stone-100 bg-charbon">
          <div className="page-container py-3 flex flex-col gap-0.5">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="py-2.5 font-inter text-sm text-white/80 hover:text-white transition-colors"
              >
                {link.label}
              </Link>
            ))}
            <div className="border-t border-white/10 mt-2 pt-2 flex flex-col gap-0.5">
              <Link
                href="/click-collect"
                onClick={() => setMenuOpen(false)}
                className="py-2.5 font-inter text-sm text-beige-accent hover:text-white transition-colors"
              >
                Click &amp; Collect
              </Link>
              <a
                href="https://boucherie-sabathe.fr"
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 font-inter text-sm text-white/70 hover:text-white transition-colors flex items-center gap-1.5"
                onClick={() => setMenuOpen(false)}
              >
                Livraison à domicile <ExternalLink size={12} />
              </a>
            </div>
          </div>
        </nav>
      )}
    </header>
  )
}
