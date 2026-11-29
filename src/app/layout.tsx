import type { Metadata, Viewport } from 'next'
import { GeistSans } from 'geist/font/sans'
import './globals.css'

export const metadata: Metadata = {
  title: '出片啦',
  description: '香港短片剪輯台。寫大綱就砌，有片就剪走多餘同落字幕。而家可以喺瀏覽器試。',
  applicationName: '出片啦',
  metadataBase: new URL('https://talktgtla.com'),
  openGraph: {
    title: '出片啦',
    description: '香港短片剪輯台。寫大綱就砌，有片就剪走多餘。',
    url: 'https://talktgtla.com',
    siteName: '出片啦',
    locale: 'zh_HK',
    type: 'website',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: '出片啦' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: '出片啦',
    description: '香港短片剪輯台。寫大綱就砌，有片就剪走多餘。',
    images: ['/og.png'],
  },
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: '出片啦',
  },
  icons: {
    icon: [
      { url: '/icons/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180' }],
  },
  formatDetection: {
    telephone: false,
  },
}

export const viewport: Viewport = {
  themeColor: '#060914',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-HK" className={GeistSans.variable}>
      <body className={`${GeistSans.className} antialiased`}>{children}</body>
    </html>
  )
}
