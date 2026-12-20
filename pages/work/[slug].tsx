import { DiscoveryNote } from "@/components/discovery-note";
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
  discovery?: boolean;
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
  const { cases, articles, mode } = await loadSiteContent();
  const study = cases.find((item) => item.slug === params?.slug);
  if (!study) return { notFound: true, revalidate: 60 };
  const discovery = mode === "discovery";
  return {
    props: serializableProps({
      canonical: canonicalUrl(`/work/${study.slug}/`),
      discovery: discovery || undefined,
      study: discovery
        ? { ...study, mainImage: undefined, thumbnail: undefined }
        : study,
      recent: discovery
        ? []
        : recentArticles(cases, articles, `/work/${study.slug}/`),
    }),
    revalidate: 60,
  };
};
export default function WorkPage({
  study,
  recent,
  canonical,
  discovery,
}: Props) {
  return (
    <>
      <PostMetadata
        canonical={canonical}
        title={study.seoTitle ?? study.title}
        description={study.seoDescription ?? study.summary}
      />
      {discovery && <DiscoveryNote />}
      <ReadingArticlePage article={caseArticle(study)} recent={recent} />
    </>
  );
}
