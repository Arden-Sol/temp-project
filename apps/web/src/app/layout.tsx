import type { Metadata } from 'next';
import { Fraunces } from 'next/font/google';
import 'pretendard/dist/web/variable/pretendardvariable.css';
import '../styles/theme.css';

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Nori',
  description:
    'English guides to festivals and places across Korea for international travelers.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={fraunces.variable}>
      <body
        style={{
          fontFamily:
            '"Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif',
          ['--font-display' as string]:
            'var(--font-fraunces), "Iowan Old Style", Palatino, serif',
        }}
      >
        {children}
      </body>
    </html>
  );
}
