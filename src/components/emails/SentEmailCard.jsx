import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trash2, Mail, ChevronDown, ChevronUp, Paperclip, Download, Pencil, Check, X } from "lucide-react";
import { formatInTimezone } from "@/lib/timezoneUtils";
import { motion } from "framer-motion";
import EmailBodyDisplay from "../shared/EmailBodyDisplay";
import { resolveAttachmentUrl } from "@/lib/brandpitchData";
import { toast } from "sonner";

const toneColors = {
  friendly: "bg-emerald-50 text-emerald-700 border-emerald-200",
  professional: "bg-blue-50 text-blue-700 border-blue-200",
  luxury: "bg-purple-50 text-purple-700 border-purple-200",
};

function extractBrandName(email) {
  if (email.brand_name?.trim()) return email.brand_name.trim();
  if (email.email_subject) {
    const match = email.email_subject.match(/(?:with|for|to|\|)\s+([A-Z][\w &'-]+)$/i);
    if (match) return match[1].trim();
  }
  return "Unknown Brand";
}

export default function SentEmailCard({ email, index, onDelete, onRename, timezone }) {
  const [expanded, setExpanded] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState("");
  const [downloadingIndex, setDownloadingIndex] = useState(null);
  const brandName = extractBrandName(email);

  const startEdit = (e) => {
    e.stopPropagation();
    setNameValue(brandName);
    setEditingName(true);
  };

  const confirmEdit = (e) => {
    e?.stopPropagation();
    if (nameValue.trim()) onRename(email.id, nameValue.trim());
    setEditingName(false);
  };

  const cancelEdit = (e) => {
    e?.stopPropagation();
    setEditingName(false);
  };

  const downloadAttachment = async (file, index) => {
    setDownloadingIndex(index);
    try {
      const url = await resolveAttachmentUrl(file, { download: true });
      if (!url) throw new Error("This attachment is unavailable.");

      const link = document.createElement("a");
      link.href = url;
      link.download = file.name || "attachment";
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      toast.error(error.message || "Could not open this attachment. Please try again.");
    } finally {
      setDownloadingIndex(null);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
    >
      <div className="bg-white rounded-2xl border border-gray-100 hover:border-gray-200 hover:shadow-sm transition-all duration-200">
        {/* Header row */}
        <div
          className="p-5 cursor-pointer"
          onClick={() => setExpanded(!expanded)}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                {editingName ? (
                  <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                    <input
                      autoFocus
                      value={nameValue}
                      onChange={(e) => setNameValue(e.target.value)}
                      onKeyDown={(e) => { if (e.key === "Enter") confirmEdit(); if (e.key === "Escape") cancelEdit(); }}
                      className="h-7 px-2 text-sm font-semibold border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#b25ee3] w-44"
                    />
                    <button onClick={confirmEdit} className="p-0.5 text-green-500 hover:text-green-600"><Check className="w-4 h-4" /></button>
                    <button onClick={cancelEdit} className="p-0.5 text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>
                  </div>
                ) : (
                  <>
                    <h3 className="font-semibold text-gray-900">{brandName}</h3>
                    <button onClick={startEdit} className="p-0.5 text-gray-300 hover:text-gray-500 transition-colors"><Pencil className="w-3.5 h-3.5" /></button>
                  </>
                )}
                <Badge variant="secondary" className={`text-[10px] border ${toneColors[email.tone] || toneColors.friendly}`}>
                  {email.tone || "friendly"}
                </Badge>
                {email.attachments?.length > 0 && (
                  <Badge variant="secondary" className="text-[10px] border bg-gray-50 text-gray-600 border-gray-200 flex items-center gap-1">
                    <Paperclip className="w-2.5 h-2.5" />
                    {email.attachments.length} file{email.attachments.length > 1 ? "s" : ""}
                  </Badge>
                )}
              </div>

              <div className="flex items-center gap-1.5 mb-1">
                <Mail className="w-3.5 h-3.5 text-gray-400" />
                <p className="text-sm text-gray-500 truncate">{email.recipient_email}</p>
              </div>

              <p className="text-sm text-gray-600 font-medium truncate">{email.email_subject}</p>

              <p className="text-xs text-gray-400 mt-1.5">
                {email.created_date ? formatInTimezone(email.created_date, timezone) : ""}
              </p>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-gray-400 hover:text-red-500"
                onClick={(e) => { e.stopPropagation(); onDelete(email.id); }}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
              {expanded
                ? <ChevronUp className="w-4 h-4 text-gray-400" />
                : <ChevronDown className="w-4 h-4 text-gray-400" />}
            </div>
          </div>
        </div>

        {/* Expanded view — read-only */}
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            transition={{ duration: 0.2 }}
            className="px-5 pb-5 border-t border-gray-50 pt-4 space-y-4"
          >
            {/* Read-only fields */}
            <div className="space-y-3">
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">To</p>
                <p className="text-sm text-gray-700 bg-gray-50 rounded-lg px-3 py-2">{email.recipient_email}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">Subject</p>
                <p className="text-sm text-gray-700 font-medium bg-gray-50 rounded-lg px-3 py-2">{email.email_subject}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">Body</p>
                <div className="bg-gray-50 rounded-lg px-4 py-3">
                  <EmailBodyDisplay body={email.email_body} />
                </div>
              </div>
            </div>

            {/* Attachments */}
            {email.attachments?.length > 0 && (
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Attachments</p>
                <div className="flex flex-wrap gap-2">
                  {email.attachments.map((file, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => downloadAttachment(file, i)}
                      disabled={downloadingIndex === i}
                      className="flex cursor-pointer items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs text-gray-700 transition-colors hover:border-[#b25ee3] hover:text-[#b25ee3] disabled:cursor-wait"
                    >
                      <Download className="w-3 h-3" />
                      <span className="max-w-[160px] truncate font-medium">{downloadingIndex === i ? "Opening…" : file.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
