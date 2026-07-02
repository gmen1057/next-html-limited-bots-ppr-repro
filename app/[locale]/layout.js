import { Suspense } from 'react';

export function generateStaticParams() {
  return [{ locale: 'en' }, { locale: 'ru' }];
}

export default async function LocaleLayout({ children }) {
  return (
    <div className="app-shell">
      <header>Site header</header>
      <main>
        <Suspense>{children}</Suspense>
      </main>
      <footer>
        <Suspense>Site footer</Suspense>
      </footer>
    </div>
  );
}
