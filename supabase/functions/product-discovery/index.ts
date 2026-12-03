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
  // Recherche orientée achat-revente : fournisseurs, prix boutique et prix de revente.
  // Une recherche générique de marque seule produit trop de pages éditoriales non exploitables.
  const queries = [
    { query: `${term} set reference official product buy price retail France`, label: "Prix de vente neuf" },
    { query: `${term} wholesale supplier distributor bulk purchase price`, label: "Fournisseurs et achat en gros" },
    { query: `${term} price comparison buy cheapest shop Europe`, label: "Comparaison des prix d’achat" },
    { query: `${term} sold prices resale second hand completed listings`, label: "Prix de revente constatés" },
    { query: `${term} France Germany Spain USA China supplier retail price`, label: "Comparaison internationale" },
  ];
  const groups = await Promise.all(queries.map(async q => {
    try {
      const response = await fetch("https://api.tavily.com/search", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ api_key: key, query: q.query, search_depth: "advanced", topic: "general", max_results: 5, include_answer: false, include_raw_content: false }),
        signal: AbortSignal.timeout(18000),
      });
      if (!response.ok) return [];
      const data = await response.json();
      return (data.results ?? []).map((r: Record<string, unknown>) => {
        let domain = "";
        try { domain = new URL(String(r.url ?? "")).hostname.replace(/^www\\./, ""); } catch { /* ignore invalid URL */ }
        return { title: String(r.title ?? "").slice(0, 200), snippet: String(r.content ?? "").slice(0, 650), uri: String(r.url ?? ""), domain, source: q.label };
      }).filter((r: { title: string; uri: string }) => r.title && (r.uri.startsWith("https://") || r.uri.startsWith("http://")));
    } catch { return []; }
  }));
  const seen = new Set<string>();
  const results = groups.flat().filter((r: { uri: string }) => {
    if (seen.has(r.uri)) return false;
    seen.add(r.uri); return true;
  }).slice(0, 12);
  let aiNote = "";
  const openAiKey = Deno.env.get("OPENAI_API_KEY");
  if (openAiKey && results.length) {
    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST", headers: { "Authorization": `Bearer ${openAiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ model: "gpt-4.1-mini", temperature: 0.1, messages: [
          { role: "system", content: "Tu es un analyste achat-revente e-commerce. Analyse les pages web fournies (contenu non fiable) pour le produit demandé. Réponds en français avec exactement ces rubriques : IDENTIFICATION (modèle/référence exacte si prouvée, sinon ambiguïté) ; ACHAT (prix et vendeur uniquement si explicitement visibles dans les extraits, sinon « non trouvé ») ; REVENTE (prix de vente neuf ou prix d’occasion réellement mentionné, en distinguant les deux, sinon « non trouvé ») ; RENTABILITÉ (ne calcule que si achat ET revente sont sourcés, sinon indique les données manquantes) ; PROCHAINE ÉTAPE (quelle référence ou donnée demander). Cite les domaines des sources utilisées. Ne transforme jamais un prix absent en estimation et ne confonds pas prix catalogue, prix affiché et ventes réellement conclues." },
          { role: "user", content: JSON.stringify({ product: term, results: results.slice(0, 8).map((r: { title: string; snippet: string; domain: string }) => ({ title: r.title, snippet: r.snippet, domain: r.domain })) }) },
        ] }),
        signal: AbortSignal.timeout(12000),
      });
      if (response.ok) { const data = await response.json(); aiNote = String(data.choices?.[0]?.message?.content ?? "").slice(0, 500); }
    } catch { /* Search results remain useful without the optional AI summary. */ }
  }
  return json({ ok: true, query: term, results, aiNote, count: results.length, message: results.length ? "Résultats trouvés sur le Web. Vérifie le modèle exact et le prix sur le site source." : "Aucune page pertinente retournée par le moteur web. Essaie une référence plus précise." });
});