import { formatBodyAsHtml } from "@/lib/emailUtils";

export default function EmailBodyDisplay({ body, className = "" }) {
  if (!body) return null;
  const html = formatBodyAsHtml(body);
  return (
    <div
      className={`text-sm text-gray-700 ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}