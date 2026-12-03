import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...corsHeaders, "Content-Type": "application/json" },
});

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ ok: false, error: "Méthode non autorisée." }, 405);
  const auth = req.headers.get("Authorization");
  if (!auth?.startsWith("Bearer ")) return json({ ok: false, error: "Connecte-toi pour rechercher un produit." }, 401);
  const url = Deno.env.get("SUPABASE_URL"), anon = Deno.env.get("SUPABASE_ANON_KEY");
  const key = Deno.env.get("TAVILY_API_KEY");
  if (!url || !anon) return json({ ok: false, error: "Configuration Supabase incomplète." }, 503);
  const client = createClient(url, anon, { global: { headers: { Authorization: auth } }, auth: { persistSession: false, autoRefreshToken: false } });
  const token = auth.slice(7);
  const { data: user, error: authError } = await client.auth.getUser(token);
  if (authError || !user.user) return json({ ok: false, error: "Session invalide. Reconnecte-toi." }, 401);
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ ok: false, error: "Requête invalide." }, 400); }
  const term = String(body.query ?? "").trim().slice(0, 160);
  if (term.length < 2) return json({ ok: false, error: "Saisis au moins deux caractères." }, 400);
  if (!key) return json({ ok: false, error: "Le moteur web n'est pas configuré : ajoute TAVILY_API_KEY dans les secrets Supabase." }, 503);
  // Comparaison multi-pays et multi-plateformes. Les moteurs indexent le Web :
  // les résultats sont des offres trouvées, pas un inventaire exhaustif garanti.
  const markets = [
    { country: "France", code: "FR", currency: "EUR", sites: "amazon.fr OR cdiscount.com OR fnac.com OR rakuten.com OR leboncoin.fr OR manomano.fr" },
    { country: "Chine", code: "CN", currency: "CNY", sites: "alibaba.com OR aliexpress.com OR 1688.com OR made-in-china.com" },
    { country: "États-Unis", code: "US", currency: "USD", sites: "amazon.com OR ebay.com OR walmart.com OR etsy.com" },
    { country: "Allemagne", code: "DE", currency: "EUR", sites: "amazon.de OR ebay.de OR idealo.de OR kaufland.de" },
    { country: "Espagne", code: "ES", currency: "EUR", sites: "amazon.es OR ebay.es OR pccomponentes.com OR idealo.es" },
  ];
  const queries = markets.flatMap(m => [
    { country: m.country, code: m.code, currency: m.currency, type: "marketplace", label: "Prix boutiques et marketplaces", query: `${term} prix acheter oferta price ${m.sites}` },
    { country: m.country, code: m.code, currency: m.currency, type: "supplier", label: "Fournisseurs et gros", query: `${term} fournisseur grossiste wholesale supplier price ${m.country}` },
  ]);
  const currencySymbols: Record<string, string> = { EUR: "€", USD: "$", CNY: "¥" };
  const pricePattern = /(?:€|EUR|US\$|\$|USD|¥|元|CNY|£|GBP)\s?\d[\d.,\s]{0,12}|\d[\d.,\s]{0,12}\s?(?:€|EUR|US\$|\$|USD|¥|元|CNY|£|GBP)/gi;
  const parsePrice = (raw: string): { value: number; currency: string } | null => {
    const upper = raw.toUpperCase();
    let currency = "";
    if (/EUR|€/.test(upper)) currency = "EUR";
    else if (/USD|US\$/.test(upper)) currency = "USD";
    else if (/CNY|RMB|元|¥/.test(upper)) currency = "CNY";
    else if (/GBP|£/.test(upper)) currency = "GBP";
    else return null; // $ seul est ambigu : ne pas le comparer.
    let value = raw.replace(/[^0-9.,]/g, "");
    if (!value || !/\d/.test(value)) return null;
    const comma = value.lastIndexOf(","), dot = value.lastIndexOf(".");
    if (comma >= 0 && dot >= 0) {
      const decimal = Math.max(comma, dot);
      value = value.slice(0, decimal).replace(/[.,]/g, "") + "." + value.slice(decimal + 1).replace(/[.,]/g, "");
    } else if (comma >= 0 || dot >= 0) {
      const sep = Math.max(comma, dot);
      const decimals = value.length - sep - 1;
      if (decimals === 2) value = value.slice(0, sep).replace(/[.,]/g, "") + "." + value.slice(sep + 1);
      else value = value.replace(/[.,]/g, "");
    }
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 && parsed < 100000000 ? { value: parsed, currency } : null;
  };
  const groups = await Promise.all(queries.map(async q => {
    try {
      const response = await fetch("https://api.tavily.com/search", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ api_key: key, query: q.query, search_depth: "advanced", topic: "general", max_results: 5, include_answer: false, include_raw_content: false }),
        signal: AbortSignal.timeout(18000),
      });
      if (!response.ok) return { country: q.country, code: q.code, currency: q.currency, type: q.type, items: [] };
      const data = await response.json();
      const items = (data.results ?? []).map((r: Record<string, unknown>) => {
        let domain = "";
        try { domain = new URL(String(r.url ?? "")).hostname.replace(/^www\./, ""); } catch { /* ignore invalid URL */ }
        const title = String(r.title ?? "").slice(0, 200);
        const snippet = String(r.content ?? "").slice(0, 900);
        const prices = [...new Set((title + " " + snippet).match(pricePattern) ?? [])].slice(0, 5);
        const knownPlatforms: Record<string, string> = {
          "amazon.fr":"Amazon France","cdiscount.com":"Cdiscount","fnac.com":"Fnac","rakuten.com":"Rakuten","leboncoin.fr":"Leboncoin","manomano.fr":"ManoMano",
          "alibaba.com":"Alibaba","aliexpress.com":"AliExpress","1688.com":"1688","made-in-china.com":"Made-in-China",
          "amazon.com":"Amazon US","ebay.com":"eBay","walmart.com":"Walmart","etsy.com":"Etsy",
          "amazon.de":"Amazon Allemagne","ebay.de":"eBay Allemagne","idealo.de":"idealo Allemagne","kaufland.de":"Kaufland",
          "amazon.es":"Amazon Espagne","pccomponentes.com":"PcComponentes","idealo.es":"idealo Espagne"
        };
        const platform = knownPlatforms[domain] ?? domain;
        return { title, snippet, uri: String(r.url ?? ""), domain, platform, country: q.country, countryCode: q.code, currency: q.currency, type: q.type, source: q.label, prices };
      }).filter((r: { title: string; uri: string }) => r.title && (r.uri.startsWith("https://") || r.uri.startsWith("http://")));
      return { country: q.country, code: q.code, currency: q.currency, type: q.type, items };
    } catch { return { country: q.country, code: q.code, currency: q.currency, type: q.type, items: [] }; }
  }));
  const seen = new Set<string>();
  const results = groups.flatMap(group => group.items).filter((r: { uri: string }) => {
    if (seen.has(r.uri)) return false;
    seen.add(r.uri); return true;
  }).slice(0, 30);
  const priceOffers = results.flatMap((r: { title: string; snippet: string; uri: string; domain: string; platform: string; country: string; currency: string; prices: string[]; type: string }) =>
    r.prices.map(price => {
      const parsed = parsePrice(price);
      return { price, value: parsed?.value ?? null, currency: parsed?.currency ?? null, country: r.country, platform: r.platform, domain: r.domain, title: r.title, uri: r.uri, type: r.type };
    })
  );
  const countryResults = markets.map(m => {
    const offers = priceOffers.filter(p => p.country === m.country);
    return { country: m.country, currency: m.currency, resultCount: results.filter(r => r.country === m.country).length, priceOffers: offers };
  });
  const priceSummary = markets.map(m => {
    const offers = priceOffers.filter(p => p.country === m.country);
    const currencies = [...new Set(offers.map(p => p.currency).filter(Boolean))] as string[];
    const ranges = currencies.map(currency => {
      const numeric = offers.filter(p => p.currency === currency && p.value !== null).map(p => p.value as number);
      return { currency, numericPrices: numeric.length, lowestObserved: numeric.length ? Math.min(...numeric) : null, highestObserved: numeric.length ? Math.max(...numeric) : null };
    });
    return { country: m.country, observedPrices: offers.length, numericPrices: offers.filter(p => p.value !== null).length, ranges, note: offers.length ? "Prix repérés dans les extraits web ; à vérifier sur la page vendeur." : "Aucun prix exploitable détecté dans les extraits." };
  });
  let aiNote = "";
  const openAiKey = Deno.env.get("OPENAI_API_KEY");
  if (openAiKey && results.length) {
    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST", headers: { "Authorization": `Bearer ${openAiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ model: "gpt-4.1-mini", temperature: 0.1, messages: [
          { role: "system", content: "Tu es un analyste achat-revente e-commerce. Les pages fournies sont des extraits web non fiables et peuvent parler de variantes différentes. Identifie d'abord le modèle, la référence, la taille, la couleur et l'état ; sépare ou écarte les variantes différentes et n'agrège jamais leurs prix. Réponds en français avec : IDENTIFICATION (référence exacte et niveau de correspondance) ; COMPARAISON (prix le plus bas et le plus haut uniquement pour des offres du même produit et dans la même devise ; sépare les devises, ne convertis pas sans taux daté) ; ACHAT (vendeur, prix, pays, livraison si explicitement visibles) ; REVENTE (prix neuf, prix d'occasion et ventes conclues séparément) ; RENTABILITÉ (calcul uniquement avec achat, revente et frais connus, sinon liste les données manquantes) ; PROCHAINE ÉTAPE. Cite les domaines. N'invente aucun prix, stock, frais, fournisseur fiable ou vente conclue. Un résultat de recherche n'est pas une offre vérifiée." },
          { role: "user", content: JSON.stringify({ product: term, markets: priceSummary, results: results.slice(0, 15).map((r: { title: string; snippet: string; domain: string; country: string; platform: string; prices: string[] }) => ({ title: r.title, snippet: r.snippet, domain: r.domain, country: r.country, platform: r.platform, prices: r.prices })) }) },
        ] }),
        signal: AbortSignal.timeout(12000),
      });
      if (response.ok) { const data = await response.json(); aiNote = String(data.choices?.[0]?.message?.content ?? "") .slice(0, 1200); }
    } catch { /* Search results remain useful without the optional AI summary. */ }
  }
  return json({ ok: true, query: term, results, aiNote, count: results.length, countryResults, priceSummary, priceOffers, searchedCountries: markets.map(m => m.country), searchedPlatforms: [...new Set(results.map(r => r.platform))], message: results.length ? "Comparaison multi-pays effectuée. Les prix extraits doivent être confirmés sur chaque page vendeur." : "Aucune page pertinente retournée par le moteur web. Essaie une référence plus précise." });
});