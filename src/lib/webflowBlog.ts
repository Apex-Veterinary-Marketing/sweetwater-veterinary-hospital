// Blog cards and templates in the live Webflow site's markup (src/webflow/blog-*.html).
import type { CollectionEntry } from "astro:content";
import { getImage } from "astro:assets";
import { postHref } from "./data/blog";
import indexTemplate from "../webflow/blog-index.html?raw";
import postTemplate from "../webflow/blog-post.html?raw";

export { indexTemplate, postTemplate };

/** Webflow's "MMMM D, YYYY" date, in UTC (posts are dated T00:00Z). */
export const wfDate = (d: Date) => d.toLocaleDateString("en-US", { timeZone: "UTC", year: "numeric", month: "long", day: "numeric" });

/** www.sandbridge.vet: the post header shows the Date field in an unclassed .author-wrapper > div (empty bind when the post has none). */
export const wfPostDate = (post: CollectionEntry<"blog">) => (post.data.webflowNoDate ? `<div class="w-dyn-bind-empty"></div>` : `<div>${wfDate(post.data.pubDate)}</div>`);

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function thumbUrl(post: CollectionEntry<"blog">, width = 1080) {
  const t = post.data.postThumbnail;
  if (!t) return "";
  return (await getImage({ src: t, width: Math.min(width, t.width) })).src;
}

/** One card of sweetwatervet.com's /blog list (Blog Posts collection, "blog-flex" grid): the thumbnail's alt is the
 *  post date (as live), title, summary and a "Learn More" button. href/dateField kept for the shared signature. */
export async function card(post: CollectionEntry<"blog">, href: string = postHref(post), _dateField: "date" | "month" = "date") {
  const img = await thumbUrl(post, Number.MAX_SAFE_INTEGER);
  const summary = post.data.postSummary ?? "";
  const date = post.data.webflowNoDate ? "" : wfDate(post.data.pubDate);
  return (
    `<div id="w-node-_9a8ccad7-5386-0a20-54f8-cd44157daecb-83afbda1" role="listitem" class="blog-item w-dyn-item">` +
    (img ? `<img src="${img}" loading="lazy" alt="${date}" class="blog-thumbnail">` : `<img src="" loading="lazy" alt="${date}" class="blog-thumbnail w-dyn-bind-empty">`) +
    `<h2 class="blog-title">${esc(post.data.name)}</h2>` +
    (summary ? `<div class="blog-summary">${esc(summary)}</div>` : `<div class="blog-summary w-dyn-bind-empty"></div>`) +
    `<a href="${href}" class="button-color w-button">Learn More</a></div>`
  );
}

/** The live /blog list (sweetwatervet.com): the 100 newest dated posts (collection-list limit, sorted by Date desc), no pagination. */
export const BLOG_LIMIT = 100;
export const BLOG_PER_PAGE = 100;
export const blogPageHref = (n: number) => (n <= 1 ? "/blog" : `/blog/page/${n}`);

/** Webflow's pagination block (Previous / Next buttons) for page n of total. */
export function pager(n: number, total: number) {
  const prev = n > 1
    ? `<a href="${blogPageHref(n - 1)}" aria-label="Previous Page" class="w-pagination-previous button button-color"><svg class="w-pagination-previous-icon" height="12px" width="12px" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12" transform="translate(0, 1)"><path fill="none" stroke="currentColor" fill-rule="evenodd" d="M8 10L4 6l4-4"></path></svg><div class="w-inline-block">Previous</div></a>`
    : "";
  const next = n < total
    ? `<a href="${blogPageHref(n + 1)}" aria-label="Next Page" class="w-pagination-next button button-color"><div class="w-inline-block">Next</div><svg class="w-pagination-next-icon" height="12px" width="12px" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12" transform="translate(0, 1)"><path fill="none" stroke="currentColor" fill-rule="evenodd" d="M4 2l4 4-4 4"></path></svg></a>`
    : "";
  // Webflow also prerenders the next page from inside the wrapper
  const prerender = n < total ? `<link rel="prerender" href="${blogPageHref(n + 1)}">` : "";
  return `<div role="navigation" aria-label="List" class="w-pagination-wrapper mt-4">${prev}${next}${prerender}</div>`;
}
