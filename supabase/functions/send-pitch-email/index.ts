import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const json = (body: Record<string, unknown>, status = 200) =>
  Response.json(body, { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const headerValue = (value: string) => value.replace(/[\r\n]+/g, " ").trim();

const base64 = (bytes: Uint8Array) => {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(binary);
};

const utf8Base64 = (value: string) => base64(new TextEncoder().encode(value));

const textToHtml = (text: string) =>
  text
    .split(/\n\n+/)
    .filter(Boolean)
    .map((paragraph) => `<p style="margin:0 0 1em;line-height:1.6;">${escapeHtml(paragraph).replace(/\n/g, "<br>")}</p>`)
    .join("");

type Attachment = { name?: string; path?: string; type?: string; size?: number };

async function buildMimeMessage({
  from,
  recipients,
  subject,
  body,
  attachments,
  downloadAttachment,
}: {
  from: string;
  recipients: string[];
  subject: string;
  body: string;
  attachments: Attachment[];
  downloadAttachment: (attachment: Attachment) => Promise<Uint8Array | null>;
}) {
  const boundary = `brandpitch_${crypto.randomUUID().replaceAll("-", "")}`;
  const crlf = "\r\n";
  const encodedSubject = `=?UTF-8?B?${utf8Base64(headerValue(subject))}?=`;
  const headers = [
    `From: ${from}`,
    `To: ${recipients.join(", ")}`,
    `Subject: ${encodedSubject}`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/mixed; boundary="${boundary}"`,
  ].join(crlf);

  let parts = [
    `--${boundary}`,
    "Content-Type: text/html; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    utf8Base64(`<!doctype html><html><body style="margin:0;padding:24px;font-family:Arial,sans-serif;font-size:16px;color:#222;">${textToHtml(body)}</body></html>`).match(/.{1,76}/g)?.join(crlf) ?? "",
  ].join(crlf);

  for (const attachment of attachments) {
    const bytes = await downloadAttachment(attachment);
    if (!bytes) continue;
    const filename = headerValue(attachment.name || "attachment").replace(/[\\"]/g, "_");
    const content = base64(bytes).match(/.{1,76}/g)?.join(crlf) ?? "";
    parts += crlf + [
      `--${boundary}`,
      `Content-Type: ${headerValue(attachment.type || "application/octet-stream")}; name="${filename}"`,
      `Content-Disposition: attachment; filename="${filename}"`,
      "Content-Transfer-Encoding: base64",
      "",
      content,
    ].join(crlf);
  }

  const raw = `${headers}${crlf}${crlf}${parts}${crlf}--${boundary}--`;
  return utf8Base64(raw).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);

  try {
    const authorization = req.headers.get("Authorization");
    if (!authorization?.startsWith("Bearer ")) return json({ error: "Please sign in to send an email." }, 401);

    const url = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const senderEmail = Deno.env.get("GMAIL_SENDER_EMAIL");
    const gmailClientId = Deno.env.get("GMAIL_CLIENT_ID");
    const gmailClientSecret = Deno.env.get("GMAIL_CLIENT_SECRET");
    const gmailRefreshToken = Deno.env.get("GMAIL_REFRESH_TOKEN");
    if (!senderEmail || !gmailClientId || !gmailClientSecret || !gmailRefreshToken) {
      return json({ error: "BrandPitch email sending has not been configured yet." }, 503);
    }

    const userClient = createClient(url, anonKey, { global: { headers: { Authorization: authorization } } });
    const { data: { user }, error: userError } = await userClient.auth.getUser();
    if (userError || !user) return json({ error: "Your session has expired. Please sign in again." }, 401);

    const payload = await req.json();
    const recipients = Array.isArray(payload.recipients)
      ? payload.recipients.map((email: unknown) => typeof email === "string" ? email.trim() : "").filter(Boolean)
      : [];
    const subject = typeof payload.subject === "string" ? payload.subject.trim() : "";
    const body = typeof payload.body === "string" ? payload.body.trim() : "";
    const attachments = Array.isArray(payload.attachments) ? payload.attachments.slice(0, 10) as Attachment[] : [];
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!recipients.length || recipients.length > 25 || recipients.some((email: string) => !emailPattern.test(email)) || !subject || !body) {
      return json({ error: "Enter a subject, message, and up to 25 valid recipient email addresses." }, 400);
    }
    if (subject.length > 250 || body.length > 50_000) return json({ error: "This email is too long to send." }, 400);

    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: gmailClientId,
        client_secret: gmailClientSecret,
        refresh_token: gmailRefreshToken,
        grant_type: "refresh_token",
      }),
    });
    if (!tokenResponse.ok) {
      const tokenError = await tokenResponse.json().catch(() => ({}));
      const tokenErrorCode = typeof tokenError?.error === "string" ? tokenError.error : "unknown";
      const tokenErrorDescription = typeof tokenError?.error_description === "string"
        ? tokenError.error_description.replace(/[\r\n]+/g, " ").slice(0, 180)
        : "";
      console.error("Gmail token refresh failed", tokenResponse.status, tokenErrorCode);
      const message = tokenErrorCode === "invalid_grant"
        ? "BrandPitch's Gmail authorization has expired and needs to be reconnected."
        : tokenErrorCode === "invalid_client"
        ? "BrandPitch's Gmail credentials need to be refreshed."
        : `Google rejected the Gmail connection (${tokenErrorCode}${tokenErrorDescription ? `: ${tokenErrorDescription}` : ""}).`;
      return json({ error: message }, 502);
    }
    const { access_token: accessToken } = await tokenResponse.json();

    const adminClient = createClient(url, serviceRoleKey);
    const raw = await buildMimeMessage({
      from: `${headerValue(Deno.env.get("GMAIL_SENDER_NAME") || "BrandPitch AI")} <${senderEmail}>`,
      recipients,
      subject,
      body,
      attachments,
      downloadAttachment: async (attachment) => {
        if (!attachment.path || !attachment.path.startsWith(`${user.id}/`)) return null;
        const { data, error } = await adminClient.storage.from("attachments").download(attachment.path);
        if (error || !data) {
          console.warn("Attachment download failed", { path: attachment.path, message: error?.message });
          return null;
        }
        return new Uint8Array(await data.arrayBuffer());
      },
    });

    const sendResponse = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({ raw }),
    });
    if (!sendResponse.ok) {
      console.error("Gmail send failed", sendResponse.status);
      return json({ error: "Gmail could not deliver this email. Please try again." }, 502);
    }

    const gmailMessage = await sendResponse.json();
    const { error: insertError } = await adminClient.from("sent_emails").insert({
      user_id: user.id,
      saved_email_id: typeof payload.emailId === "string" && payload.emailId || null,
      brand_name: typeof payload.brandName === "string" && payload.brandName.trim() || "Unknown Brand",
      recipient_email: recipients.join(", "),
      email_subject: subject,
      email_body: body,
      tone: typeof payload.tone === "string" && payload.tone || "friendly",
      creator_name: typeof payload.fromName === "string" && payload.fromName || "BrandPitch AI",
      creator_niche: typeof payload.creatorNiche === "string" && payload.creatorNiche || null,
      campaign_idea: typeof payload.campaignIdea === "string" && payload.campaignIdea || null,
      delivery_status: "sent",
      gmail_message_id: gmailMessage.id || null,
      gmail_thread_id: gmailMessage.threadId || null,
      attachments,
    });
    if (insertError) {
      console.error("Sent email record insert failed", insertError.message);
      return json({ error: "The email was sent, but its Sent Emails record could not be saved." }, 500);
    }

    return json({ success: true, sender: senderEmail, threadId: gmailMessage.threadId });
  } catch (error) {
    console.error("send-pitch-email failed", error);
    return json({ error: "Unable to send the email right now. Please try again." }, 500);
  }
});
