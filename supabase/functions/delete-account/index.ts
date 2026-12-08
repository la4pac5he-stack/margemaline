import Stripe from "npm:stripe@17.7.0";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Méthode non autorisée." }, 405);

  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return json({ error: "Connexion requise." }, 401);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceKey) return json({ error: "Configuration de suppression incomplète." }, 503);

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false, autoRefreshToken: false }
  });
  const token = authHeader.slice("Bearer ".length);
  const { data: userData, error: userError } = await userClient.auth.getUser(token);
  if (userError || !userData.user) return json({ error: "Session invalide. Reconnecte-toi." }, 401);

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });

  const { data: subscription, error: subscriptionError } = await admin
    .from("user_subscriptions")
    .select("status,stripe_customer_id,stripe_subscription_id")
    .eq("user_id", userData.user.id)
    .maybeSingle();
  if (subscriptionError) return json({ error: "Impossible de vérifier l'abonnement. Aucune donnée n'a été supprimée." }, 503);

  const paidStates = ["active", "trialing", "past_due", "unpaid", "incomplete"];
  if (subscription && paidStates.includes(subscription.status)) {
    if (!subscription.stripe_subscription_id) {
      return json({ error: "Un abonnement est indiqué comme actif mais son identifiant Stripe manque. Contacte le support ; ton compte est conservé." }, 409);
    }
    const stripeSecret = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeSecret) return json({ error: "La clé Stripe serveur manque. Ton abonnement et ton compte sont conservés ; contacte le support." }, 503);
    try {
      const stripe = new Stripe(stripeSecret, { apiVersion: "2024-12-18.acacia" });
      await stripe.subscriptions.cancel(subscription.stripe_subscription_id);
    } catch {
      return json({ error: "L'annulation de l'abonnement Stripe a échoué. Ton compte et tes données sont conservés." }, 502);
    }
  }

  const { error: deleteError } = await admin.auth.admin.deleteUser(userData.user.id);
  if (deleteError) {
    return json({
      error: "L'abonnement a été annulé si nécessaire, mais la suppression du compte a échoué. Contacte le support avant de recommencer."
    }, 503);
  }

  return json({
    ok: true,
    message: "Compte supprimé. Les sauvegardes cloud, l'historique et les données d'abonnement liées ont été supprimés. Les données locales sur cet appareil restent présentes."
  });
});
