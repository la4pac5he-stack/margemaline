import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const countries = [
  { name: "France", gl: "fr", hl: "fr", domain: "fr" },
  { name: "Chine", gl: "cn", hl: "zh-CN", domain: "cn" },
  { name: "États-Unis", gl: "us", hl: "en", domain: "com" },
  { name: "Allemagne", gl: "de", hl: "de", domain: "de" },
  { name: "Espagne", gl: "es", hl: "es", domain: "es" },
] as const;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ ok: false, error: "Méthode non autorisée." }, 405);

  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return json({ ok: false, error: "Connexion requise." }, 401);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceKey) {
    return json({ ok: false, error: "Configuration serveur Supabase incomplète." }, 503);
  }

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const token = authHeader.slice("Bearer ".length);
  const { data: userData, error: userError } = await userClient.auth.getUser(token);
  if (userError || !userData.user) return json({ ok: false, error: "Session invalide. Reconnecte-toi." }, 401);

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: subscription, error: subscriptionError } = await admin
    .from("user_subscriptions")
    .select("status,current_period_end")
    .eq("user_id", userData.user.id)
    .maybeSingle();

  if (subscriptionError) return json({ ok: false, error: "Vérification de l’abonnement impossible." }, 503);
  const validUntil = subscription?.current_period_end ? Date.parse(subscription.current_period_end) : null;
  const active = ["active", "trialing"].includes(subscription?.status ?? "") &&
    (validUntil === null || validUntil > Date.now());
  if (!active) {
    return json({
      ok: false,
      code: "PREMIUM_REQUIRED",
      error: "La recherche IA approfondie est réservée à l’offre Premium. Aucun paiement n’est activé sur ce compte.",
    }, 402);
  }

  const tavilyKey = Deno.env.get("TAVILY_API_KEY");
  if (!tavilyKey) {
    return json({
      ok: false,
      code: "SEARCH_NOT_CONFIGURED",
      error: "Le moteur de recherche web n’est pas encore configuré côté serveur.",
    }, 503);
  }

  let payload: Record<string, unknown>;
  try {
    payload = await req.json();
  } catch {
    return json({ ok: false, error: "Corps de requête invalide." }, 400);
  }

  const product = (payload.product ?? {}) as Record<string, unknown>;
  const name = String(product.name ?? "").trim().slice(0, 160);
  const barcode = String(product.barcode ?? "").trim().slice(0, 40);
  if (!name && !barcode) return json({ ok: false, error: "Indique un nom de produit ou un code-barres." }, 400);

  const sellerProfile = payload.sellerProfile && typeof payload.sellerProfile === "object"
    ? payload.sellerProfile as Record<string, unknown>
    : {};
  const costs = payload.sellingCosts && typeof payload.sellingCosts === "object"
    ? payload.sellingCosts as Record<string, unknown>
    : {};
  const productQuery = [name, barcode].filter(Boolean).join(" ");
  const queries = [
    { country: countries[0], query: `${productQuery} prix fournisseur grossiste achat` },
    { country: countries[1], query: `${productQuery} 批发 供应商 价格` },
    { country: countries[2], query: `${productQuery} wholesale supplier price` },
    { country: countries[3], query: `${productQuery} Großhandel Lieferant Preis` },
    { country: countries[4], query: `${productQuery} proveedor mayorista precio` },
  ];

  const results = await Promise.all(queries.map(async ({ country, query }) => {
    try {
      const response = await fetch("https://api.tavily.com/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          api_key: tavilyKey,
          query: `${query} ${country.name}`,
          search_depth: "basic",
          topic: "general",
          max_results: 5,
          include_answer: false,
          include_raw_content: false,
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) return { country: country.name, error: "Recherche indisponible", items: [] };
      const data = await response.json();
      return {
        country: country.name,
        items: (data.results ?? []).slice(0, 5).map((item: Record<string, unknown>) => ({
          title: String(item.title ?? "").slice(0, 240),
          snippet: String(item.content ?? "").slice(0, 600),
          uri: String(item.url ?? ""),
          displayLink: (() => { try { return new URL(String(item.url ?? "")).hostname; } catch { return ""; } })(),
        })),
      };
    } catch {
      return { country: country.name, error: "Erreur réseau ou délai dépassé", items: [] };
    }
  }));

  const sources = results.flatMap((group) => group.items.map((item) => ({
    title: `[${group.country}] ${item.title}`,
    uri: item.uri,
  })));
  const report = [
    `RECHERCHE FOURNISSEURS — ${productQuery}`,
    "",
    "Les résultats ci-dessous sont des pages trouvées sur le web via Tavily, pas des fournisseurs certifiés. Vérifie identité, MOQ, avis, échantillons, conformité et conditions avant toute commande.",
    "",
    ...results.map((group) => [
      group.country.toUpperCase(),
      ...(group.items.length
        ? group.items.map((item, index) => `${index + 1}. ${item.title}\n   ${item.snippet}\n   ${item.uri}`)
        : [group.error ?? "Aucun résultat retourné."]),
      "",
    ].flat()),
    "PROFIL VENDEUR ET FRAIS",
    `Canaux de vente actifs : ${Array.isArray(sellerProfile.channels) && sellerProfile.channels.length ? sellerProfile.channels.join(", ") : "non renseignés"}`,
    `Canal principal : ${String(sellerProfile.primaryChannel ?? sellerProfile.platform ?? "non renseigné").slice(0, 80)}`,
    "Adapter les recommandations de revente aux seuls canaux déclarés. Ne pas proposer une marketplace absente de cette liste comme canal de vente du vendeur.",
    `Profil : ${JSON.stringify(sellerProfile).slice(0, 900)}`,
    `Frais communiqués : ${JSON.stringify(costs).slice(0, 900)}`,
    "",
    "Aucun prix livré, droit d’importation, TVA ou bénéfice net n’est affirmé sans devis fournisseur, poids/dimensions, pays d’expédition et code douanier vérifiés. Les résultats de recherche ne constituent pas une cotation en temps réel.",
  ].join("\n");

  return json({ ok: true, report, sources, countryResults: results });
});
