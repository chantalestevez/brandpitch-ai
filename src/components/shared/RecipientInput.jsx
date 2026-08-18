import React, { useState, useRef } from "react";
import { X } from "lucide-react";

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export default function RecipientInput({ recipients, onChange }) {
  const [inputValue, setInputValue] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  const addEmail = (raw) => {
    const email = raw.trim().toLowerCase();
    if (!email) return;
    if (!isValidEmail(email)) {
      setError(`"${email}" is not a valid email address.`);
      return;
    }
    if (recipients.includes(email)) {
      setError(`"${email}" is already added.`);
      return;
    }
    if (recipients.length >= 50) {
      setError("Maximum 50 recipients allowed.");
      return;
    }
    setError("");
    onChange([...recipients, email]);
  };

  const handleKeyDown = (e) => {
    if (["Enter", ",", ";"].includes(e.key)) {
      e.preventDefault();
      addEmail(inputValue);
      setInputValue("");
    } else if (e.key === "Backspace" && !inputValue && recipients.length > 0) {
      onChange(recipients.slice(0, -1));
      setError("");
    }
  };

  const handleChange = (e) => {
    const val = e.target.value;
    // Handle paste with multiple emails separated by comma/semicolon/space/newline
    if (/[,;\n]/.test(val)) {
      const parts = val.split(/[,;\n]+/);
      parts.slice(0, -1).forEach((p) => addEmail(p));
      setInputValue(parts[parts.length - 1]);
    } else {
      setInputValue(val);
      if (error) setError("");
    }
  };

  const removeRecipient = (email) => {
    onChange(recipients.filter((r) => r !== email));
    setError("");
  };

  return (
    <div>
      <div
        className="min-h-[42px] flex flex-wrap gap-1.5 items-center px-3 py-2 bg-gray-50 border border-gray-200 rounded-md cursor-text focus-within:ring-1 focus-within:ring-ring focus-within:bg-white transition-colors"
        onClick={() => inputRef.current?.focus()}
      >
        {recipients.map((email) => (
          <span
            key={email}
            className="flex items-center gap-1 px-2 py-0.5 bg-[#f7edfb] border border-[#d8a8f0] text-[#7c3aaa] rounded-full text-xs font-medium"
          >
            {email}
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); removeRecipient(email); }}
              className="hover:text-red-500 transition-colors ml-0.5"
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          value={inputValue}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onBlur={() => { if (inputValue.trim()) { addEmail(inputValue); setInputValue(""); } }}
          placeholder={recipients.length === 0 ? "Add recipient emails…" : ""}
          className="flex-1 min-w-[180px] bg-transparent text-sm outline-none placeholder:text-gray-400"
        />
      </div>
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
      {recipients.length > 0 && (
        <p className="text-xs text-gray-400 mt-1">{recipients.length} recipient{recipients.length > 1 ? "s" : ""} added</p>
      )}
    </div>
  );
}