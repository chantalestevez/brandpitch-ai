import React from "react";
import { templates as templatesApi } from "@/lib/brandpitchData";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, LayoutTemplate } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import TemplateCard from "@/components/emails/TemplateCard";
import { trackEvent } from "@/lib/posthog";
import { useAuth } from "@/lib/AuthContext";



export default function Templates() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { user } = useAuth();

  const { data: templates = [], isLoading } = useQuery({
    queryKey: ["templates", user?.id],
    queryFn: templatesApi.list,
    enabled: !!user?.id,
    initialData: [],
  });

  const deleteMutation = useMutation({
    mutationFn: templatesApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["templates"] });
      toast.success("Template deleted");
    },
  });

  const handleUse = (template) => {
    sessionStorage.setItem("applyTemplate", JSON.stringify(template));
    trackEvent("template_used", { brand_name: template.name });
    navigate("/GenerateEmail");
    toast.success("Template loaded — customize and send!");
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-[#b25ee3]" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Templates</h1>
        <p className="text-gray-500 mt-1">
          {templates.length > 0
            ? `${templates.length} saved template${templates.length === 1 ? "" : "s"}`
            : "Save reusable pitch formats to speed up your outreach."}
        </p>
      </div>

      {templates.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
          <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mb-4">
            <LayoutTemplate className="w-7 h-7 text-gray-300" />
          </div>
          <p className="text-sm text-gray-400 font-medium">No templates yet</p>
          <p className="text-xs text-gray-300 mt-1">Generate a pitch and click "Save as Template"</p>
        </div>
      ) : (
        <div className="space-y-3">
          {templates.map((template, i) => (
            <TemplateCard
              key={template.id}
              template={template}
              index={i}
              onDelete={(id) => deleteMutation.mutate(id)}
              onUse={handleUse}
            />
          ))}
        </div>
      )}
    </div>
  );
}
