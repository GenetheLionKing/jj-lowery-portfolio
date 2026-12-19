import Head from "next/head";
export function PostMetadata({
  title,
  description,
  canonical,
}: {
  title: string;
  description?: string;
  canonical: string | null;
}) {
  return (
    <Head>
      <title>{title} | JJ Lowery</title>
      {description && <meta name="description" content={description} />}
      {canonical ? (
        <link rel="canonical" href={canonical} key="canonical" />
      ) : (
        <meta name="robots" content="noindex, nofollow" key="robots" />
      )}
      <meta property="og:title" content={`${title} | JJ Lowery`} />
      {description && <meta property="og:description" content={description} />}
      <meta property="og:type" content="article" />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={title} />
      {description && <meta name="twitter:description" content={description} />}
    </Head>
  );
}
