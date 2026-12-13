const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

type Track = {
  id: string; title: string; creator: string; url: string; license: string;
  license_url: string; foreign_landing_url: string; provider: string;
  region: string; language: string; attribution: string; rights_note: string;
};

const allowed = new Set(["cc0", "by", "by-sa", "public-domain"]);
const licenseUrlFor = (code: string) => ({
  cc0: "https://creativecommons.org/publicdomain/zero/1.0/",
  by: "https://creativecommons.org/licenses/by/4.0/",
  "by-sa": "https://creativecommons.org/licenses/by-sa/4.0/",
  "public-domain": "https://creativecommons.org/publicdomain/mark/1.0/",
}[code] ?? "");

function normalizeLicense(value: unknown): string {
  const s = String(value ?? "").toLowerCase();
  if (s.includes("zero/1") || s === "cc0" || s.includes("public domain")) return "cc0";
  if (s.includes("by-sa") || s === "by-sa") return "by-sa";
  if (s.includes("/licenses/by/") || s === "by") return "by";
  if (s.includes("publicdomain/mark")) return "public-domain";
  return "";
}
function safeTrack(t: Track): boolean {
  return Boolean(t.url.startsWith("https://") && t.foreign_landing_url.startsWith("https://") && allowed.has(t.license));
}
function regionFor(q: string) {
  const s = q.toLowerCase();
  if (/kumaon|kumaoni|bedu pako|jhora|chanchari/.test(s)) return "Kumaoni";
  if (/garhwal|garhwali|jagar|thadiya|chhopati/.test(s)) return "Garhwali";
  if (/pahadi|uttarakhand|uttaranchal|jaunsari|jaunsar/.test(s)) return "Pahadi";
  if (/hindi|bollywood/.test(s)) return "Hindi";
  if (/punjabi/.test(s)) return "Punjabi";
  if (/haryanvi|haryana/.test(s)) return "Haryanvi";
  return "Indian / regional";
}
function languageFor(q: string) {
  const s = q.toLowerCase();
  if (/kumaon|kumaoni|bedu pako|jhora|chanchari/.test(s)) return "Kumaoni";
  if (/garhwal|garhwali|jagar|thadiya|chhopati/.test(s)) return "Garhwali";
  if (/hindi|bollywood/.test(s)) return "Hindi";
  if (/punjabi/.test(s)) return "Punjabi";
  if (/haryanvi|haryana/.test(s)) return "Haryanvi";
  return "Regional / instrumental";
}
async function fetchJson(url: string, timeout = 8500): Promise<any> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, { signal: controller.signal, headers: { "User-Agent": "ShaadiStoriesMusicHub/1.0 (music discovery)" } });
    if (!response.ok) throw new Error("Provider returned " + response.status);
    return await response.json();
  } finally { clearTimeout(timer); }
}
async function searchOpenverse(q: string, region: string): Promise<Track[]> {
  const p = new URLSearchParams({ q, category: "music", license: "cc0,by,by-sa", license_type: "commercial", page_size: "12", filter_dead: "true" });
  const data = await fetchJson("https://api.openverse.org/v1/audio/?" + p);
  return (data.results ?? []).map((x: any) => {
    const license = normalizeLicense(x.license);
    return { id: "openverse:" + x.id, title: x.title || "Untitled audio", creator: x.creator || "Unknown creator", url: x.url || "", license, license_url: x.license_url || licenseUrlFor(license), foreign_landing_url: x.foreign_landing_url || "", provider: "Openverse", region, language: languageFor(q), attribution: x.attribution || [x.creator, x.title, x.license].filter(Boolean).join(" — "), rights_note: "Openverse-indexed licence metadata. Confirm the original source and rights before public use." };
  }).filter(safeTrack);
}
async function searchWikimedia(q: string, region: string): Promise<Track[]> {
  const p = new URLSearchParams({ action: "query", format: "json", generator: "search", gsrsearch: "filetype:audio " + q, gsrnamespace: "6", gsrlimit: "10", prop: "imageinfo", iiprop: "url|extmetadata", iiurlwidth: "600" });
  const data = await fetchJson("https://commons.wikimedia.org/w/api.php?" + p);
  return Object.values(data.query?.pages ?? {}).map((page: any) => {
    const info = page.imageinfo?.[0]; const meta = info?.extmetadata ?? {};
    const license = normalizeLicense(meta.LicenseShortName?.value || meta.License?.value || meta.UsageTerms?.value);
    const artist = String(meta.Artist?.value ?? "").replace(/<[^>]*>/g, "").trim();
    const title = String(page.title ?? "Audio file").replace(/^File:/, "");
    const source = "https://commons.wikimedia.org/wiki/" + encodeURIComponent(page.title ?? "").replace(/%3A/g, ":").replace(/%20/g, "_");
    return { id: "wikimedia:" + page.pageid, title, creator: artist || "Wikimedia contributor", url: info?.url || "", license, license_url: meta.LicenseUrl?.value || licenseUrlFor(license), foreign_landing_url: source, provider: "Wikimedia Commons", region, language: languageFor(q), attribution: [artist, title, meta.LicenseShortName?.value].filter(Boolean).join(" — "), rights_note: "File-level licence metadata. Check the file description for all conditions and third-party rights." };
  }).filter(safeTrack);
}
async function searchInternetArchive(q: string, region: string): Promise<Track[]> {
  const escaped = q.replace(/[()"]/g, " ").trim();
  const query = 'mediatype:audio AND (licenseurl:http*by/4.0* OR licenseurl:http*by/3.0* OR licenseurl:http*zero/1.0*) AND (' + escaped + ')';
  const p = new URLSearchParams({ q: query, "fl[]": "identifier,title,creator", rows: "8", page: "1", output: "json" });
  const data = await fetchJson("https://archive.org/advancedsearch.php?" + p);
  const docs = data.response?.docs ?? [];
  const results = await Promise.all(docs.slice(0, 8).map(async (item: any) => {
    try {
      const meta = await fetchJson("https://archive.org/metadata/" + encodeURIComponent(item.identifier));
      const license = normalizeLicense(meta.metadata?.licenseurl || meta.metadata?.rights);
      if (!allowed.has(license)) return null;
      const file = (meta.files ?? []).find((f: any) => !f.private && !f.source && /\.(mp3|ogg|opus|m4a|wav)$/i.test(f.name) && Number(f.size || 0) < 100_000_000);
      if (!file) return null;
      const url = "https://archive.org/download/" + encodeURIComponent(item.identifier) + "/" + file.name.split("/").map(encodeURIComponent).join("/");
      return { id: "archive:" + item.identifier + ":" + file.name, title: item.title || file.name, creator: item.creator || meta.metadata?.creator || "Unknown creator", url, license, license_url: meta.metadata?.licenseurl || licenseUrlFor(license), foreign_landing_url: "https://archive.org/details/" + encodeURIComponent(item.identifier), provider: "Internet Archive", region, language: languageFor(q), attribution: [item.creator || meta.metadata?.creator, item.title, meta.metadata?.licenseurl].filter(Boolean).join(" — "), rights_note: "The licence is uploader-supplied metadata. Internet Archive does not guarantee copyright status; verify the rights holder before public use." } as Track;
    } catch { return null; }
  }));
  return results.filter((x): x is Track => Boolean(x && safeTrack(x)));
}
async function searchApprovedCatalog(q: string, region: string): Promise<Track[]> {
  const base = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!base || !key) return [];
  const term = "*" + q.replace(/[,*()]/g, " ").trim() + "*";
  const params = new URLSearchParams({
    select: "id,title,artist,language,region,audio_url,source_url,license_code,license_url,attribution_text,provider",
    rights_status: "eq.approved", commercial_use: "eq.true", streaming_allowed: "eq.true",
    or: "(title.ilike." + term + ",artist.ilike." + term + ",language.ilike." + term + ",region.ilike." + term + ")",
    limit: "12",
  });
  const response = await fetch(base + "/rest/v1/music_catalog?" + params, {
    headers: { apikey: key, Authorization: "Bearer " + key },
  });
  if (!response.ok) throw new Error("Approved artist catalogue unavailable");
  const rows = await response.json();
  return rows.map((x: any) => ({
    id: "approved:" + x.id, title: x.title, creator: x.artist, url: x.audio_url,
    license: normalizeLicense(x.license_code) || "permission", license_url: x.license_url || "",
    foreign_landing_url: x.source_url, provider: x.provider || "Artist-approved catalogue",
    region: x.region || region, language: x.language || "", attribution: x.attribution_text || "",
    rights_note: "Rights holder permission recorded and approved for commercial streaming in ShaadiStories.",
  })).filter((x: Track) => x.url.startsWith("https://") && x.foreign_landing_url.startsWith("https://"));
}
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return Response.json({ error: "Method not allowed" }, { status: 405, headers: cors });
  try {
    const body = await req.json();
    const q = String(body.query ?? "").trim().slice(0, 100);
    const category = String(body.category ?? "All music").slice(0, 24);
    if (q.length < 2) return Response.json({ error: "Enter at least two characters to search." }, { status: 400, headers: cors });
    const regional = category === "All music" ? q : q + " " + ({
      Hindi: "Hindi Indian", Punjabi: "Punjabi", Haryanvi: "Haryanvi", Kumaoni: "Kumaoni Uttarakhand", Garhwali: "Garhwali Uttarakhand",
      Pahadi: "Pahadi Himalayan folk Uttarakhand", Instrumental: "Indian wedding instrumental",
      Jaunsari: "Jaunsari Uttarakhand folk",
    }[category] ?? category);
    const region = category === "All music" ? regionFor(q) : category;
    const providers = await Promise.allSettled([
      searchOpenverse(regional, region),
      searchWikimedia(regional, region),
      searchInternetArchive(regional, region),
      searchApprovedCatalog(regional, region),
    ]);
    const tracks = providers.flatMap(x => x.status === "fulfilled" ? x.value : []);
    const errors = ["Openverse", "Wikimedia Commons", "Internet Archive", "Artist-approved catalogue"].flatMap((provider, index) => providers[index].status === "rejected" ? [provider] : []);
    const unique = Array.from(new Map(tracks.map(t => [t.url, t])).values()).slice(0, 30);
    return Response.json({ results: unique, providers: { searched: 3, failed: errors, count: unique.length }, notice: "Provider licence metadata is not a substitute for checking the underlying rights holder. Internet Archive explicitly disclaims guarantees about uploader copyright claims." }, { headers: { ...cors, "Cache-Control": "public, max-age=60" } });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Music search failed." }, { status: 500, headers: cors });
  }
});
