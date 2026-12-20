import { DiscoveryNote } from "@/components/discovery-note";
import type { GetStaticPaths, GetStaticProps } from "next";
import { ReadingArticlePage } from "@/components/reading-article";
import { canonicalUrl } from "@/content/indexing";
import { PostMetadata } from "@/components/post-metadata";
import { loadSiteContent, serializableProps } from "@/content/detail";
import {
  postArticle,
  recentArticles,
  type RecentArticle,
} from "@/content/article";
import type { Article } from "@/content/model";
type Props = {
  canonical: string | null;
  discovery?: boolean;
  article: Article;
  recent: RecentArticle[];
};
export const getStaticPaths: GetStaticPaths = async () => {
  const { articles } = await loadSiteContent();
  return {
    paths: articles
      .filter((item) => item.destination === "article")
      .map(({ slug }) => ({ params: { slug } })),
    fallback: "blocking",
  };
};
export const getStaticProps: GetStaticProps<Props> = async ({ params }) => {
  const { articles, cases, mode } = await loadSiteContent();
  const article = articles.find(
    (item) => item.slug === params?.slug && item.destination === "article",
  );
  if (!article) return { notFound: true, revalidate: 60 };
  const discovery = mode === "discovery";
  return {
    props: serializableProps({
      canonical: canonicalUrl(`/blog/${article.slug}/`),
      discovery: discovery || undefined,
      article: discovery
        ? { ...article, mainImage: undefined, image: undefined }
        : article,
      recent: discovery
        ? []
        : recentArticles(cases, articles, `/blog/${article.slug}/`),
    }),
    revalidate: 60,
  };
};
export default function ArticlePage({
  article,
  recent,
  canonical,
  discovery,
}: Props) {
  return (
    <>
      <PostMetadata
        canonical={canonical}
        title={article.seoTitle ?? article.title}
        description={article.seoDescription ?? article.summary}
      />
      {discovery && <DiscoveryNote />}
      <ReadingArticlePage article={postArticle(article)} recent={recent} />
    </>
  );
}
