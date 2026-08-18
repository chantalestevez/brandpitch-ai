import React from "react";
import { sentEmails as sentEmailsApi } from "@/lib/brandpitchData";
import { getBrowserTimezone } from "@/lib/timezoneUtils";
import { useAuth } from "@/lib/AuthContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import SentEmailCard from "../components/emails/SentEmailCard";

export default function SentEmails() {
  const queryClient = useQueryClient();
  const timezone = getBrowserTimezone();
  const { user } = useAuth();

  const { data: sentEmails = [], isLoading } = useQuery({
    queryKey: ["sentEmails", user?.id],
    queryFn: sentEmailsApi.list,
    enabled: !!user?.id,
    initialData: [],
  });

  const deleteMutation = useMutation({
    mutationFn: sentEmailsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sentEmails"] });
      toast.success("Record deleted");
    },
  });

  const renameMutation = useMutation({
    mutationFn: ({ id, brand_name }) => sentEmailsApi.update(id, { brand_name }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sentEmails"] });
      toast.success("Brand name updated");
    },
  });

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
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Sent Emails</h1>
        <p className="text-gray-500 mt-1">
          {sentEmails.length > 0
            ? `${sentEmails.length} pitch${sentEmails.length === 1 ? "" : "es"} sent`
            : "Track all brand pitches you've sent."}
        </p>
      </div>

      {sentEmails.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
          <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mb-4">
            <Send className="w-7 h-7 text-gray-300" />
          </div>
          <p className="text-sm text-gray-400 font-medium">No sent pitches yet</p>
          <p className="text-xs text-gray-300 mt-1">Generate an email and send it to start tracking</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sentEmails.map((email, i) => (
            <SentEmailCard
              key={email.id}
              email={email}
              timezone={timezone}
              onRename={(id, brand_name) => renameMutation.mutate({ id, brand_name })}
            />
          ))}
        </div>
      )}
    </div>
  );
}
