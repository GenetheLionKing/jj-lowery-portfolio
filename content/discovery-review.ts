import {
  articleSchema,
  caseSchema,
  type PublicContent,
  type PublishingCase,
} from "./model";
import { publicMedia } from "./media";
import { richText, seedCases, seedResume } from "./seed";

// Public review material only. Pages Router serializes the whole record, so
// allowlist source fields instead of shipping the archived sections as props.
function proposal(
  slug: string,
  draft: Pick<
    PublishingCase,
    | "title"
    | "subtitle"
    | "cardSubtitle"
    | "order"
    | "tags"
    | "mainImage"
    | "body"
  >,
) {
  const source = seedCases.find((study) => study.slug === slug);
  if (!source) throw new Error(`Missing review case: ${slug}`);
  return caseSchema.parse({
    slug,
    number: source.number,
    category: source.category,
    company:
      source.company === "Vector" ? source.company : "Marketing operations",
    ...draft,
    cardTitle: draft.title,
    summary: draft.subtitle,
    // The legacy schema requires one section even when Body replaces it.
    sections: [
      {
        id: "overview",
        title: draft.title,
        blocks: [{ type: "text", paragraphs: [draft.subtitle] }],
      },
    ],
  });
}

const budget = proposal("bgm-budget-pacing", {
  tags: ["home", "portfolio"],
  order: 10,
  title: "Are we on pace to spend the budget?",
  subtitle:
    "I built a report that helped our team see how much we’d have left at the end of the month if we kept spending at the same rate.",
  cardSubtitle:
    "A worked example of how I used daily spending to forecast the month’s end.",
  mainImage: {
    src: "/images/work/budget-pace.webp",
    width: 960,
    height: 720,
    alt: "Example with $6,000 left for 10 days. Spending $500 a day falls $100 a day short of the $600 target.",
  },
  body: richText([
    {
      text: "At our busiest, collecting numbers for 12 to 15 accounts took about an hour a day. Once I had them all in the sheet, I still had to figure out which accounts we needed to talk about.",
    },
    {
      text: "I automated parts of the data collection in Google Sheets and checked the numbers against the source platforms. Our team used the report in recurring meetings for roughly one to two years.",
    },
    {
      text: "I’ll use made-up numbers here. Say we have $6,000 left and 10 days to spend it. At $500 a day, we’d spend another $5,000 and finish the month $1,000 under budget.",
    },
    {
      text: "To spend the full amount, we’d need to average $600 a day. Whether to make that change was up to the team.",
    },
  ]),
});

const income = proposal("vector-income-architecture", {
  tags: ["portfolio", "learn"],
  order: 30,
  title: "What if the paycheck comes in short?",
  subtitle:
    "I worked through how a budget could account for a paycheck before it arrives without counting it as cash.",
  cardSubtitle:
    "In this conceptual model, replace the estimate with the deposit so you don’t count a paycheck twice.",
  mainImage: {
    ...publicMedia["vector-income"],
    alt: "Vector’s envelope view separates amounts assigned to bills from money still available.",
  },
  body: richText([
    {
      text: "I might already know which month’s bills I want a paycheck to cover. That still leaves me with a question. How much of that month’s plan can I fund today?",
    },
    {
      text: "This is a conceptual model for Vector, my personal-finance app, which I build with AI assistance.",
    },
    {
      text: "Here’s how I’d check the idea on paper. I have $2,000 and expect another $1,500. I can plan for $3,500, but I still have just $2,000 to put toward those bills.",
    },
    {
      text: "Now say the deposit comes in at $1,300. It replaces the $1,500 estimate. I have $3,300, so there’s $200 of the plan I still can’t fund.",
    },
  ]),
});

const performance = proposal("vector-performance-investigation", {
  tags: ["portfolio", "learn"],
  order: 20,
  title: "When Bank Activity wouldn’t load",
  subtitle: "The test passed with 300 rows. What changed when we tried 1,004?",
  cardSubtitle:
    "Test with enough rows to reproduce the failure before you trust the fix.",
  mainImage: {
    ...publicMedia["vector-validation"],
    alt: "A purple shield with a check mark represents the validation kept in place.",
  },
  body: [
    ...richText([
      {
        text: "When I’m reviewing a change, I want to know if the test would’ve caught the problem in the first place. I use AI to help write code for Vector, my personal-finance app. I define how the app should behave, review the changes and check the tests.",
      },
      {
        text: "The Bank Activity read passed with 300 rows. With 1,004 rows of synthetic data, we could reproduce the failure. The fix kept the validation in place.",
      },
      {
        text: "One database helper that ran those checks went from 11,136.6 ms to 41.3 ms. That timing covers just the helper.",
      },
    ]),
    {
      _type: "block",
      _key: "next-question",
      style: "normal",
      markDefs: [
        { _type: "link", _key: "income", href: `/work/${income.slug}/` },
      ],
      children: [
        {
          _type: "span",
          _key: "intro",
          text: "I had a different question when I was working through how to handle expected income. ",
          marks: [],
        },
        {
          _type: "span",
          _key: "question",
          text: "What should happen if the check comes in short?",
          marks: ["income"],
        },
      ],
    },
  ],
});

const origin = articleSchema.parse({
  slug: "how-a-google-sheet-became-vector",
  tags: ["home"],
  order: 20,
  title: "How a Google Sheet became Vector",
  summary:
    "I wanted a way to plan my spending throughout the month. I started with a spreadsheet.",
  image: "vector-income",
  body: richText([
    { text: "From the published article", style: "h2" },
    {
      text: "Vector started as a Google Sheet. I wanted a clearer way to decide what my money was for.",
      style: "blockquote",
    },
  ]),
  ctaText: "Read the full article on jjlowery.com",
  ctaUrl: "https://www.jjlowery.com/blog/how-a-google-sheet-became-vector/",
});

export const discoveryReview: PublicContent = {
  mode: "discovery",
  about: null,
  resume: seedResume,
  cases: [budget, performance, income],
  articles: [origin],
  resources: [],
};
