import type { Metadata } from 'next';
import { getAssetUrl } from '@/utils/assetPath';
import './globals.css';

export const metadata: Metadata = {
  title: 'GreyOrange SOP Studio — AMR & Industrial Robotics Standard Operating Procedures',
  description:
    'Enterprise Standard Operating Procedure (SOP) Authoring, Field Execution Checklist & ISO 3691-4 / ANSI R15.08 Document Generator for GreyOrange AMRs and Industrial Robots.',
  icons: {
    icon: getAssetUrl('/brand/greyorange-icon.png'),
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#EEF1F6] text-[#14181F] selection:bg-[#FF8400]/20 selection:text-[#14181F]">
        {children}
      </body>
    </html>
  );
}
