export async function generateMetadata({ params }) {
  const { slug, locale } = await params;
  return {
    title: `Item ${slug}`,
    description: `Description for item ${slug}`,
    alternates: { canonical: `https://example.com/${locale}/items/${slug}` },
  };
}

export default async function Page({ params }) {
  const { slug } = await params;
  return (
    <article>
      <h1>Item {slug}</h1>
      <p>Fully static article content.</p>
    </article>
  );
}
