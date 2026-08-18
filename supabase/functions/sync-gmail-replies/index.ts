import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (body: Record<string, unknown>, status = 200) =>
  Response.json(body, { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

type GmailHeader = { name?: string; value?: string };
type GmailPart = { mimeType?: string; body?: { data?: string }; parts?: GmailPart[] };
type GmailMessage = {
  id: string;
  threadId?: string;
  internalDate?: string;
  snippet?: string;
  payload?: GmailPart & { headers?: GmailHeader[] };
};

const decodeBase64Url = (value = "") => {
  if (!value) return "";
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const bytes = Uint8Array.from(atob(normalized), (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
};

const plainText = (part?: GmailPart): string => {
  if (!part) return "";
  if (part.mimeType === "text/plain" && part.body?.data) return decodeBase64Url(part.body.data);
  for (const child of part.parts || []) {
    const value = plainText(child);
    if (value) return value;
  }
  if (part.mimeType === "text/html" && part.body?.data) {
    return decodeBase64Url(part.body.data)
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/p>/gi, "\n\n")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">");
  }
  return "";
};

const header = (message: GmailMessage, name: string) =>
  message.payload?.headers?.find((item) => item.name?.toLowerCase() === name.toLowerCase())?.value || "";

const parseAddress = (value: string) => {
  const match = value.match(/^\s*(?:"?([^"<]+)"?\s*)?<([^>]+)>\s*$/);
  return { name: match?.[1]?.trim() || "", email: (match?.[2] || value).trim().toLowerCase() };
};

const normalizeSubject = (value: string) => value.replace(/^\s*((re|fw|fwd)\s*:\s*)+/i, "").trim().toLowerCase();

async function gmailToken() {
  const clientId = Deno.env.get("GMAIL_CLIENT_ID");
  const clientSecret = Deno.env.get("GMAIL_CLIENT_SECRET");
  const refreshToken = Deno.env.get("GMAIL_REFRESH_TOKEN");
  if (!clientId || !clientSecret || !refreshToken) throw new Error("BrandPitch Gmail is not configured.");
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: clientId, client_secret: clientSecret, refresh_token: refreshToken, grant_type: "refresh_token" }),
  });
  if (!response.ok) throw new Error("BrandPitch Gmail needs to be reconnected.");
  return (await response.json()).access_token as string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);

  try {
    const authorization = req.headers.get("Authorization");
    if (!authorization?.startsWith("Bearer ")) return json({ error: "Please sign in." }, 401);
    const url = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const userClient = createClient(url, anonKey, { global: { headers: { Authorization: authorization } } });
    const { data: { user } } = await userClient.auth.getUser();
    if (!user) return json({ error: "Your session has expired." }, 401);

    const admin = createClient(url, serviceKey);
    const senderEmail = (Deno.env.get("GMAIL_SENDER_EMAIL") || "brandpitchai@gmail.com").toLowerCase();
    const token = await gmailToken();
    const gmailHeaders = { Authorization: `Bearer ${token}` };
    const listResponse = await fetch(
      `https://gmail.googleapis.com/gmail/v1/users/me/messages?labelIds=INBOX&q=${encodeURIComponent(`newer_than:90d -from:${senderEmail}`)}&maxResults=100`,
      { headers: gmailHeaders },
    );
    if (!listResponse.ok) throw new Error("Gmail inbox could not be read. Ensure the OAuth grant includes gmail.readonly or gmail.modify.");
    const listed = await listResponse.json();
    const ids = (listed.messages || []).map((item: { id: string }) => item.id);
    if (!ids.length) return json({ success: true, imported: 0 });

    const { data: existing } = await admin.from("inbox_replies").select("gmail_message_id").in("gmail_message_id", ids);
    const known = new Set((existing || []).map((item) => item.gmail_message_id));
    const pending = ids.filter((id: string) => !known.has(id));
    const { data: sent } = await admin.from("sent_emails")
      .select("id,user_id,gmail_thread_id,recipient_email,email_subject,created_at")
      .order("created_at", { ascending: false });
    let imported = 0;

    for (const id of pending) {
      const response = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${id}?format=full`, { headers: gmailHeaders });
      if (!response.ok) continue;
      const message = await response.json() as GmailMessage;
      const from = parseAddress(header(message, "From"));
      const subject = header(message, "Subject") || "(No subject)";
      const receivedAt = new Date(Number(message.internalDate || Date.now())).toISOString();
      const exact = sent?.find((pitch) => pitch.gmail_thread_id && pitch.gmail_thread_id === message.threadId);
      const fallback = sent?.find((pitch) =>
        !pitch.gmail_thread_id &&
        pitch.recipient_email?.toLowerCase().split(",").map((item: string) => item.trim()).includes(from.email) &&
        normalizeSubject(pitch.email_subject || "") === normalizeSubject(subject) &&
        new Date(pitch.created_at) <= new Date(receivedAt)
      );
      const pitch = exact || fallback;
      if (!pitch) continue;
      const { error } = await admin.from("inbox_replies").insert({
        user_id: pitch.user_id,
        sent_email_id: pitch.id,
        gmail_message_id: message.id,
        gmail_thread_id: message.threadId || null,
        from_email: from.email,
        from_name: from.name || null,
        subject,
        snippet: message.snippet || null,
        body_text: plainText(message.payload).trim(),
        received_at: receivedAt,
      });
      if (!error) imported += 1;
    }

    return json({ success: true, imported });
  } catch (error) {
    console.error("sync-gmail-replies failed", error);
    return json({ error: error instanceof Error ? error.message : "Unable to sync Gmail replies." }, 500);
  }
});
