'use client'

import Image from 'next/image'
import { Instagram, MapPin, ShieldCheck, Sparkles } from 'lucide-react'
import { CenterMorphModal } from '@/components/ui/center-morph-modal'
import { SOCIAL_LINKS } from '@/lib/site'

/** Instagram-style verified badge: blue scalloped seal with a white check */
export function VerifiedBadge({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-label="Verificado" role="img" className={className}>
      <path
        fill="#0095F6"
        d="M19.998 3.094 14.638 0l-2.972 5.15H5.432v6.354L0 14.64 3.094 20 0 25.359l5.432 3.137v5.905h5.975L14.638 40l5.36-3.094L25.358 40l3.232-5.6h6.162v-6.01L40 25.359 36.905 20 40 14.641l-5.248-3.03v-6.46h-6.419L25.358 0l-5.36 3.094Z"
      />
      <path fill="#fff" d="m27.4 14.2-9.7 9.7-5.1-5.1-2.1 2.1 7.2 7.2 11.8-11.8-2.1-2.1Z" />
    </svg>
  )
}

const FACTS = [
  { icon: ShieldCheck, text: 'Marca mexicana con pagos protegidos' },
  { icon: MapPin, text: 'Hecho y enviado desde Guadalajara' },
  { icon: Sparkles, text: 'Drop 001 de camisas · próximamente' },
]

/** Explains who MAAL LINE is and why it signs El Mercadito; opened from the MAAL button in the navbar */
export function MaalAboutModal({
  open,
  onClose,
  returnFocusRef,
}: {
  open: boolean
  onClose: () => void
  returnFocusRef?: React.RefObject<HTMLElement | null>
}) {
  return (
    <CenterMorphModal
      open={open}
      onClose={onClose}
      labelledBy="maal-about-title"
      returnFocusRef={returnFocusRef}
      className="max-w-[24rem] border-white/10 bg-black text-white dark:bg-black [&>button:first-child]:text-white/60 [&>button:first-child:hover]:bg-white/10 [&>button:first-child:hover]:text-white"
    >
      {/* Soft glow behind the logo */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-48"
        style={{ background: 'radial-gradient(60% 100% at 50% 0%, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0) 70%)' }}
      />

      <div className="relative flex flex-col items-center px-7 pb-7 pt-10 text-center">
        <div className="grid h-24 w-24 place-items-center rounded-full bg-black ring-1 ring-white/15 shadow-[0_0_40px_-8px_rgba(255,255,255,0.25)]">
          <Image src="/images/email/logo-maal.png" alt="MAAL" width={68} height={43} className="h-auto w-[68px]" />
        </div>

        <h2 id="maal-about-title" className="mt-4 flex items-center gap-1.5 font-display text-lg font-bold tracking-wide">
          MAAL LINE
          <VerifiedBadge className="h-[18px] w-[18px]" />
        </h2>
        <p className="text-xs text-white/45">@maallinemx</p>

        <p className="mt-4 text-[13px] leading-relaxed text-white/75">
          Somos el <span className="font-semibold text-white">hermano mayor</span> de El Mercadito. MAAL LINE es la marca tapatía
          que está detrás de <span className="font-semibold text-white">El Mercadito by MAAL</span>: aquí encuentras piezas
          seleccionadas a mejor precio, con el mismo cuidado y respaldo de MAAL.
        </p>
        <p className="mt-2 text-[13px] leading-relaxed text-white/55">
          Mientras preparamos nuestro primer drop, El Mercadito es nuestra tienda oficial.
        </p>

        <ul className="mt-5 w-full space-y-2 text-left">
          {FACTS.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-2.5 rounded-2xl border border-white/[0.07] bg-white/[0.03] px-3.5 py-2.5 text-xs text-white/70">
              <Icon className="h-4 w-4 flex-shrink-0 text-white/50" />
              {text}
            </li>
          ))}
        </ul>

        <a
          href={SOCIAL_LINKS.instagram}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-white text-xs font-bold uppercase tracking-[0.14em] text-black transition-colors hover:bg-white/85"
        >
          <Instagram className="h-4 w-4" />
          Síguenos en Instagram
        </a>
      </div>
    </CenterMorphModal>
  )
}
