import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { AlertCircle, Mail, Send, Loader2, Paperclip, CheckCircle2, Download } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabaseClient";
import { trackEvent } from "@/lib/posthog";

export default function SendEmailModal({
  open,
  onClose,
  subject,
  body,
  brandName,
  tone,
  campaignIdea,
  profile,
  initialRecipient,
  recipients: initialRecipients,
  attachments = [],
  emailId,
}) {
  const [isSending, setIsSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [senderEmail, setSenderEmail] = useState(null);

  useEffect(() => {
    if (open) setSent(false);
  }, [open]);

  // Support both multi-recipient array and legacy single recipient
  const recipients = initialRecipients?.length
    ? initialRecipients
    : initialRecipient?.trim()
    ? [initialRecipient.trim()]
    : [];
  const recipient = recipients[0] || "";

  const handleSend = async () => {
    if (!recipients.length) {
      toast.error("Please add at least one recipient email address.");
      return;
    }
    setIsSending(true);

    try {
      const { data, error } = await supabase.functions.invoke("send-pitch-email", {
        body: {
          recipients,
          subject,
          body,
          fromName: profile?.name || "",
          attachments: attachments || [],
          emailId: emailId || "",
          brandName: brandName || "",
          tone: tone || "friendly",
          campaignIdea: campaignIdea || "",
          creatorNiche: profile?.niche || "",
        },
      });
      if (error) {
        // Supabase wraps non-2xx responses in FunctionsHttpError. Surface the
        // server's safe, user-facing explanation instead of its generic message.
        let message = error.message;
        const response = error.context;
        if (response && typeof response.json === "function") {
          try {
            const responseBody = await response.clone().json();
            if (typeof responseBody?.error === "string") message = responseBody.error;
          } catch {
            // Keep Supabase's original message if the response isn't JSON.
          }
        }
        throw new Error(message);
      }
      setSenderEmail(data?.sender || null);
      setSent(true);
      trackEvent("pitch_sent", { brand_name: brandName, timestamp: new Date().toISOString() });
    } catch (error) {
      toast.error(error.message || "Unable to send the email.");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="w-full max-w-lg mx-auto rounded-2xl p-0 overflow-hidden max-h-[90vh] flex flex-col">
        <div className="p-6 overflow-y-auto flex-1">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Mail className="w-5 h-5 text-[#b25ee3]" />
              Send Pitch Email
            </DialogTitle>
            <DialogDescription className="text-gray-500 text-sm mt-1">
              Sent through the BrandPitch AI mailbox with proper formatting and attachments.
            </DialogDescription>
          </DialogHeader>

          {sent ? (
            <div className="mt-6 flex flex-col items-center gap-3 py-4">
              <div className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7 text-green-500" />
              </div>
              <p className="font-semibold text-gray-900">Email sent successfully!</p>
              <p className="text-sm text-gray-500 text-center">
                Your pitch to <strong>{brandName}</strong> was delivered to{" "}
                {recipients.length === 1
                  ? <strong>{recipients[0]}</strong>
                  : <strong>{recipients.length} recipients</strong>
                }.
              </p>
              {senderEmail && (
                <p className="text-xs text-gray-400 text-center">
                  Sent from <strong>{senderEmail}</strong>
                </p>
              )}
              <Button onClick={onClose} className="mt-2 w-full h-11 rounded-xl bg-[#b25ee3] hover:bg-[#9b4cc9] text-white">
                Done
              </Button>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {/* Summary */}
              <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm">
                <div className="flex gap-2">
                  <span className="text-gray-400 w-16 shrink-0">To</span>
                  <span className="font-medium text-gray-800 break-all">
                    {recipients.length === 0
                      ? <span className="text-red-400 italic">No recipient set</span>
                      : recipients.length === 1
                      ? recipients[0]
                      : <span>{recipients.length} recipients: {recipients.join(", ")}</span>
                    }
                  </span>
                </div>
                <div className="flex gap-2">
                  <span className="text-gray-400 w-16 shrink-0">Subject</span>
                  <span className="font-medium text-gray-800">{subject}</span>
                </div>
              </div>

              {/* Attachments preview */}
              {attachments?.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                    <Paperclip className="w-3 h-3" /> Attachments ({attachments.length})
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {attachments.map((file, i) => (
                      <a
                        key={i}
                        href={file.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs text-gray-700 hover:border-[#b25ee3] hover:text-[#b25ee3] transition-colors"
                      >
                        <Download className="w-3 h-3" />
                        <span className="max-w-[140px] truncate font-medium">{file.name}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {!recipients.length && (
                <div className="flex items-start gap-3 bg-red-50 border border-red-100 rounded-xl p-3">
                  <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <p className="text-xs text-red-700">
                    No recipient address found. Go back and add at least one recipient before sending.
                  </p>
                </div>
              )}

              <div className="flex items-start gap-3 bg-green-50 border border-green-100 rounded-xl p-3">
                <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                <p className="text-xs text-green-700 leading-relaxed">
                  Your email will be sent from the dedicated <strong>BrandPitch AI mailbox</strong> with proper HTML formatting and real file attachments.
                </p>
              </div>

              <div className="flex gap-3 pt-1">
                <Button variant="outline" onClick={onClose} className="flex-1 h-11 rounded-xl border-gray-200">
                  Cancel
                </Button>
                <Button
                  onClick={handleSend}
                  disabled={isSending || !recipients.length}
                  className="flex-1 h-11 rounded-xl bg-[#b25ee3] hover:bg-[#9b4cc9] text-white shadow-lg shadow-purple-200/40"
                >
                  {isSending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
                  {isSending ? "Sending..." : "Send via Gmail"}
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
