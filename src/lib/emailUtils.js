export function getProfileFullName(profile) {
  if (!profile) return "";
  if (profile.first_name || profile.last_name) {
    return [profile.first_name, profile.last_name].filter(Boolean).join(" ");
  }
  return profile.name || "";
}

/**
 * Strip any AI-generated sign-off / closing block from the end of the email body.
 * Removes lines like "Best regards", "Sincerely", etc. and any name line that follows.
 */
export function stripAiSignoff(body) {
  if (!body) return body;
  const signoffPatterns = [
    /\n+\s*(best regards|warm regards|kind regards|sincerely|cheers|yours truly|thank you|thanks)[^\n]*(\n[^\n]*)?$/i,
    /\n+\s*(best,|regards,|cheers,|thanks,|sincerely,)[^\n]*(\n[^\n]*)?$/i,
  ];
  let result = body.trimEnd();
  for (const pattern of signoffPatterns) {
    result = result.replace(pattern, "").trimEnd();
  }
  return result;
}

/**
 * Replace common placeholder strings in generated email body with real values.
 */
export function replacePlaceholders(body, profile) {
  if (!body) return body;
  let result = body;
  const fullName = profile ? getProfileFullName(profile) : "";
  result = result.replace(/\[Your Name\]/gi, fullName);
  result = result.replace(/\[Your Contact Information\]/gi, fullName);
  result = result.replace(/\[Contact Information\]/gi, fullName);
  result = result.replace(/\[Social Media Links?\]/gi, "");
  result = result.replace(/\[Your Email\]/gi, profile?.contact_email || "");
  result = result.replace(/\[Your Phone\]/gi, profile?.phone || "");
  return result;
}

/**
 * Append the user's custom signature to the bottom of the email body.
 * Only appends if a signature is set and not already present.
 */
export function appendSignature(body, profile) {
  if (!profile?.signature?.trim()) return body;
  const sig = profile.signature.trim();
  if (body.includes(sig)) return body;
  return `${body}\n\n--\n${sig}`;
}

/**
 * Full post-processing: replace placeholders + strip AI sign-off + append profile signature.
 */
export function processEmailBody(body, profile) {
  let result = replacePlaceholders(body, profile);
  result = stripAiSignoff(result);
  result = appendSignature(result, profile);
  return result;
}

/**
 * Convert plain-text email body to HTML paragraphs for display.
 */
export function formatBodyAsHtml(text) {
  if (!text) return "";
  return text
    .split(/\n\n+/)
    .map((para) => `<p style="margin:0 0 1em 0;line-height:1.6;">${para.trim().replace(/\n/g, "<br>")}</p>`)
    .join("");
}

/**
 * Build full HTML email document from plain-text body.
 */
export function buildHtmlEmail(bodyText) {
  const htmlContent = formatBodyAsHtml(bodyText);
  return `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"></head>
<body style="font-family:Arial,sans-serif;font-size:15px;color:#222;max-width:600px;margin:0 auto;padding:20px 0;">
${htmlContent}
</body>
</html>`;
}