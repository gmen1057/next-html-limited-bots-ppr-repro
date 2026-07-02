import { Suspense } from 'react';

export const metadata = {
  title: 'PPR bot metadata repro',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Suspense>{children}</Suspense>
      </body>
    </html>
  );
}
