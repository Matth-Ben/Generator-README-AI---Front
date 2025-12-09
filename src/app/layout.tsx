import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Generator README AI - Project Documentation Assistant',
  description: 'Generate comprehensive project documentation using AI',
  viewport: 'width=device-width, initial-scale=1',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
