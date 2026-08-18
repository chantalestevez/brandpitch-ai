import React from "react";
import { savedEmails } from "@/lib/brandpitchData";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import EmailCard from "../components/emails/EmailCard";
import { Loader2, Inbox } from "lucide-react";
import { toast } from "sonner";

export default function SavedEmails() {
  const queryClient = useQueryClient();

  const { data: emails, isLoading } = useQuery({
    queryKey: ["savedEmails"],
    queryFn: savedEmails.list,
    initialData: [],
  });

  const deleteMutation = useMutation({
    mutationFn: savedEmails.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["savedEmails"] });
      toast.success("Email deleted");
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
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Saved Emails</h1>
        <p className="text-gray-500 mt-1">
          {emails.length > 0
            ? `${emails.length} saved pitch${emails.length === 1 ? "" : "es"}`
            : "Your saved brand pitches will appear here."}
        </p>
      </div>

      {emails.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
          <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mb-4">
            <Inbox className="w-7 h-7 text-gray-300" />
          </div>
          <p className="text-sm text-gray-400 font-medium">No saved emails yet</p>
          <p className="text-xs text-gray-300 mt-1">Generate a pitch and save it to see it here</p>
        </div>
      ) : (
        <div className="space-y-3">
          {emails.map((email, i) => (
            <EmailCard
              key={email.id}
              email={email}
              index={i}
              onDelete={(id) => deleteMutation.mutate(id)}
              onUpdate={() => queryClient.invalidateQueries({ queryKey: ["savedEmails"] })}
            />
          ))}
        </div>
      )}
    </div>
  );
}
