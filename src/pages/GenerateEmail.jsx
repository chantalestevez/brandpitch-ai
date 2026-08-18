import React, { useState, useEffect } from "react";
import { creatorProfiles, templates } from "@/lib/brandpitchData";
import { supabase } from "@/lib/supabaseClient";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import PitchForm from "../components/generate/PitchForm";
import EmailResult from "../components/generate/EmailResult";
import { AlertCircle, User } from "lucide-react";
import { toast } from "sonner";
import { processEmailBody } from "@/lib/emailUtils";
import { trackEvent } from "@/lib/posthog";
import { useAuth } from "@/lib/AuthContext";

export default function GenerateEmail() {
  const { user } = useAuth();
  const [generatedEmail, setGeneratedEmail] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [lastPitch, setLastPitch] = useState(null);

  // Load template from Templates page if navigated via "Use Template"
  useEffect(() => {
    const raw = sessionStorage.getItem("applyTemplate");
    if (raw) {
      sessionStorage.removeItem("applyTemplate");
      const tpl = JSON.parse(raw);
      setGeneratedEmail({ subject: tpl.subject, body: tpl.body, attachments: tpl.attachments || [] });
      const subjectBrandMatch = tpl.subject?.match(/(?:with|for|to)\s+([A-Z][\w &'-]+)$/i);
      const extractedBrand = subjectBrandMatch ? subjectBrandMatch[1].trim() : "";
      setLastPitch({
        brandName: extractedBrand,
        campaignIdea: tpl.campaign_idea || "",
        tone: tpl.tone || "friendly",
      });
    }
  }, []);

  const { data: profile } = useQuery({
    queryKey: ["creatorProfile", user?.id],
    queryFn: creatorProfiles.get,
    enabled: !!user?.id,
  });


  const generateEmail = async (pitchData) => {
    setLastPitch(pitchData);

    setIsGenerating(true);

    try {
      const generationProfile = profile && {
        first_name: profile.first_name,
        last_name: profile.last_name,
        niche: profile.niche,
        audience_description: profile.audience_description,
        location: profile.location,
        instagram: profile.instagram,
        tiktok: profile.tiktok,
        youtube: profile.youtube,
        twitter: profile.twitter,
        website: profile.website,
      };
      const { data, error } = await supabase.functions.invoke("generate-pitch", {
        body: { pitchData, profile: generationProfile },
      });
      if (error) throw error;
      const processedBody = processEmailBody(data.body, profile);
      setGeneratedEmail({ subject: data.subject, body: processedBody });
      trackEvent("pitch_generated", { brand_name: pitchData.brandName, user_id: profile?.user_id });
    } catch (error) {
      toast.error(error.message || "Unable to generate a pitch right now.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRegenerate = () => {
    if (lastPitch) generateEmail(lastPitch);
  };

  const handleSaveAsTemplate = async ({ subject, body, attachments } = {}) => {
    if (!generatedEmail) return;
    const templateName = `${lastPitch?.brandName || "Brand"} - ${new Date().toLocaleDateString()}`;
    await templates.create({
      name: templateName,
      subject: subject || generatedEmail.subject,
      body: body || generatedEmail.body,
      tone: lastPitch?.tone || "friendly",
      campaign_idea: lastPitch?.campaignIdea || "",
      attachments: attachments || generatedEmail.attachments || [],
    });
    trackEvent("template_created", { brand_name: lastPitch?.brandName });
    toast.success("Template saved! View it in the Templates tab.");
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Generate Pitch</h1>
        <p className="text-gray-500 mt-1">Enter a brand name and let AI craft the perfect outreach email.</p>
      </div>

      {!profile && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm text-amber-800 font-medium">Profile not set up</p>
            <p className="text-sm text-amber-600 mt-0.5">
              <Link to={createPageUrl("Profile")} className="underline font-medium hover:text-amber-700">
                Set up your profile
              </Link>{" "}
              for more personalized results.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left: Form */}
        <div>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <PitchForm onGenerate={generateEmail} isGenerating={isGenerating} />
          </div>
        </div>

        {/* Right: Result */}
        <div>
          {generatedEmail ? (
            <EmailResult
              subject={generatedEmail.subject}
              body={generatedEmail.body}
              onRegenerate={handleRegenerate}
              onSaveAsTemplate={handleSaveAsTemplate}
              isRegenerating={isGenerating}
              brandName={lastPitch?.brandName}
              tone={lastPitch?.tone}
              campaignIdea={lastPitch?.campaignIdea}
              profile={profile}
              initialAttachments={generatedEmail.attachments || []}
            />
          ) : (
            <div className="flex items-center justify-center h-full min-h-[300px] bg-white rounded-2xl border border-dashed border-gray-200">
              <div className="text-center px-6">
                <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto mb-4">
                  <User className="w-7 h-7 text-gray-300" />
                </div>
                <p className="text-sm text-gray-400 font-medium">Your generated email will appear here</p>
                <p className="text-xs text-gray-300 mt-1">Fill in the form and hit generate</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
