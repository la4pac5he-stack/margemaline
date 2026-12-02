import Stripe from "npm:stripe@17.7.0";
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

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Méthode non autorisée." }, 405);

  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return json({ error: "Connexion requise." }, 401);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const stripeSecret = Deno.env.get("STRIPE_SECRET_KEY");
  const appBaseUrl = Deno.env.get("APP_BASE_URL");
  if (!supabaseUrl || !anonKey || !serviceKey || !stripeSecret || !appBaseUrl) {
    return json({ error: "Configuration de paiement incomplète." }, 503);
  }

  let plan: "monthly" | "annual";
  try {
    const payload = await req.json();
    if (payload.plan !== "monthly" && payload.plan !== "annual") {
      return json({ error: "Choisis une formule mensuelle ou annuelle." }, 400);
    }
    plan = payload.plan;
  } catch {
    return json({ error: "Corps de requête invalide." }, 400);
  }

  const priceId = Deno.env.get(plan === "monthly" ? "STRIPE_PRICE_MONTHLY" : "STRIPE_PRICE_ANNUAL");
  if (!priceId) return json({ error: "Le tarif Stripe choisi n'est pas encore configuré." }, 503);

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const token = authHeader.slice("Bearer ".length);
  const { data: userData, error: userError } = await userClient.auth.getUser(token);
  if (userError || !userData.user) return json({ error: "Session invalide. Reconnecte-toi." }, 401);

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: existing, error: existingError } = await admin
    .from("user_subscriptions")
    .select("status,stripe_customer_id")
    .eq("user_id", userData.user.id)
    .maybeSingle();
  if (existingError) return json({ error: "Impossible de vérifier l'abonnement." }, 503);
  if (existing && ["active", "trialing"].includes(existing.status)) {
    return json({ error: "Un abonnement Premium est déjà actif." }, 409);
  }

  const stripe = new Stripe(stripeSecret, { apiVersion: "2024-12-18.acacia" });
  try {
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price: priceId, quantity: 1 }],
      client_reference_id: userData.user.id,
      metadata: { user_id: userData.user.id, plan },
      subscription_data: { metadata: { user_id: userData.user.id, plan } },
      ...(existing?.stripe_customer_id
        ? { customer: existing.stripe_customer_id }
        : userData.user.email ? { customer_email: userData.user.email } : {}),
      success_url: `${appBaseUrl.replace(/\/$/, "")}/?billing=success`,
      cancel_url: `${appBaseUrl.replace(/\/$/, "")}/?billing=cancelled`,
    });
    if (!session.url) return json({ error: "Stripe n'a pas retourné de lien de paiement." }, 502);
    return json({ url: session.url });
  } catch {
    return json({ error: "Impossible de créer la session de paiement pour le moment." }, 502);
  }
});
