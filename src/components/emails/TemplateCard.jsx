import React, { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Trash2, ChevronDown, ChevronUp, Pencil, Check, X, ArrowRight, Save } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { templates } from "@/lib/brandpitchData";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import EmailComposer from "../shared/EmailComposer";

const toneColors = {
  friendly: "bg-emerald-50 text-emerald-700 border-emerald-200",
  professional: "bg-blue-50 text-blue-700 border-blue-200",
  luxury: "bg-purple-50 text-purple-700 border-purple-200",
};

export default function TemplateCard({ template, index, onDelete, onUse }) {
  const queryClient = useQueryClient();
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(template.name);
  const composerRef = useRef(null);

  const renameMutation = useMutation({
    mutationFn: (newName) => templates.update(template.id, { name: newName }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["templates"] });
      setEditing(false);
      toast.success("Template renamed");
    },
  });

  const saveMutation = useMutation({
    mutationFn: (data) => templates.update(template.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["templates"] });
      toast.success("Template saved");
    },
  });

  const handleSave = () => {
    const vals = composerRef.current?.getValues();
    if (!vals) return;
    saveMutation.mutate({
      subject: vals.subject,
      body: vals.body,
      attachments: vals.attachments || [],
    });
  };

  const handleUse = (e) => {
    e.stopPropagation();
    const vals = composerRef.current?.getValues();
    onUse({
      ...template,
      subject: vals?.subject ?? template.subject,
      body: vals?.body ?? template.body,
      attachments: vals?.attachments ?? [],
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
    >
      <div className="bg-white rounded-2xl border border-gray-100 hover:border-gray-200 hover:shadow-sm transition-all duration-200">
        {/* Header row */}
        <div className="p-5 cursor-pointer" onClick={() => setExpanded(!expanded)}>
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                {editing ? (
                  <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                    <Input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="h-7 text-sm w-48"
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === "Enter") renameMutation.mutate(name);
                        if (e.key === "Escape") { setEditing(false); setName(template.name); }
                      }}
                    />
                    <button onClick={() => renameMutation.mutate(name)} className="p-0.5 text-green-500 hover:text-green-600">
                      <Check className="w-4 h-4" />
                    </button>
                    <button onClick={() => { setEditing(false); setName(template.name); }} className="p-0.5 text-gray-400 hover:text-gray-600">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    <h3 className="font-semibold text-gray-900">{name}</h3>
                    <button
                      onClick={(e) => { e.stopPropagation(); setEditing(true); }}
                      className="p-0.5 text-gray-300 hover:text-gray-500 transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
                {template.tone && (
                  <Badge variant="secondary" className={`text-[10px] border ${toneColors[template.tone] || toneColors.friendly}`}>
                    {template.tone}
                  </Badge>
                )}
              </div>

              <p className="text-sm text-gray-600 font-medium truncate">{template.subject}</p>

              <p className="text-xs text-gray-400 mt-1.5">
                {template.created_date ? format(new Date(template.created_date), "MMM d, yyyy · h:mm a") : ""}
              </p>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-gray-400 hover:text-red-500"
                onClick={(e) => { e.stopPropagation(); onDelete(template.id); }}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
              {expanded
                ? <ChevronUp className="w-4 h-4 text-gray-400" />
                : <ChevronDown className="w-4 h-4 text-gray-400" />}
            </div>
          </div>
        </div>

        {/* Expanded — editable composer */}
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            transition={{ duration: 0.2 }}
            className="px-5 pb-5 border-t border-gray-50 pt-4 space-y-4"
          >
            <EmailComposer
              ref={composerRef}
              initialSubject={template.subject}
              initialBody={template.body}
              initialRecipient=""
              initialAttachments={template.attachments || []}
            />

            <div className="flex gap-3">
              <Button
                onClick={handleSave}
                disabled={saveMutation.isPending}
                variant="outline"
                className="flex-1 h-9 rounded-xl border-gray-200 text-gray-700 hover:bg-gray-50 text-sm"
              >
                <Save className="w-4 h-4 mr-2" />
                {saveMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
              <Button
                onClick={handleUse}
                className="flex-1 h-9 rounded-xl bg-[#b25ee3] hover:bg-[#9b4cc9] text-white text-sm"
              >
                Use Template
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
