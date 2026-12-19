import { migrationDocuments } from "../../content/migration";
import { richText } from "../../content/seed";

// The migration keeps proposed writing in drafts. Give the route checks
// their own article instead of treating a draft as published.
export const publishedRecords = [
  ...migrationDocuments().filter((doc) => !String(doc._id).includes(".")),
  {
    _id: "fixture-article",
    _type: "post",
    kind: "article",
    slug: { current: "fixture-article" },
    title: "Local fixture article",
    summary: "A local article for route checks.",
    tags: ["learn"],
    body: richText([{ text: "This article exists only during route checks." }]),
  },
];
