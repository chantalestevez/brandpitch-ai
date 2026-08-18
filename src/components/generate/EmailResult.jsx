import React, { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Copy, RefreshCw, Check, Mail, Send, LayoutTemplate } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import SendEmailModal from "./SendEmailModal";
import EmailComposer from "../shared/EmailComposer";

export default function EmailResult({ subject, body, onRegenerate, onSaveAsTemplate, isRegenerating, brandName, tone, campaignIdea, profile, savedEmailId, composerRef, initialAttachments }) {
  const internalRef = useRef(null);
  const resolvedRef = composerRef || internalRef;
  const [copied, setCopied] = useState(false);
  const [sendModalOpen, setSendModalOpen] = useState(false);
  const [sendData, setSendData] = useState(null);

  const handleCopy = async () => {
    const vals = resolvedRef.current?.getValues();
    const fullEmail = `Subject: ${vals?.subject || subject}\n\n${vals?.body || body}`;
    await navigator.clipboard.writeText(fullEmail);
    setCopied(true);
    toast.success("Email copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenSend = () => {
    const vals = resolvedRef.current?.getValues();
    setSendData({ ...vals, attachments: vals?.attachments || [], recipients: vals?.recipients || [] });
    setSendModalOpen(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-4"
    >
      <div className="flex items-center gap-2 mb-2">
        <Mail className="w-5 h-5 text-[#b25ee3]" />
        <h3 className="font-semibold text-gray-900">Generated Email</h3>
      </div>

      <EmailComposer
        ref={resolvedRef}
        initialSubject={subject}
        initialBody={body}
        initialRecipient=""
        initialAttachments={initialAttachments || []}
        brandName={brandName}
      />

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        <Button onClick={handleCopy} variant="outline" className="h-10 px-5 rounded-xl border-gray-200 hover:bg-gray-50">
          {copied ? <Check className="w-4 h-4 mr-2 text-green-500" /> : <Copy className="w-4 h-4 mr-2" />}
          {copied ? "Copied!" : "Copy Email"}
        </Button>

        <Button onClick={onRegenerate} variant="outline" disabled={isRegenerating} className="h-10 px-5 rounded-xl border-gray-200 hover:bg-gray-50">
          <RefreshCw className={`w-4 h-4 mr-2 ${isRegenerating ? "animate-spin" : ""}`} />
          Regenerate
        </Button>

        <Button
          onClick={() => { const vals = resolvedRef.current?.getValues(); onSaveAsTemplate?.({ subject: vals?.subject, body: vals?.body, attachments: vals?.attachments }); }}
          variant="outline"
          className="h-10 px-5 rounded-xl border-purple-200 text-[#b25ee3] hover:bg-purple-50"
        >
          <LayoutTemplate className="w-4 h-4 mr-2" />
          Save as Template
        </Button>

        <Button onClick={handleOpenSend} className="h-10 px-5 rounded-xl bg-[#b25ee3] hover:bg-[#9b4cc9] text-white shadow-md shadow-purple-200/40">
          <Send className="w-4 h-4 mr-2" />
          Send Email
        </Button>
      </div>

      {sendData && (
        <SendEmailModal
          open={sendModalOpen}
          onClose={() => setSendModalOpen(false)}
          subject={sendData.subject}
          body={sendData.body}
          brandName={brandName}
          tone={tone}
          campaignIdea={campaignIdea}
          profile={profile}
          initialRecipient={sendData.recipient}
          recipients={sendData.recipients}
          attachments={sendData.attachments}
          emailId={savedEmailId}
        />
      )}
    </motion.div>
  );
}