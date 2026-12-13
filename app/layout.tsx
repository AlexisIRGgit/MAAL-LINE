import type { Metadata } from 'next'
import { Space_Grotesk, Inter, Fredoka } from 'next/font/google'
import { SessionProvider } from '@/components/providers/session-provider'
import { ToastProvider } from '@/components/providers/toast-provider'
import { ThemeProvider } from '@/components/providers/theme-provider'
import { BrandProvider } from '@/components/providers/brand-provider'
import { CartDrawer } from '@/components/cart/cart-drawer'
import { QuickViewModal } from '@/components/product/quick-view-modal'
import { AuthModal } from '@/components/auth/auth-modal'
import { CheckoutModal } from '@/components/checkout/checkout-modal'
import { getPublicStoreSettings } from '@/lib/public-store-settings'
import { BRAND_INIT_SCRIPT } from '@/lib/brand'
import './globals.css'

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-display',
})

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-body',
})

// Closest match to El Mercadito's rounded logo lettering; only used for logo-like words
const fredoka = Fredoka({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  display: 'swap',
  variable: '--font-cute',
})

const baseMetadata: Metadata = {
  title: 'MAAL LINE | Performance Gear',
  description:
    'Equipo deportivo de alto rendimiento: lifting straps y chalecos de running e hidratación. Stock propio en Guadalajara, entrega el mismo día en GDL y de 2 a 5 días en todo México.',
  keywords: ['lifting straps', 'correas de levantamiento', 'chaleco de running', 'chaleco de hidratación', 'performance gear', 'equipo deportivo', 'guadalajara', 'mexico', 'maal line'],
  // Business profile ownership check
  other: { 'business-profile-verification': 'jKhBW02-VuqI80rK6nwsIJjmb8Cv_NedGljZ4K9_wZY' },
}

// The logo uploaded in Admin > Configuración > General doubles as the favicon
export async function generateMetadata(): Promise<Metadata> {
  try {
    const { logo } = await getPublicStoreSettings()
    if (!logo) return baseMetadata
    const href = `/api/store/logo?v=${logo.version}`
    return { ...baseMetadata, icons: { icon: href, apple: href } }
  } catch {
    return baseMetadata
  }
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es-MX" className={`${spaceGrotesk.variable} ${inter.variable} ${fredoka.variable}`} suppressHydrationWarning>
      <body className="bg-[#F9FAFB] text-[#111827] antialiased">
        <BrandProvider>
          <ThemeProvider>
            {/* Marks El Mercadito before the first paint so a reload never flashes MAAL's colors */}
            <script dangerouslySetInnerHTML={{ __html: BRAND_INIT_SCRIPT }} />
            <SessionProvider>
              {children}
              <CartDrawer />
              <QuickViewModal />
              <AuthModal />
              <CheckoutModal />
              <ToastProvider />
            </SessionProvider>
          </ThemeProvider>
        </BrandProvider>
      </body>
    </html>
  )
}
