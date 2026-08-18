import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/AuthContext";
import { creatorProfiles } from "@/lib/brandpitchData";
import ProfileForm from "../components/profile/ProfileForm";
import { Loader2 } from "lucide-react";

export default function Profile() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const { data: profileData, isLoading } = useQuery({
    queryKey: ["creatorProfile", user?.id],
    queryFn: creatorProfiles.get,
    enabled: !!user?.id,
  });
  const profile = profileData || null;

  const saveMutation = useMutation({
    mutationFn: async (formData) => {
      return creatorProfiles.save(formData, profile?.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["creatorProfile"] });
    },
  });

  const handleSave = async (formData) => {
    await saveMutation.mutateAsync(formData);
  };

  if (!user) return null;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-[#FF6B35]" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Creator Profile</h1>
        <p className="text-gray-500 mt-1">
          This information helps AI craft better, more personalized brand pitches.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8">
        <ProfileForm key={profile?.id || 'new'} profile={profile} onSave={handleSave} />
      </div>
    </div>
  );
}
