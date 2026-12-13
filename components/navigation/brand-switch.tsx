'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { MaalAboutModal } from '@/components/navigation/maal-about-modal'
import { useSwitchBrand } from '@/components/providers/brand-provider'
import { MERCADITO_PATH } from '@/lib/brand'
import { cn } from '@/lib/utils/cn'

// A plain click gets the circle reveal; opening in a new tab or window keeps working as a normal link
const isPlainClick = (event: React.MouseEvent) => event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey

/**
 * From MAAL LINE: the "SHOP" pill that takes you to El Mercadito.
 * From El Mercadito: the MAAL logo, which opens a modal about the brand behind the store
 * (MAAL LINE itself is closed until its first drop, so there is nowhere to go back to).
 */
export function BrandSwitch({ to, className, onNavigate }: { to: 'mercadito' | 'maal'; className?: string; onNavigate?: () => void }) {
  if (to === 'maal') return <MaalLogoButton className={className} />
  return <MercaditoLink className={className} onNavigate={onNavigate} />
}

function MaalLogoButton({ className }: { className?: string }) {
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Conoce a MAAL LINE, la marca detrás de El Mercadito"
        aria-haspopup="dialog"
        className={cn(
          'group inline-flex h-9 flex-shrink-0 items-center gap-2 rounded-full transition-transform active:scale-95',
          className
        )}
      >
        <span className="inline-flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border-[3px] border-black bg-white transition-transform dark:border-white group-hover:scale-105">
          <Image src="/images/logo-maal-negro.png" alt="" width={24} height={14} className="object-contain" />
        </span>
        <span className="whitespace-nowrap text-xs font-bold tracking-wide text-black underline decoration-black/25 decoration-dotted underline-offset-4 group-hover:decoration-black dark:text-white dark:decoration-white/30 dark:group-hover:decoration-white">
          ¿By MAAL?
        </span>
      </button>
      <MaalAboutModal open={open} onClose={() => setOpen(false)} returnFocusRef={buttonRef} />
    </>
  )
}

function MercaditoLink({ className, onNavigate }: { className?: string; onNavigate?: () => void }) {
  const switchBrand = useSwitchBrand()

  return (
    <Link
      href={MERCADITO_PATH}
      aria-label="Ir a El Mercadito by MAAL"
      onClick={(event) => {
        if (!isPlainClick(event)) return
        event.preventDefault()
        switchBrand(MERCADITO_PATH, event.currentTarget)
        onNavigate?.()
      }}
      className={cn(
        'group inline-flex h-9 flex-shrink-0 items-center gap-2 rounded-full border border-[#E5E7EB] bg-[#F3F4F6] py-1 pl-1 pr-3.5 transition-colors hover:border-[#F88EBC] dark:border-white/[0.08] dark:bg-white/[0.05] dark:hover:border-[#F88EBC]/60',
        className
      )}
    >
      <span className="grid h-7 w-7 flex-shrink-0 place-items-center overflow-hidden rounded-full bg-white">
        <Image src="/images/mercadito/face.png" alt="" width={18} height={18} className="object-contain" />
      </span>
      <span className="font-cute text-[13px] font-bold tracking-[0.12em] text-[#D6357D] dark:text-[#F88EBC]">SHOP</span>
    </Link>
  )
}
