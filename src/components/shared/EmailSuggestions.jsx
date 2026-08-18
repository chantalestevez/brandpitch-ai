import React, { useMemo } from "react";
import { Lightbulb } from "lucide-react";

const PREFIXES = ["partnerships", "collabs", "press", "marketing", "influencer"];

function brandToDomain(brandName) {
  if (!brandName?.trim()) return null;
  const domain = brandName.trim().toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, "");
  return domain ? `${domain}.com` : null;
}

export default function EmailSuggestions({ brandName, onSelect, visible }) {
  const suggestions = useMemo(() => {
    const domain = brandToDomain(brandName);
    if (!domain) return [];
    return PREFIXES.map((prefix) => `${prefix}@${domain}`);
  }, [brandName]);

  if (!visible || !suggestions.length) return null;

  return (
    <div className="absolute left-0 right-0 top-full mt-1 z-50 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
      <div className="flex items-center gap-1.5 px-3 py-2 border-b border-gray-100 bg-gray-50">
        <Lightbulb className="w-3 h-3 text-[#b25ee3]" />
        <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Suggested contacts</span>
      </div>
      {suggestions.map((email) => (
        <button
          key={email}
          type="button"
          onMouseDown={(e) => { e.preventDefault(); onSelect(email); }}
          className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-purple-50 hover:text-[#b25ee3] transition-colors"
        >
          {email}
        </button>
      ))}
    </div>
  );
}