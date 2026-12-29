// Emails Mihir when Rohan redeems a prize or sends a request.
// The app calls this right after inserting the row. The function reads the row
// back with the caller's own token, so row-level security guarantees it can
// only announce rows the caller is allowed to see.
//
// Secrets (set with `supabase secrets set`):
//   RESEND_API_KEY  – a Resend key with sending access
//   NOTIFY_TO       – Mihir's email address
//   NOTIFY_FROM     – e.g. "Hindi Lessons <hindi@myclubhouse.org>"

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY")!;
const NOTIFY_TO = Deno.env.get("NOTIFY_TO")!;
const NOTIFY_FROM = Deno.env.get("NOTIFY_FROM")!;

const corsHeaders = {
  "Access-Control-Allow-Origin": "https://mdate7.github.io",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "content-type": "application/json" } });

// Everything in the email comes from rows Rohan typed, so escape it.
const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

const SNACK_NAMES: Record<string, string> = {
  samosa: "samosas", bhajiya: "bhajiyas", dosa: "dosas", mango: "Alphonso mangoes",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return json({ error: "Missing auth header" }, 401);

    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) return json({ error: "Unauthorized" }, 401);

    const { type, id } = await req.json();
    if (!["redemption", "request"].includes(type) || typeof id !== "string") {
      return json({ error: "Expected {type: 'redemption' | 'request', id}" }, 400);
    }

    const table = type === "redemption" ? "redemptions" : "requests";
    const { data: row, error } = await supabase.from(table).select("*").eq("id", id).single();
    if (error || !row) return json({ error: "Not found" }, 404);
    // Only announce fresh rows the caller created, so the endpoint can't be
    // used to re-send old emails.
    if (row.user_id !== user.id) return json({ error: "Not yours" }, 403);
    if (Date.now() - new Date(row.created_at).getTime() > 10 * 60 * 1000) return json({ error: "Too old" }, 409);

    let subject: string;
    let html: string;
    if (type === "redemption") {
      const cost = Object.entries(row.cost as Record<string, number>)
        .map(([k, n]) => `${n} ${SNACK_NAMES[k] ?? k}`).join(" + ");
      subject = `Prize claimed: ${row.prize_title}`;
      html = `<h2>नमस्ते Mihir!</h2>
        <p>${esc(user.email)} just swapped <b>${esc(cost)}</b> for:</p>
        <p style="font-size:22px;font-weight:bold">${esc(row.prize_title)}</p>
        <p>Mark it as done in the app (Settings → Mihir’s admin) once it’s happened.</p>`;
    } else if (row.kind === "survey") {
      subject = "Rohan answered your question in Hindi Lessons";
      html = `<h2>नमस्ते Mihir!</h2>
        <p>${esc(user.email)} answered:</p>
        <blockquote style="font-size:18px;border-left:4px solid #C2185B;margin:0;padding:4px 12px">${esc(row.body)}</blockquote>`;
    } else if (row.kind === "report") {
      subject = "Rohan flagged some Hindi in the app";
      html = `<h2>नमस्ते Mihir!</h2>
        <p>${esc(user.email)} thinks this doesn’t look right:</p>
        <blockquote style="font-size:18px;border-left:4px solid #C2185B;margin:0;padding:4px 12px">${esc(row.body)}</blockquote>
        <p>See all flags in the app (Settings → Mihir’s admin), where you can copy them for Claude to check and fix.</p>`;
    } else {
      subject = `New ${row.kind === "section" ? "section" : "feature"} request for Hindi Lessons`;
      html = `<h2>नमस्ते Mihir!</h2>
        <p>${esc(user.email)} asked for a new <b>${row.kind === "section" ? "section" : "feature"}</b>:</p>
        <blockquote style="font-size:18px;border-left:4px solid #C2185B;margin:0;padding:4px 12px">${esc(row.body)}</blockquote>
        <p>Reply or change its status in the app (Settings → Mihir’s admin).</p>`;
    }

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({ from: NOTIFY_FROM, to: [NOTIFY_TO], subject, html }),
    });
    if (!res.ok) {
      console.error("Resend failed", res.status, await res.text());
      return json({ error: "Email failed" }, 502);
    }
    return json({ ok: true });
  } catch (e) {
    console.error(e);
    return json({ error: "Something went wrong" }, 500);
  }
});
