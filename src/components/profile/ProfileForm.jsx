import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Save, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function ProfileForm({ profile, onSave }) {
  const [form, setForm] = useState({
    first_name: profile?.first_name || (profile?.name?.split(" ")[0] || ""),
    last_name: profile?.last_name || (profile?.name?.split(" ").slice(1).join(" ") || ""),
    niche: profile?.niche || "",
    audience_description: profile?.audience_description || "",
    location: profile?.location || "",
    contact_email: profile?.contact_email || "",
    phone: profile?.phone || "",
    instagram: profile?.instagram || "",
    tiktok: profile?.tiktok || "",
    youtube: profile?.youtube || "",
    twitter: profile?.twitter || "",
    website: profile?.website || "",
    signature: profile?.signature || "",
  });
  const [saving, setSaving] = useState(false);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.first_name || !form.niche) {
      toast.error("First name and niche are required");
      return;
    }
    setSaving(true);
    await onSave(form);
    setSaving(false);
    toast.success("Profile saved successfully!");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="space-y-6">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Basic Info</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <Label htmlFor="first_name" className="text-sm font-medium text-gray-700">First Name *</Label>
            <Input
              id="first_name"
              value={form.first_name}
              onChange={(e) => handleChange("first_name", e.target.value)}
              placeholder="First name"
              className="h-11 bg-gray-50 border-gray-200 focus:bg-white"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="last_name" className="text-sm font-medium text-gray-700">Last Name</Label>
            <Input
              id="last_name"
              value={form.last_name}
              onChange={(e) => handleChange("last_name", e.target.value)}
              placeholder="Last name"
              className="h-11 bg-gray-50 border-gray-200 focus:bg-white"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="niche" className="text-sm font-medium text-gray-700">Niche *</Label>
            <Input
              id="niche"
              value={form.niche}
              onChange={(e) => handleChange("niche", e.target.value)}
              placeholder="e.g., Fitness, Beauty, Tech"
              className="h-11 bg-gray-50 border-gray-200 focus:bg-white"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="location" className="text-sm font-medium text-gray-700">Location</Label>
            <Input
              id="location"
              value={form.location}
              onChange={(e) => handleChange("location", e.target.value)}
              placeholder="City, Country"
              className="h-11 bg-gray-50 border-gray-200 focus:bg-white"
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="audience" className="text-sm font-medium text-gray-700">Audience Description</Label>
          <Textarea
            id="audience"
            value={form.audience_description}
            onChange={(e) => handleChange("audience_description", e.target.value)}
            placeholder="Describe your audience (age, interests, demographics...)"
            className="min-h-[100px] bg-gray-50 border-gray-200 focus:bg-white resize-none"
          />
        </div>
      </div>

      <div className="space-y-6">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Contact</h3>
        <p className="text-xs text-gray-400 -mt-4">Used in email signatures and to replace placeholders like [Your Name], [Contact Information].</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">Contact Email</Label>
            <Input
              type="email"
              value={form.contact_email}
              onChange={(e) => handleChange("contact_email", e.target.value)}
              placeholder="you@email.com"
              className="h-11 bg-gray-50 border-gray-200 focus:bg-white"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">Phone (optional)</Label>
            <Input
              value={form.phone}
              onChange={(e) => handleChange("phone", e.target.value)}
              placeholder="+1 555 000 0000"
              className="h-11 bg-gray-50 border-gray-200 focus:bg-white"
            />
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Social Links</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">Instagram</Label>
            <Input
              value={form.instagram}
              onChange={(e) => handleChange("instagram", e.target.value)}
              placeholder="@yourhandle"
              className="h-11 bg-gray-50 border-gray-200 focus:bg-white"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">TikTok</Label>
            <Input
              value={form.tiktok}
              onChange={(e) => handleChange("tiktok", e.target.value)}
              placeholder="@yourhandle"
              className="h-11 bg-gray-50 border-gray-200 focus:bg-white"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">YouTube</Label>
            <Input
              value={form.youtube}
              onChange={(e) => handleChange("youtube", e.target.value)}
              placeholder="Channel URL"
              className="h-11 bg-gray-50 border-gray-200 focus:bg-white"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">Twitter / X</Label>
            <Input
              value={form.twitter}
              onChange={(e) => handleChange("twitter", e.target.value)}
              placeholder="@yourhandle"
              className="h-11 bg-gray-50 border-gray-200 focus:bg-white"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">Website</Label>
            <Input
              value={form.website}
              onChange={(e) => handleChange("website", e.target.value)}
              placeholder="https://yoursite.com"
              className="h-11 bg-gray-50 border-gray-200 focus:bg-white"
            />
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Email Signature</h3>
        <p className="text-xs text-gray-400 -mt-4">This will be automatically appended to the bottom of every outreach email you generate.</p>
        <div className="space-y-2">
          <Textarea
            value={form.signature}
            onChange={(e) => handleChange("signature", e.target.value)}
            placeholder={`e.g.\nJane Doe\nFitness & Lifestyle Creator\n@janedoe | jane@email.com`}
            className="min-h-[120px] bg-gray-50 border-gray-200 focus:bg-white resize-none font-mono text-sm"
          />
        </div>
      </div>

      <div className="p-4 rounded-xl border border-dashed border-gray-200 bg-gray-50 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gray-200 flex items-center justify-center shrink-0">
          <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
        </div>
        <div>
          <p className="text-sm font-medium text-gray-500">Connect Email Account</p>
          <p className="text-xs text-gray-400">Gmail / SMTP integration — Coming Soon</p>
        </div>
      </div>

      <div className="pt-4">
        <Button
          type="submit"
          disabled={saving}
          className="h-11 px-8 bg-[#b25ee3] hover:bg-[#9b4cc9] text-white rounded-xl shadow-lg shadow-purple-200/50"
        >
          {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          Save Profile
        </Button>
      </div>
    </form>
  );
}