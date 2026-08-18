import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Sparkles, Loader2 } from "lucide-react";

const tones = [
  { value: "friendly", label: "Friendly", emoji: "😊", desc: "Warm & approachable" },
  { value: "professional", label: "Professional", emoji: "💼", desc: "Polished & formal" },
  { value: "luxury", label: "Luxury / Editorial", emoji: "✨", desc: "High-end & refined" },
];

export default function PitchForm({ onGenerate, isGenerating }) {
  const [brandName, setBrandName] = useState("");
  const [campaignIdea, setCampaignIdea] = useState("");
  const [tone, setTone] = useState("friendly");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!brandName.trim()) return;
    onGenerate({ brandName: brandName.trim(), campaignIdea: campaignIdea.trim(), tone });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="brand" className="text-sm font-medium text-gray-700">Brand Name *</Label>
        <Input
          id="brand"
          value={brandName}
          onChange={(e) => setBrandName(e.target.value)}
          placeholder="e.g., Nike, Glossier, Apple"
          className="h-12 bg-gray-50 border-gray-200 focus:bg-white text-base"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="campaign" className="text-sm font-medium text-gray-700">
          Campaign Idea <span className="text-gray-400">(optional)</span>
        </Label>
        <Textarea
          id="campaign"
          value={campaignIdea}
          onChange={(e) => setCampaignIdea(e.target.value)}
          placeholder="Describe your collaboration idea or leave blank for AI to suggest..."
          className="min-h-[100px] bg-gray-50 border-gray-200 focus:bg-white resize-none"
        />
      </div>

      <div className="space-y-3">
        <Label className="text-sm font-medium text-gray-700">Tone</Label>
        <div className="grid grid-cols-3 gap-3">
          {tones.map((t) => (
            <button
              type="button"
              key={t.value}
              onClick={() => setTone(t.value)}
              className={`p-3 rounded-xl border-2 text-center transition-all duration-200 ${
                tone === t.value
                  ? "border-[#b25ee3] bg-[#f7edfb]"
                  : "border-gray-100 bg-white hover:border-gray-200"
              }`}
            >
              <span className="text-xl block mb-1">{t.emoji}</span>
              <span className="text-sm font-medium block text-gray-800">{t.label}</span>
              <span className="text-[11px] text-gray-400">{t.desc}</span>
            </button>
          ))}
        </div>
      </div>

      <Button
        type="submit"
        disabled={isGenerating || !brandName.trim()}
        className="w-full h-12 bg-[#b25ee3] hover:bg-[#9b4cc9] text-white rounded-xl text-base font-semibold shadow-lg shadow-purple-200/50 transition-all duration-200"
      >
        {isGenerating ? (
          <>
            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
            Generating...
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5 mr-2" />
            Generate Pitch Email
          </>
        )}
      </Button>
    </form>
  );
}