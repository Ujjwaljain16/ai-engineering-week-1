// Code-level checks on web evidence: did a search really succeed, and are the links in the answer real?

const MARKDOWN_LINK = /\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)/g;
const BARE_URL = /https?:\/\/[^\s<>"'`)\]]+/g;
const TRAILING_PUNCTUATION = /[.,;:!?]+$/;

/** Compares URLs the way a person would: ignores scheme, "www.", trailing slash and #fragment. */
export function canonicalUrl(raw) {
  try {
    const url = new URL(String(raw).replace(TRAILING_PUNCTUATION, ""));
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    return `${host}${url.pathname.replace(/\/+$/, "")}${url.search}`;
  } catch {
    return null;
  }
}

/**
 * Reads the search tool's outputs from an agent run. Tavily reports failures (bad key, quota) as
 * `{ "error": ... }` instead of throwing, so a search only counts as successful if it returned results.
 */
export function searchEvidence(tools, toolName = "tavily_search") {
  const searches = tools.filter((t) => t.name === toolName);
  const seen = new Set();
  const sources = [];
  let succeeded = 0;

  for (const search of searches) {
    let data;
    try {
      data = JSON.parse(search.content);
    } catch {
      continue;
    }
    if (search.status === "error" || data?.error || !Array.isArray(data?.results) || data.results.length === 0) continue;
    succeeded += 1;
    for (const r of data.results) {
      const key = canonicalUrl(r?.url);
      if (key && !seen.has(key)) {
        seen.add(key);
        sources.push({ url: r.url, title: String(r.title ?? r.url).trim() });
      }
    }
  }
  return { attempted: searches.length, succeeded, sources };
}

/**
 * Removes every link in the answer that did not come from this run's search results, so a model
 * cannot hand the user a made-up URL. Returns the cleaned text and what was removed.
 */
export function keepOnlyRetrievedLinks(text, sources) {
  const allowed = new Set(sources.map((s) => canonicalUrl(s.url)));
  const removed = [];
  let kept = 0;

  const judge = (url) => {
    if (allowed.has(canonicalUrl(url))) {
      kept += 1;
      return true;
    }
    removed.push(url);
    return false;
  };

  const withoutBadMarkdown = text.replace(MARKDOWN_LINK, (match, label, url) => (judge(url) ? match : `${label} (link removed: not from the search results)`));
  // Second pass for bare URLs; kept markdown links are skipped so they are not counted twice.
  const cleaned = withoutBadMarkdown.replace(BARE_URL, (match, offset, whole) => {
    if (whole[offset - 1] === "(" && whole[offset - 2] === "]") return match;
    const trailing = match.match(TRAILING_PUNCTUATION)?.[0] ?? "";
    const url = match.slice(0, match.length - trailing.length);
    return judge(url) ? match : `(link removed: not from the search results)${trailing}`;
  });

  return { text: cleaned, removed, keptCount: kept };
}
