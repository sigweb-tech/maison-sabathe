import Link from 'next/link'
import { Facebook, Instagram } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'

const navLinks = [
  { label: 'Accueil', href: '/' },
  { label: 'Notre histoire', href: '/notre-histoire' },
  { label: 'Nos Produits', href: '/nos-produits' },
  { label: 'Nos lots du quotidien', href: '/lots-perennes' },
  { label: 'Nos lots de saison', href: '/lots-saisons' },
]

const legalLinks = [
  { label: 'Mentions légales', href: '/mentions-legales' },
  { label: 'Politique de confidentialité', href: '/politique-de-confidentialite' },
  { label: 'CGV', href: '/conditions-generales-de-vente' },
  { label: 'Partenaires', href: '/partenaires' },
  { label: 'FAQ', href: '/faq' },
]

const CONTACT_KEYS = ['contact_adresse', 'contact_telephone', 'contact_email', 'contact_horaires'] as const

async function getContact() {
  const supabase = createClient()
  const { data } = await supabase
    .from('parametres')
    .select('cle, valeur')
    .in('cle', [...CONTACT_KEYS])
  return Object.fromEntries((data ?? []).map((p) => [p.cle, p.valeur])) as Record<
    (typeof CONTACT_KEYS)[number],
    string
  >
}

export async function Footer() {
  const contact = await getContact()

  const adresse   = contact.contact_adresse   || 'Ségoufielle (32600)'
  const telephone = contact.contact_telephone || '05 00 00 00 00'
  const email     = contact.contact_email     || 'contact@maisonsabathe.fr'
  const horaires  = contact.contact_horaires  || 'Mar–Ven : 8h–12h30 / 15h–19h\nSamedi : 8h–13h\nFermé dim. & lun.'

  const telHref = `tel:+33${telephone.replace(/^0/, '').replace(/\s/g, '')}`

  return (
    <footer className="bg-charbon text-white/80 mt-auto">
      <div className="page-container py-10 lg:py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">

          {/* Identité + réseaux sociaux */}
          <div className="space-y-4">
            <p className="font-playfair text-lg font-bold text-white">Maison Sabathé</p>
            <p className="font-inter text-sm leading-relaxed">
              Boucherie artisanale Père &amp; Fils à Ségoufielle (32600).
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook Maison Sabathé"
                className="text-white/50 hover:text-white transition-colors"
              >
                <Facebook size={18} />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram Maison Sabathé"
                className="text-white/50 hover:text-white transition-colors"
              >
                <Instagram size={18} />
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div className="space-y-3">
            <p className="font-inter text-sm font-medium text-white">Navigation</p>
            <ul className="space-y-1.5">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="font-inter text-sm hover:text-white transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Légal + Partenaires + FAQ */}
          <div className="space-y-3">
            <p className="font-inter text-sm font-medium text-white">Informations</p>
            <ul className="space-y-1.5">
              {legalLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="font-inter text-sm hover:text-white transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Nous trouver — administrable */}
          <div className="space-y-3">
            <p className="font-inter text-sm font-medium text-white">Nous trouver</p>
            <div className="font-inter text-sm space-y-3">
              <address className="not-italic space-y-1">
                <p>{adresse}</p>
                <p>
                  <a href={telHref} className="hover:text-white transition-colors">
                    {telephone}
                  </a>
                </p>
                <p>
                  <a href={`mailto:${email}`} className="hover:text-white transition-colors">
                    {email}
                  </a>
                </p>
              </address>
              <div className="text-xs text-white/60">
                <p className="font-medium text-white/80 mb-1">Horaires</p>
                <p className="whitespace-pre-line leading-relaxed">{horaires}</p>
              </div>
            </div>
          </div>

        </div>

        <div className="mt-8 pt-6 border-t border-white/10 text-center">
          <p className="font-inter text-xs text-white/40">
            © {new Date().getFullYear()} Maison Sabathé — Tous droits réservés
          </p>
        </div>
      </div>
    </footer>
  )
}
