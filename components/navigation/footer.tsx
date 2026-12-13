'use client'

import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Instagram } from 'lucide-react'
import { Logo } from '@/components/common/logo'
import { useBrand } from '@/components/providers/brand-provider'
import { CONTACT_EMAIL, SOCIAL_LINKS } from '@/lib/site'
import { brandHome, MERCADITO_PATH, MERCADITO_TYPES } from '@/lib/brand'

// Minimal footer (after uiarc's site-footer "Minimal"): one card, links on top, status and socials below
const FOOTER_LINKS = [
  { href: '/coleccion', label: 'Equipo' },
  { href: '/drop', label: 'Drop 001' },
  { href: '/about', label: 'Nosotros' },
  { href: '/envios', label: 'Envíos' },
  { href: '/faq', label: 'FAQ' },
  { href: '/terminos', label: 'Términos' },
  { href: '/privacidad', label: 'Privacidad' },
]

const MERCADITO_FOOTER_LINKS = [
  ...MERCADITO_TYPES.map(({ tag, label }) => ({ href: `${MERCADITO_PATH}?tipo=${tag}`, label })),
  { href: '/envios', label: 'Envíos' },
  { href: '/faq', label: 'FAQ' },
  { href: '/terminos', label: 'Términos' },
  { href: '/privacidad', label: 'Privacidad' },
]

const MERCADITO_INSTAGRAM_HANDLE = '@elmercaditobymaal'

/** El Mercadito's Instagram invite: fades up when the visitor scrolls to the end of the page */
function MercaditoInstagramCard() {
  const reduceMotion = useReducedMotion()
  return (
    <motion.a
      href={SOCIAL_LINKS.mercaditoInstagram}
      target="_blank"
      rel="noopener noreferrer"
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.6 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="group container mx-auto mb-4 flex items-center gap-4 rounded-[1.75rem] border border-[#F9E3ED] bg-gradient-to-r from-[#FFF1F7] via-white to-[#FFF1F7] px-5 py-4 transition-colors hover:border-[#F88EBC] dark:border-[#2B2329] dark:from-[#F88EBC]/10 dark:via-[#15171C] dark:to-[#F88EBC]/10 dark:hover:border-[#F88EBC]/60 md:px-8"
    >
      <span className="grid h-11 w-11 flex-shrink-0 place-items-center rounded-2xl bg-[radial-gradient(circle_at_30%_110%,#FDD56B_0%,#F77737_30%,#E1306C_55%,#833AB4_90%)] text-white shadow-[0_8px_20px_-8px_rgba(225,48,108,0.6)] transition-transform group-hover:-rotate-6 group-hover:scale-105">
        <Instagram className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-[#2D1F28] dark:text-[#F7EEF3]">Síguenos en Instagram</span>
        <span className="block truncate text-xs text-[#7A6672] dark:text-[#B7A3AF]"><span className="hidden sm:inline">Ahí salen primero las prendas nuevas · </span>{MERCADITO_INSTAGRAM_HANDLE}</span>
      </span>
      <span className="flex-shrink-0 rounded-full bg-[#D6357D] px-4 py-2 text-xs font-bold text-white transition-colors group-hover:bg-[#BD2A6B] dark:group-hover:bg-[#E0468B]">
        Seguir
      </span>
    </motion.a>
  )
}

export function Footer() {
  const brand = useBrand()
  const mercadito = brand === 'mercadito'
  return (
    <footer className="bg-[#F9FAFB] px-4 pb-6 pt-10">
      {mercadito && <MercaditoInstagramCard />}
      <div className="container mx-auto rounded-[1.75rem] border border-[#E5E7EB] bg-white px-6 py-6 md:px-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <Link href={brandHome(brand)} aria-label={mercadito ? 'El Mercadito, inicio' : 'MAAL LINE, inicio'} className="inline-flex w-fit">
            <Logo size="xs" />
          </Link>
          <nav aria-label="Pie de página" className="flex flex-wrap gap-x-5 gap-y-2">
            {(mercadito ? MERCADITO_FOOTER_LINKS : FOOTER_LINKS).map(({ href, label }) => (
              <Link key={href} href={href} className="text-sm text-[#6B7280] transition-colors hover:text-[#111827]">
                {label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-5 flex flex-col gap-4 border-t border-[#E5E7EB] pt-5 md:flex-row md:items-center md:justify-between">
          <p className="text-sm text-[#9CA3AF]">
            © {new Date().getFullYear()} {mercadito ? 'El Mercadito by MAAL. Ropa desde Guadalajara.' : 'MAAL LINE. Performance gear desde Guadalajara.'}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <span className="inline-flex items-center gap-2 text-[#374151]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              Envíos activos
            </span>
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#6B7280] transition-colors hover:text-[#111827]">
              {CONTACT_EMAIL}
            </a>
            {[
              { href: mercadito ? SOCIAL_LINKS.mercaditoInstagram : SOCIAL_LINKS.instagram, label: 'Instagram', icon: true },
              // TikTok is MAAL LINE's account; El Mercadito doesn't have one
              ...(mercadito ? [] : [{ href: SOCIAL_LINKS.tiktok, label: 'TikTok', icon: false }]),
            ].map(({ href, label, icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1 text-[#6B7280] transition-colors hover:text-[#111827]"
              >
                {icon && <Instagram className="h-4 w-4" />}
                {label}
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
