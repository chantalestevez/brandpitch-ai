import React, { useState, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Copy, Trash2, Check, ChevronDown, ChevronUp, Send, Save, Paperclip } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { savedEmails } from "@/lib/brandpitchData";
import EmailComposer from "../shared/EmailComposer";
import SendEmailModal from "../generate/SendEmailModal";

const toneColors = {
  friendly: "bg-emerald-50 text-emerald-700 border-emerald-200",
  professional: "bg-blue-50 text-blue-700 border-blue-200",
  luxury: "bg-purple-50 text-purple-700 border-purple-200",
};

export default function EmailCard({ email, onDelete, onUpdate, index }) {
  const composerRef = useRef(null);
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [sendModalOpen, setSendModalOpen] = useState(false);
  const [sendData, setSendData] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleCopy = async (e) => {
    e.stopPropagation();
    const fullEmail = `Subject: ${email.email_subject}\n\n${email.email_body}`;
    await navigator.clipboard.writeText(fullEmail);
    setCopied(true);
    toast.success("Email copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    onDelete(email.id);
  };

  const handleSave = async (e) => {
    e.stopPropagation();
    const vals = composerRef.current?.getValues();
    if (!vals) return;
    setIsSaving(true);
    await savedEmails.update(email.id, {
      email_subject: vals.subject,
      email_body: vals.body,
      recipient_email: vals.recipient,
      attachments: vals.attachments || [],
    });
    toast.success("Email updated!");
    if (onUpdate) onUpdate();
    setIsSaving(false);
  };

  const handleOpenSend = (e) => {
    e.stopPropagation();
    const vals = composerRef.current?.getValues();
    setSendData(vals || { subject: email.email_subject, body: email.email_body, recipient: email.recipient_email || "", attachments: [] });
    setSendModalOpen(true);
  };

  const handleToggle = () => setExpanded(!expanded);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <Card className="overflow-hidden border-gray-100 hover:border-gray-200 transition-all duration-200">
        {/* Header row */}
        <div className="p-5 cursor-pointer" onClick={handleToggle}>
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <h3 className="font-semibold text-gray-900 truncate">{email.brand_name}</h3>
                <Badge variant="secondary" className={`text-[10px] border ${toneColors[email.tone] || toneColors.friendly}`}>
                  {email.tone || "friendly"}
                </Badge>
                {email.attachments?.length > 0 && (
                  <Badge variant="secondary" className="text-[10px] border bg-gray-50 text-gray-600 border-gray-200 flex items-center gap-1">
                    <Paperclip className="w-2.5 h-2.5" />
                    {email.attachments.length}
                  </Badge>
                )}
              </div>
              <p className="text-sm text-gray-500 truncate">{email.email_subject}</p>
              <p className="text-xs text-gray-400 mt-1">
                {email.created_date ? format(new Date(email.created_date), "MMM d, yyyy · h:mm a") : ""}
              </p>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-gray-600" onClick={handleCopy} title="Copy">
                {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-red-500" onClick={handleDelete} title="Delete">
                <Trash2 className="w-4 h-4" />
              </Button>
              {expanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
            </div>
          </div>
        </div>

        {/* Expanded composer */}
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            transition={{ duration: 0.2 }}
            className="px-5 pb-5 border-t border-gray-50 pt-4"
          >
            <EmailComposer
              ref={composerRef}
              initialSubject={email.email_subject}
              initialBody={email.email_body}
              initialRecipient={email.recipient_email || ""}
              initialAttachments={email.attachments || []}
            />

            <div className="flex flex-wrap gap-3 mt-4">
              <Button
                onClick={handleSave}
                disabled={isSaving}
                className="h-9 px-4 rounded-xl bg-[#0F1B2D] hover:bg-[#1A2B42] text-white text-sm"
              >
                <Save className="w-4 h-4 mr-2" />
                {isSaving ? "Saving..." : "Save Changes"}
              </Button>

              <Button
                onClick={handleOpenSend}
                className="h-9 px-4 rounded-xl bg-[#b25ee3] hover:bg-[#9b4cc9] text-white shadow-md shadow-purple-200/40 text-sm"
              >
                <Send className="w-4 h-4 mr-2" />
                Send Email
              </Button>
            </div>
          </motion.div>
        )}
      </Card>

      {sendData && (
        <SendEmailModal
          open={sendModalOpen}
          onClose={() => setSendModalOpen(false)}
          subject={sendData.subject}
          body={sendData.body}
          brandName={email.brand_name}
          tone={email.tone}
          campaignIdea={email.campaign_idea}
          profile={{ name: email.creator_name, niche: email.creator_niche }}
          initialRecipient={sendData.recipient}
          attachments={sendData.attachments}
          emailId={email.id}
        />
      )}
    </motion.div>
  );
}
