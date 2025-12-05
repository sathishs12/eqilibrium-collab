"use client";

import { useState, useRef, useEffect } from "react";

interface CommentPopupProps {
  onConfirm: (comment: string) => void;
  onCancel: () => void; // This will trigger "Add without comment"
}

export default function CommentPopup({ onConfirm, onCancel }: CommentPopupProps) {
  const [comment, setComment] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-focus the textarea when popup opens
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  }, []);

  const handleSubmit = () => {
    onConfirm(comment);
    setComment("");
  };

  const handleCancel = () => {
    // Per your requirement: Cancel closes popup but still adds the tag (empty comment)
    onCancel(); 
  };

  return (
    <div className="mt-2 w-full bg-white rounded-lg shadow-xl border border-gray-200 p-3 z-50 animate-in fade-in slide-in-from-top-2 duration-200 relative">
      {/* Visual Arrow pointing up */}
      <div className="absolute -top-2 left-8 w-4 h-4 bg-white border-t border-l border-gray-200 transform rotate-45"></div>

      <div className="flex flex-col gap-2 relative z-10">
        <div className="flex justify-between items-center">
          <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
            Add Note / Comment
          </label>
        </div>
        
        <textarea
          ref={textareaRef}
          className="w-full h-20 p-2 text-sm text-gray-700 border border-gray-300 rounded-md resize-none focus:outline-none focus:border-[#00A3AF] focus:ring-1 focus:ring-[#00A3AF] bg-gray-50"
          placeholder="Type your comment here..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          onKeyDown={(e) => {
             // Submit on Ctrl+Enter
             if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
               handleSubmit();
             }
          }}
        />

        <div className="flex justify-end gap-2 mt-1">
          <button
            onClick={handleCancel}
            className="px-3 py-1.5 text-xs font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors"
          >
            Cancel (Add No Comment)
          </button>
          <button
            onClick={handleSubmit}
            className="px-4 py-1.5 text-xs font-medium bg-[#00A3AF] text-white rounded hover:bg-[#008C97] transition-colors shadow-sm"
          >
            Add & Comment
          </button>
        </div>
      </div>
    </div>
  );
}