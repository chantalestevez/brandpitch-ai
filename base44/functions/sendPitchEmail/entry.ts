import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

/**
 * Build a MIME multipart email with HTML body and file attachments.
 * Attachments are fetched from their URLs and embedded as base64.
 */
async function buildMimeMessage({ from, to, subject, htmlBody, attachments = [] }) {
  const boundary = `boundary_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const crlf = '\r\n';

  // RFC 2047 encode subject to handle UTF-8 characters properly
  const encodedSubject = `=?UTF-8?B?${btoa(unescape(encodeURIComponent(subject)))}?=`;

  const headers = [
    `From: ${from}`,
    `To: ${to}`,
    `Subject: ${encodedSubject}`,
    `MIME-Version: 1.0`,
    `Content-Type: multipart/mixed; boundary="${boundary}"`,
  ].join(crlf);

  // HTML body part — use base64 to avoid quoted-printable line-splitting issues
  const htmlBodyB64 = btoa(unescape(encodeURIComponent(htmlBody))).match(/.{1,76}/g).join(crlf);
  let parts = [
    `--${boundary}`,
    `Content-Type: text/html; charset="UTF-8"`,
    `Content-Transfer-Encoding: base64`,
    ``,
    htmlBodyB64,
  ].join(crlf);

  // Attachment parts
  for (const att of attachments) {
    if (!att.url) continue;
    try {
      const res = await fetch(att.url);
      if (!res.ok) continue;
      const buffer = await res.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      let binary = '';
      const chunkSize = 8192;
      for (let i = 0; i < bytes.length; i += chunkSize) {
        binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
      }
      const b64 = btoa(binary);
      const mimeType = att.type || 'application/octet-stream';
      const fileName = att.name || 'attachment';

      parts += crlf + [
        `--${boundary}`,
        `Content-Type: ${mimeType}; name="${fileName}"`,
        `Content-Disposition: attachment; filename="${fileName}"`,
        `Content-Transfer-Encoding: base64`,
        ``,
        // Split base64 into 76-char lines (RFC 2045)
        b64.match(/.{1,76}/g).join(crlf),
      ].join(crlf);
    } catch (e) {
      console.warn(`Failed to attach ${att.name}:`, e.message);
    }
  }

  parts += crlf + `--${boundary}--`;

  const raw = headers + crlf + crlf + parts;
  // Gmail requires URL-safe base64 — encode bytes directly to avoid double-encoding
  const bytes = new TextEncoder().encode(raw);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 8192) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}



/**
 * Convert plain-text body to HTML paragraphs.
 */
function textToHtml(text) {
  if (!text) return '';
  return text
    .split(/\n\n+/)
    .map((para) => `<p style="margin:0 0 1em 0;line-height:1.6;">${para.trim().replace(/\n/g, '<br>')}</p>`)
    .join('');
}

/**
 * Build full HTML email document.
 */
function buildHtmlBody(bodyText) {
  const htmlContent = textToHtml(bodyText);
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
</head>
<body style="margin:0;padding:0;background:#ffffff;">
<table width="100%" cellpadding="0" cellspacing="0" role="presentation">
  <tr>
    <td align="center">
      <table width="600" cellpadding="0" cellspacing="0" role="presentation" style="max-width:600px;width:100%;">
        <tr>
          <td style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6;color:#222222;padding:24px 20px;">
            ${htmlContent}
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>`;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    const { to, recipients: recipientsArr, subject, body, fromName, attachments = [], emailId, brandName: rawBrandName, tone, campaignIdea, creatorNiche } = await req.json();
    // Support multi-recipient array or legacy comma-string
    const recipients = recipientsArr?.length ? recipientsArr : to ? to.split(',').map(e => e.trim()).filter(Boolean) : [];
    const toField = recipients.join(', ');

    // Ensure brand_name is never empty — extract from subject as fallback
    let brandName = rawBrandName?.trim();
    if (!brandName && subject) {
      const m = subject.match(/(?:with|for|to)\s+([A-Z][\w &'-]+)$/i);
      if (m) brandName = m[1].trim();
    }
    brandName = brandName || "Unknown Brand";

    if (!recipients.length || !subject || !body) {
      return Response.json({ error: 'Missing required fields: recipients, subject, body' }, { status: 400 });
    }

    // Authenticate user so created_by is set correctly on saved records
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    // Get Gmail access token
    const { accessToken } = await base44.asServiceRole.connectors.getConnection('gmail');

    // Get sender's Gmail address
    const profileRes = await fetch('https://www.googleapis.com/oauth2/v1/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const profileData = await profileRes.json();
    const senderEmail = profileData.email || '';
    const senderName = fromName || profileData.name || 'BrandPitch AI';

    const from = `${senderName} <${senderEmail}>`;
    const htmlBody = buildHtmlBody(body);

    // Build and send MIME message
    const rawMessage = await buildMimeMessage({ from, to: toField, subject, htmlBody, attachments });

    const sendRes = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ raw: rawMessage }),
    });

    if (!sendRes.ok) {
      const err = await sendRes.text();
      console.error('Gmail send error:', err);
      return Response.json({ error: `Gmail send failed: ${err}` }, { status: 500 });
    }

    // Save to SentEmail entity using user-scoped client so created_by is set to the current user
    await base44.entities.SentEmail.create({
      email_id: emailId || '',
      brand_name: brandName || '',
      recipient_email: toField,
      email_subject: subject,
      email_body: body,
      tone: tone || 'friendly',
      creator_name: senderName,
      creator_niche: creatorNiche || '',
      campaign_idea: campaignIdea || '',
      delivery_status: 'sent',
      attachments: attachments || [],
    });

    return Response.json({ success: true, sender: senderEmail });
  } catch (error) {
    console.error('sendPitchEmail error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});