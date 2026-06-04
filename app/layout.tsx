import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '図解カルーセルAI',
  description: 'AIが自動生成するSNS用図解カルーセル投稿',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  )
}
