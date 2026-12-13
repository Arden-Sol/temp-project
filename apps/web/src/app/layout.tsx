import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Nori',
  description:
    'A festival and event guide website for foreign tourists in Korea',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
