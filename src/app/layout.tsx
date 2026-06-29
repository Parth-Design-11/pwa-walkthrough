import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import { BrandThemeScript } from '@/components/BrandThemeScript'
import { Providers } from './providers'
import '@/index.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Consent Wallet',
  description: 'Stop spam. Stay in control.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Consent Wallet',
  },
}

export const viewport: Viewport = {
  themeColor: '#ED1C24',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-brand="airtel" suppressHydrationWarning>
      <head>
        <BrandThemeScript />
      </head>
      <body className={`${inter.variable} font-body antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
