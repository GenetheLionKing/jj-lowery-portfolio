import type { GetStaticPaths, GetStaticProps } from "next";
import { ReadingArticlePage } from "@/components/reading-article";
import { canonicalUrl } from "@/content/indexing";
import { PostMetadata } from "@/components/post-metadata";
import { loadSiteContent, serializableProps } from "@/content/detail";
import {
  caseArticle,
  recentArticles,
  type RecentArticle,
} from "@/content/article";
import type { PublishingCase } from "@/content/model";
type Props = {
  canonical: string | null;
  study: PublishingCase;
  recent: RecentArticle[];
};
export const getStaticPaths: GetStaticPaths = async () => {
  const { cases } = await loadSiteContent();
  return {
    paths: cases.map(({ slug }) => ({ params: { slug } })),
    fallback: "blocking",
  };
};
export const getStaticProps: GetStaticProps<Props> = async ({ params }) => {
  const { cases, articles } = await loadSiteContent();
  const study = cases.find((item) => item.slug === params?.slug);
  if (!study) return { notFound: true, revalidate: 60 };
  return {
    props: serializableProps({
      canonical: canonicalUrl(`/work/${study.slug}/`),
      study,
      recent: recentArticles(cases, articles, `/work/${study.slug}/`),
    }),
    revalidate: 60,
  };
};
export default function WorkPage({ study, recent, canonical }: Props) {
  return (
    <>
      <PostMetadata
        canonical={canonical}
        title={study.seoTitle ?? study.title}
        description={study.seoDescription ?? study.summary}
      />
      <ReadingArticlePage article={caseArticle(study)} recent={recent} />
    </>
  );
}
