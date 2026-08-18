import React, { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/AuthContext";
import { inboxReplies } from "@/lib/brandpitchData";
import { formatInTimezone, getBrowserTimezone } from "@/lib/timezoneUtils";
import { Button } from "@/components/ui/button";
import { Inbox as InboxIcon, Loader2, Mail, RefreshCw, Search, Send, UserRound } from "lucide-react";
import { toast } from "sonner";

const initials = (reply) => (reply.from_name || reply.from_email || "?").split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();

export default function Inbox() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const timezone = getBrowserTimezone();
  const [selectedId, setSelectedId] = useState(null);
  const [search, setSearch] = useState("");
  const { data: replies = [], isLoading, error } = useQuery({
    queryKey: ["inboxReplies", user?.id],
    queryFn: inboxReplies.list,
    enabled: !!user?.id,
  });
  const sync = useMutation({
    mutationFn: inboxReplies.sync,
    onSuccess: ({ imported }) => {
      queryClient.invalidateQueries({ queryKey: ["inboxReplies"] });
      toast.success(imported ? `${imported} new ${imported === 1 ? "reply" : "replies"} received` : "Inbox is up to date");
    },
    onError: (syncError) => toast.error(syncError.message || "Could not sync Gmail"),
  });
  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return replies;
    return replies.filter((reply) => [reply.from_name, reply.from_email, reply.subject, reply.sent_email?.brand_name]
      .some((value) => value?.toLowerCase().includes(term)));
  }, [replies, search]);
  const selected = filtered.find((reply) => reply.id === selectedId);
  const unread = replies.filter((reply) => !reply.is_read).length;

  useEffect(() => {
    if (!selected || selected.is_read) return;
    inboxReplies.update(selected.id, { is_read: true })
      .then(() => queryClient.invalidateQueries({ queryKey: ["inboxReplies"] }))
      .catch((readError) => toast.error(readError.message || "Could not mark this reply as read"));
  }, [selected?.id, selected?.is_read, queryClient]);

  if (isLoading) return <div className="min-h-[60vh] flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-[#b25ee3]" /></div>;

  return (
    <div className="h-[calc(100vh-64px)] lg:h-screen flex flex-col bg-[#FAFBFC]">
      <header className="bg-white border-b border-gray-100 px-5 md:px-8 py-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5"><h1 className="text-2xl font-bold text-gray-900 tracking-tight">Inbox</h1>{unread > 0 && <span className="rounded-full bg-[#b25ee3] text-white text-xs font-semibold px-2 py-0.5">{unread}</span>}</div>
          <p className="text-sm text-gray-500 mt-1">Replies to your BrandPitch outreach</p>
        </div>
        <Button variant="outline" onClick={() => sync.mutate()} disabled={sync.isPending} className="rounded-xl gap-2 border-gray-200">
          <RefreshCw className={`w-4 h-4 ${sync.isPending ? "animate-spin" : ""}`} />{sync.isPending ? "Checking Gmail…" : "Check for replies"}
        </Button>
      </header>

      {error ? <div className="m-6 p-4 rounded-xl bg-red-50 text-red-700 text-sm">{error.message}</div> : replies.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
          <div className="w-20 h-20 rounded-3xl bg-[#f7edfb] flex items-center justify-center mb-5"><InboxIcon className="w-9 h-9 text-[#b25ee3]" /></div>
          <h2 className="text-lg font-semibold text-gray-900">Your replies will land here</h2>
          <p className="text-sm text-gray-500 max-w-sm mt-2">When a brand responds to a pitch sent through BrandPitch, we’ll connect it to the original outreach and show it in this inbox.</p>
          <Button onClick={() => sync.mutate()} disabled={sync.isPending} className="mt-6 bg-[#b25ee3] hover:bg-[#9d4fce] rounded-xl gap-2"><RefreshCw className={`w-4 h-4 ${sync.isPending ? "animate-spin" : ""}`} />Check Gmail now</Button>
        </div>
      ) : (
        <div className="flex-1 min-h-0 grid md:grid-cols-[360px_minmax(0,1fr)]">
          <section className="bg-white border-r border-gray-100 flex flex-col min-h-0">
            <div className="p-4 border-b border-gray-100"><div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search replies" className="w-full h-10 rounded-xl bg-gray-50 border border-gray-100 pl-9 pr-3 text-sm outline-none focus:border-[#b25ee3] focus:ring-2 focus:ring-[#b25ee3]/10" /></div></div>
            <div className="overflow-y-auto">
              {filtered.length === 0 && <div className="px-5 py-10 text-center"><Search className="mx-auto h-6 w-6 text-gray-300" /><p className="mt-3 text-sm font-medium text-gray-600">No matching replies</p><p className="mt-1 text-xs text-gray-400">Try a sender, subject, or brand name.</p></div>}
              {filtered.map((reply) => <button key={reply.id} onClick={() => setSelectedId(reply.id)} className={`w-full text-left p-4 border-b border-gray-100 transition-colors ${selected?.id === reply.id ? "bg-[#f9f2fc]" : "hover:bg-gray-50"}`}>
                <div className="flex gap-3"><div className="w-10 h-10 shrink-0 rounded-full bg-gradient-to-br from-[#b25ee3] to-[#d29af1] text-white flex items-center justify-center text-xs font-bold">{initials(reply)}</div><div className="min-w-0 flex-1"><div className="flex items-center gap-2"><p className={`truncate text-sm ${reply.is_read ? "font-medium text-gray-700" : "font-bold text-gray-950"}`}>{reply.from_name || reply.from_email}</p>{!reply.is_read && <span className="w-2 h-2 rounded-full bg-[#b25ee3] shrink-0" />}</div><p className="text-sm font-medium text-gray-700 truncate mt-0.5">{reply.subject}</p><p className="text-xs text-gray-400 truncate mt-1">{reply.snippet}</p><p className="text-[11px] text-gray-400 mt-1.5">{formatInTimezone(reply.received_at, timezone)}</p></div></div>
              </button>)}
            </div>
          </section>

          {selected ? <article className="min-w-0 overflow-y-auto p-5 md:p-8 lg:p-10">
            <div className="max-w-3xl mx-auto">
              <div className="mb-7"><div className="flex items-center gap-2 text-xs font-medium text-[#9d4fce] mb-3"><InboxIcon className="w-3.5 h-3.5" />Reply to {selected.sent_email?.brand_name || "your pitch"}</div><h2 className="text-2xl font-bold text-gray-900">{selected.subject}</h2></div>
              <div className="bg-white border border-gray-100 shadow-sm rounded-2xl overflow-hidden">
                <div className="p-5 border-b border-gray-100 flex items-start gap-3"><div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#b25ee3] to-[#d29af1] text-white flex items-center justify-center text-sm font-bold">{initials(selected)}</div><div className="min-w-0"><p className="font-semibold text-gray-900">{selected.from_name || selected.from_email}</p><p className="text-xs text-gray-500 mt-0.5">{selected.from_email}</p><p className="text-xs text-gray-400 mt-1">{formatInTimezone(selected.received_at, timezone)}</p></div></div>
                <div className="p-5 md:p-7 whitespace-pre-wrap text-[15px] leading-7 text-gray-700">{selected.body_text || selected.snippet}</div>
              </div>
              {selected.sent_email && <div className="mt-5 rounded-2xl border border-gray-100 bg-white p-5"><div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3"><Send className="w-3.5 h-3.5" />Original outreach</div><p className="font-semibold text-gray-900">{selected.sent_email.email_subject}</p><div className="flex items-center gap-2 mt-2 text-sm text-gray-500"><Mail className="w-4 h-4" />{selected.sent_email.recipient_email}</div><p className="mt-4 text-sm leading-6 text-gray-500 whitespace-pre-wrap line-clamp-6">{selected.sent_email.email_body}</p></div>}
            </div>
          </article> : <div className="flex items-center justify-center px-6 text-center text-gray-400"><UserRound className="w-5 h-5 mr-2 shrink-0" />{filtered.length ? "Select a reply to read it" : "No reply matches your search"}</div>}
        </div>
      )}
    </div>
  );
}
