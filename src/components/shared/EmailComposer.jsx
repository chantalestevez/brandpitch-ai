import React, { useState, useEffect, useRef, forwardRef, useImperativeHandle } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Paperclip, X, FileText, Image } from "lucide-react";
import { uploadAttachment } from "@/lib/brandpitchData";
import RecipientInput from "./RecipientInput";

const EmailComposer = forwardRef(({ initialSubject, initialBody, initialRecipient, initialAttachments = [], brandName }, ref) => {
  const [subject, setSubject] = useState(initialSubject || "");
  const [body, setBody] = useState(initialBody || "");
  const [recipients, setRecipients] = useState(() => {
    if (!initialRecipient) return [];
    return [initialRecipient].filter(Boolean);
  });
  const [attachments, setAttachments] = useState(initialAttachments || []);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  // Only re-sync when the key props change (e.g. new email generated)
  const prevSubjectRef = React.useRef(initialSubject);
  useEffect(() => {
    if (initialSubject !== prevSubjectRef.current) {
      prevSubjectRef.current = initialSubject;
      setSubject(initialSubject || "");
      setBody(initialBody || "");
      setRecipients(initialRecipient ? [initialRecipient] : []);
      setAttachments(initialAttachments || []);
    }
  }, [initialSubject]);

  useImperativeHandle(ref, () => ({
    getValues: () => ({ subject, body, recipient: recipients[0] || "", recipients, attachments }),
  }));

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setIsUploading(true);
    for (const file of files) {
      const attachment = await uploadAttachment(file);
      setAttachments(prev => [...prev, attachment]);
    }
    setIsUploading(false);
    e.target.value = "";
  };

  const removeAttachment = (index) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const getFileIcon = (type) => {
    if (type?.startsWith("image/")) return <Image className="w-3.5 h-3.5" />;
    return <FileText className="w-3.5 h-3.5" />;
  };

  const formatSize = (bytes) => {
    if (!bytes) return "";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* To */}
      <div className="px-6 py-4 border-b border-gray-50">
        <Label className="text-xs font-medium text-gray-400 uppercase tracking-wider block mb-1.5">To</Label>
        <RecipientInput recipients={recipients} onChange={setRecipients} />
      </div>

      {/* Subject */}
      <div className="px-6 py-4 border-b border-gray-50">
        <Label className="text-xs font-medium text-gray-400 uppercase tracking-wider block mb-1.5">Subject</Label>
        <Input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="h-9 bg-gray-50 border-gray-200 focus:bg-white text-sm font-medium"
        />
      </div>

      {/* Body */}
      <div className="px-6 py-5 border-b border-gray-50">
        <Label className="text-xs font-medium text-gray-400 uppercase tracking-wider block mb-1.5">Body</Label>
        <Textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="min-h-[220px] bg-gray-50 border-gray-200 focus:bg-white text-sm leading-relaxed resize-none"
        />
      </div>

      {/* Attachments */}
      <div className="px-6 py-4">
        <div className="flex items-center justify-between mb-2">
          <Label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Attachments</Label>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="flex items-center gap-1.5 text-xs font-medium text-[#b25ee3] hover:text-[#9b4cc9] transition-colors disabled:opacity-50"
          >
            <Paperclip className="w-3.5 h-3.5" />
            {isUploading ? "Uploading..." : "Attach file"}
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.png,.jpg,.jpeg"
          multiple
          onChange={handleFileChange}
          className="hidden"
        />
        {attachments.length > 0 ? (
          <div className="flex flex-wrap gap-2 mt-2">
            {attachments.map((file, i) => (
              <div key={i} className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-700">
                {getFileIcon(file.type)}
                <span className="max-w-[120px] truncate font-medium">{file.name}</span>
                {file.size && <span className="text-gray-400">{formatSize(file.size)}</span>}
                <button type="button" onClick={() => removeAttachment(i)} className="text-gray-400 hover:text-red-500 transition-colors ml-0.5">
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-gray-300 mt-1">Add a media kit, portfolio, or other files (PDF, PNG, JPG).</p>
        )}
      </div>
    </div>
  );
});

EmailComposer.displayName = "EmailComposer";
export default EmailComposer;
