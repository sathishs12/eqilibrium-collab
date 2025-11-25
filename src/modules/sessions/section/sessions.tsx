"use client";

import { useEffect, useRef, useState } from "react";
import { sessionsData } from "../data/sessions";
// Added CheckIcon and XMarkIcon for inline save/cancel actions
import { PencilIcon, TrashIcon, CheckIcon, XMarkIcon } from "@heroicons/react/24/solid";
import { PendingEntry } from "../templates/types";
// Removed EditModal import, kept DeleteModal
import { DeleteModal } from "../components/action-modals"; 
import RecentTags from "../components/RecentTags";
import Link from "next/link";
// 1. DEFINING INTERNAL TYPES
interface PrimaryTagDetail {
  value: string;
  messageIndex: number;
}

interface TagItem {
  id: string;
  master: string | null;
  primaryList: PrimaryTagDetail[];
  allText: string[]; 
}

export default function Sessions() {
  const [activeTab, setActiveTab] = useState("current");
  
  // Master Input State
  const [masterInput, setMasterInput] = useState("");
  const [masterConfirmed, setMasterConfirmed] = useState(false);
  const [masterCancelled, setMasterCancelled] = useState(false);
  const [showMasterSuggestions, setShowMasterSuggestions] = useState(false);
  
  // Primary Input State
  const [pending, setPending] = useState<PendingEntry[]>([]);
  const [showPrimarySuggestions, setShowPrimarySuggestions] = useState<string | null>(null);

  // Data State
  const [tags, setTags] = useState<TagItem[]>([]);
  const [highlightedTexts, setHighlightedTexts] = useState<string[]>([]);
  
  // --- INLINE EDIT STATE ---
  // Replaces the Modal state
  const [editingItem, setEditingItem] = useState<{
    id: string | null;           // Tag ID
    type: 'master' | 'primary' | null;
    index: number | null;        // Only used for primary
    tempValue: string;           // Holds the value while typing
  }>({ id: null, type: null, index: null, tempValue: "" });

  // --- DELETE MODAL STATE ---
  const [deleteState, setDeleteState] = useState<{
    isOpen: boolean;
    type: 'master' | 'primary';
    tagId: string;
    primaryIndex?: number;
  }>({ isOpen: false, type: 'master', tagId: '' });

  // Layout Refs
  const [leftRowHeights, setLeftRowHeights] = useState<number[]>([]);
  const leftListRef = useRef<HTMLDivElement | null>(null);
  const rightListRef = useRef<HTMLDivElement | null>(null);
  const leftRowRefs = useRef<(HTMLDivElement | null)[]>([]);

  const masterSuggestions = tags
    .map((t) => t.master)
    .filter((m) => m?.toLowerCase().includes(masterInput.toLowerCase()));

  const getPrimarySuggestions = (entryId: string) => {
    const entry = pending.find((p) => p.id === entryId);
    if (!entry) return [];

    return tags
      .flatMap((t) => t.primaryList.map(p => p.value))
      .filter((p) => p?.toLowerCase().includes(entry.primaryInput.toLowerCase()));
  };

  useEffect(() => {
    const heights = leftRowRefs.current.map((el) => el?.offsetHeight || 0);
    setLeftRowHeights(heights);
  }, [pending, tags]);

  useEffect(() => {
    const saved = localStorage.getItem("selectedTags_v5");
    if (saved) {
      try {
        const parsed: TagItem[] = JSON.parse(saved);
        setTags(parsed || []);
        setHighlightedTexts(parsed.flatMap((t) => t.allText || []));
      } catch {
        // ignore parse errors
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("selectedTags_v5", JSON.stringify(tags));
  }, [tags]);

  const handleTextSelection = (messageIndex: number) => {
    const text = window.getSelection()?.toString()?.trim();
    if (!text) return;

    const exists = pending.some((p) => p.messageIndex === messageIndex && p.text === text);
    if (exists) {
      window.getSelection()?.removeAllRanges();
      return;
    }

    const newEntry: PendingEntry = {
      id: Date.now().toString() + Math.random().toString(36).slice(2, 6),
      messageIndex,
      text,
      primaryInput: "",
      primaryList: [],
    };

    setPending((prev) => [...prev, newEntry]);
    setHighlightedTexts((prev) => [...prev, text]); 
    window.getSelection()?.removeAllRanges();
  };

  const handlePrimaryChange = (id: string, value: string) => {
    setPending((prev) =>
      prev.map((p) => (p.id === id ? { ...p, primaryInput: value } : p))
    );
  };

  const handleAddPrimaryForEntry = (id: string) => {
    setPending((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const trimmed = p.primaryInput.trim();
        if (!trimmed) return p;
        return {
          ...p,
          primaryList: [...p.primaryList, trimmed],
          primaryInput: "",
          primaryInputClosed: true,
        };
      })
    );
  };

  const handleDeletePendingPrimary = (entryId: string, primaryIndex: number) => {
    setPending((prev) =>
      prev.map((p) =>
        p.id === entryId
          ? {
              ...p,
              primaryList: p.primaryList.filter((_, i) => i !== primaryIndex),
            }
          : p
      )
    );
  };

  const handleMasterAdd = () => {
    const trimmed = masterInput.trim();
    if (!trimmed) {
      setMasterConfirmed(true);
      setMasterCancelled(false);
      return;
    }
    setMasterConfirmed(true);
    setMasterCancelled(false);
  };

  const handleMasterCancel = () => {
    setMasterInput("");
    setMasterConfirmed(false);
    setMasterCancelled(true);
    setHighlightedTexts(prev => prev.filter(t => !pending.some(p => p.text === t)));
  };

  const handleOverallAdd = () => {
    if (pending.length === 0) return;
    const entriesWithPrimaries = pending.filter((p) => p.primaryList.length > 0);

    if (entriesWithPrimaries.length === 0) return;

    const masterToApply = masterCancelled
      ? null
      : masterConfirmed
      ? masterInput.trim() || null
      : masterInput.trim() || null;

    const allPrimaries: PrimaryTagDetail[] = entriesWithPrimaries.flatMap((p) => 
      p.primaryList.map(val => ({
        value: val,
        messageIndex: p.messageIndex
      }))
    );
    
    const allTexts = entriesWithPrimaries.map((p) => p.text);

    const newTag: TagItem = {
      id: Date.now().toString() + Math.random().toString(36).slice(2, 6),
      master: masterToApply,
      primaryList: allPrimaries,
      allText: allTexts,
    };

    setTags((prev) => [...prev, newTag]);
    setHighlightedTexts((prev) => [...prev, ...allTexts]);

    setPending([]);
    setMasterInput("");
    setMasterConfirmed(false);
    setMasterCancelled(false);
  };

  const highlightTextJSX = (text: string) => {
    if (!highlightedTexts || highlightedTexts.length === 0) {
      return <>{text}</>;
    }

    const sorted = [...highlightedTexts]
      .sort((a, b) => b.length - a.length)
      .filter(Boolean);
    const escaped = sorted.map((h) =>
      h.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&")
    );
    if (escaped.length === 0) return <>{text}</>;

    const regex = new RegExp(`(${escaped.join("|")})`, "gi");
    const parts = text.split(regex);

    return (
      <>
        {parts.map((part, i) =>
          sorted.some((h) => h.toLowerCase() === part.toLowerCase()) ? (
            <span key={i} className="bg-[#BFE8EB]">
              {part}
            </span>
          ) : (
            <span key={i}>{part}</span>
          )
        )}
      </>
    );
  };

  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const left = leftListRef.current;
    const right = rightListRef.current;
    if (!container || !left || !right) return;

    container.addEventListener("scroll", () => {
      left.scrollTop = container.scrollTop;
      right.scrollTop = container.scrollTop;
    });
  }, []);

  // --- INLINE EDIT HANDLERS ---

  const startEditing = (id: string, type: 'master' | 'primary', currentValue: string, index: number | null = null) => {
    setEditingItem({
      id,
      type,
      index,
      tempValue: currentValue
    });
  };

  const cancelEditing = () => {
    setEditingItem({ id: null, type: null, index: null, tempValue: "" });
  };

  const saveEditing = () => {
    const { id, type, index, tempValue } = editingItem;
    if (!id || !type) return;

    const trimmedVal = tempValue.trim();

    if (type === 'master') {
      setTags(prev => prev.map(t => t.id === id ? { ...t, master: trimmedVal } : t));
    } 
    else if (type === 'primary' && index !== null) {
      setTags(prev => prev.map(t => {
        if (t.id !== id) return t;
        // If empty, you might want to delete it, but for now lets just update
        // Or prevent saving empty
        if (!trimmedVal) return t; 

        const newList = [...t.primaryList];
        newList[index] = { ...newList[index], value: trimmedVal };
        return { ...t, primaryList: newList };
      }));
    }

    cancelEditing();
  };

  // --- DELETE HANDLERS ---
  const initiateDeleteMaster = (id: string) => {
    setDeleteState({
      isOpen: true,
      type: 'master',
      tagId: id
    });
  };

  const initiateDeletePrimary = (tagId: string, index: number) => {
    setDeleteState({
      isOpen: true,
      type: 'primary',
      tagId: tagId,
      primaryIndex: index
    });
  };

  const handleConfirmDelete = () => {
    if (deleteState.type === 'master') {
      const updatedTags: TagItem[] = tags.filter((t: TagItem) => t.id !== deleteState.tagId);
      setTags(updatedTags);
      setHighlightedTexts(updatedTags.flatMap(t => t.allText));
    } 
    else if (deleteState.type === 'primary' && typeof deleteState.primaryIndex === 'number') {
      const updatedTags: TagItem[] = tags.map((t: TagItem) => {
        if (t.id !== deleteState.tagId) return t;
        return { ...t, primaryList: t.primaryList.filter((_, idx) => idx !== deleteState.primaryIndex) };
      });
      setTags(updatedTags);
      setHighlightedTexts(updatedTags.flatMap(t => t.allText));
    }
    setDeleteState({ ...deleteState, isOpen: false });
  };

  return (
    <div className="flex h-screen w-full bg-[#F9FAFB]">
      
      {/* Removed EditModal, only DeleteModal remains */}
      <DeleteModal 
        isOpen={deleteState.isOpen}
        title={deleteState.type === 'master' ? "Delete Tag Group" : "Delete Primary Tag"}
        message={deleteState.type === 'master' 
          ? "Are you sure you want to delete this Master tag? This will remove all associated primary tags." 
          : "Are you sure you want to delete this primary tag?"}
        onClose={() => setDeleteState({ ...deleteState, isOpen: false })}
        onConfirm={handleConfirmDelete}
      />

      <main className="flex-1 flex flex-col">
        <header className="w-full h-[60px] bg-white border-b border-[#F0F0F0] flex items-center justify-between px-5">
          <div className="flex items-center gap-3">
           <Link href="/">
  <img
    src="/icons/arrow-left.png"
    alt="Back"
    className="w-[24px] h-[24px] cursor-pointer"
  />
</Link>

<h1 className="text-[24px] font-medium text-[#111827]">Sessions</h1>
          </div>
          {pending.length > 0 && (
            <button
              onClick={handleOverallAdd}
              className="px-4 py-2 bg-[#00A3AF] text-white rounded-lg shadow-sm text-sm hover:bg-[#008C97] transition-colors"
            >
              Close Master
            </button>
          )}
        </header>

        <div className="flex flex-1 overflow-y-auto">
          {/* Left Side: Transcript */}
          <div className="flex-1 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[#111827] text-lg font-semibold">Auto Transcription</h2>
            </div>

            <div className="bg-white p-4 rounded-xl shadow-sm">
              {sessionsData.map((item, index) => (
                <div
                  key={index}
                  ref={(el) => { leftRowRefs.current[index] = el; }}
                  className="mb-5"
                  onMouseUp={() => handleTextSelection(index)}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <img src={item.image} alt={item.name} className="w-[26px] h-[26px] rounded-full" />
                    <span className="font-semibold text-sm">{item.name}</span>
                    <span className="ml-auto flex items-center gap-1">
                      <img src="/icons/clock-1.png" alt="Clock" className="w-[14px] h-[14px]" />
                      <span className="text-gray-400 text-xs">{item.time}</span>
                    </span>
                  </div>
                  <div className="font-inter font-normal text-[13px] leading-[140%] tracking-[0px] text-[#111827] pl-1 mt-3">
                    {highlightTextJSX(item.message)}
                  </div>
                  {index < sessionsData.length - 1 && <div className="border-b border-gray-100 my-4"></div>}
                </div>
              ))}
            </div>
          </div>

          {/* Right Side: Tags */}
          <div className="w-[380px] border-l border-gray-200 p-6 flex flex-col overflow-y-visible" ref={rightListRef}>
            <div className="flex border-b border-gray-200 w-full mb-4">
              <button
                onClick={() => setActiveTab("current")}
                className={`flex-1 text-sm font-medium py-2 ${activeTab === "current" ? "text-[#00A3AF] border-b-2 border-[#00A3AF]" : "text-gray-500"}`}
              >
                Current
              </button>
              <button
                onClick={() => setActiveTab("recent")}
                className={`flex-1 text-sm font-medium py-2 ${activeTab === "recent" ? "text-[#00A3AF] border-b-2 border-[#00A3AF]" : "text-gray-500"}`}
              >
                Recent
              </button>
            </div>

            {activeTab === "current" && (
              <div>
                {sessionsData.map((item, index) => {
                  const entry = pending.find((p) => p.messageIndex === index);
                  
                  return (
                    <div
                      key={index}
                      className="mb-4 relative flex flex-col"
                      style={{ minHeight: leftRowHeights[index] || 'auto' }}
                    >
                      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
                         {tags.map((tag) => {
                           const indices = tag.primaryList.map(p => p.messageIndex);
                           const startRow = Math.min(...indices);
                           const endRow = Math.max(...indices);
                           const isRowInvolved = index >= startRow && index <= endRow;

                           if (!isRowInvolved) return null;

                           const rowPrimaries = tag.primaryList
                             .map((p, i) => ({ ...p, originalIndex: i }))
                             .filter(p => p.messageIndex === index);

                           const isEditingMaster = editingItem.id === tag.id && editingItem.type === 'master';

                           return (
                             <div key={tag.id} className="pointer-events-auto mb-2 relative h-full">
                               
                               {/* --- MASTER HEADER --- */}
                               {index === startRow && (
                                 <div className="bg-white px-3 py-3 rounded-lg flex items-center justify-between text-sm font-bold text-[#111827] border border-gray-200 shadow-md relative z-20 mb-2">
                                   <div className="absolute -left-[1px] top-1/2 -translate-y-1/2 w-[4px] h-[60%] bg-[#00A3AF] rounded-r"></div>
                                   
                                   {/* INLINE EDIT FOR MASTER */}
                                   {isEditingMaster ? (
                                      <div className="flex items-center gap-2 w-full">
                                        <input 
                                          autoFocus
                                          type="text"
                                          value={editingItem.tempValue}
                                          onChange={(e) => setEditingItem({...editingItem, tempValue: e.target.value})}
                                          onKeyDown={(e) => {
                                            if(e.key === 'Enter') saveEditing();
                                            if(e.key === 'Escape') cancelEditing();
                                          }}
                                          className="flex-1 px-2 py-1 text-sm border border-[#00A3AF] rounded focus:outline-none"
                                        />
                                        <button onClick={saveEditing} className="p-1 bg-[#E0F7FA] rounded hover:bg-[#B2EBF2]">
                                          <CheckIcon className="w-4 h-4 text-[#00A3AF]" />
                                        </button>
                                        <button onClick={cancelEditing} className="p-1 bg-gray-100 rounded hover:bg-gray-200">
                                          <XMarkIcon className="w-4 h-4 text-gray-500" />
                                        </button>
                                      </div>
                                   ) : (
                                     <>
                                       <span className="pl-2 truncate">{tag.master ?? "No Master"}</span>
                                       <div className="flex items-center space-x-1">
                                         {/* CLICK TO START INLINE EDIT */}
                                         <button onClick={() => startEditing(tag.id, 'master', tag.master || "")} className="p-1 hover:bg-[#E0F7FA] rounded transition-colors">
                                           <PencilIcon className="w-3.5 h-3.5 text-[#00A3AF]" />
                                         </button>
                                         <button onClick={() => initiateDeleteMaster(tag.id)} className="p-1 hover:bg-[#FEE2E2] rounded transition-colors">
                                           <TrashIcon className="w-3.5 h-3.5 text-red-500" />
                                         </button>
                                       </div>
                                     </>
                                   )}
                                 </div>
                               )}

                               {/* --- VERTICAL SPINE --- */}
                               {startRow !== endRow && (
                                 <div 
                                   className="absolute w-[2px] bg-[#00A3AF] left-[18px] z-0"
                                   style={{
                                     top: index === startRow ? '48px' : '0', 
                                     bottom: index === endRow ? 'auto' : '-17px',
                                     minHeight: index === endRow 
                                       ? (rowPrimaries.length > 0 ? (rowPrimaries.length * 44) : 20) + 'px' 
                                       : 'auto'
                                   }} 
                                 />
                               )}

                               {/* --- PRIMARY TAGS --- */}
                               <div className={`${index === startRow ? 'pt-0' : 'pt-4'} relative z-10`}>
                                 {rowPrimaries.map((p, i) => {
                                   const isEditingThisPrimary = editingItem.id === tag.id && 
                                                                editingItem.type === 'primary' && 
                                                                editingItem.index === p.originalIndex;

                                   return (
                                     <div key={i} className="relative pl-10 py-1.5 flex items-center group/item">
                                       <div className="absolute left-[18px] top-1/2 w-[18px] h-[1.5px] bg-[#00A3AF] -translate-y-1/2 z-0" />
                                       <div className="absolute left-[14.5px] top-1/2 -translate-y-1/2 w-[9px] h-[9px] bg-white border-[2px] border-[#00A3AF] rounded-full z-10" />

                                       <div className="flex-1 flex items-center justify-between rounded-full px-3 py-1.5 cursor-default">
                                          {/* INLINE EDIT FOR PRIMARY */}
                                          {isEditingThisPrimary ? (
                                            <div className="flex items-center gap-2 w-full">
                                              <input 
                                                autoFocus
                                                type="text"
                                                value={editingItem.tempValue}
                                                onChange={(e) => setEditingItem({...editingItem, tempValue: e.target.value})}
                                                onKeyDown={(e) => {
                                                  if(e.key === 'Enter') saveEditing();
                                                  if(e.key === 'Escape') cancelEditing();
                                                }}
                                                className="flex-1 px-2 py-1 text-[13px] border border-[#00A3AF] rounded focus:outline-none"
                                              />
                                              <button onClick={saveEditing} className="p-1 hover:bg-[#E0F7FA] rounded-full">
                                                <CheckIcon className="w-3.5 h-3.5 text-[#00A3AF]" />
                                              </button>
                                              <button onClick={cancelEditing} className="p-1 hover:bg-gray-100 rounded-full">
                                                <XMarkIcon className="w-3.5 h-3.5 text-gray-500" />
                                              </button>
                                            </div>
                                          ) : (
                                            <>
                                              <span className="text-[13px] font-medium text-gray-700 truncate max-w-[200px]" title={p.value}>
                                                {p.value}
                                              </span>

                                              <div className="flex items-center space-x-1 opacity-0 group-hover/item:opacity-100 transition-opacity pl-2">
                                                {/* CLICK TO START INLINE EDIT */}
                                                <button onClick={() => startEditing(tag.id, 'primary', p.value, p.originalIndex)} className="p-1 hover:bg-gray-100 rounded-full">
                                                  <PencilIcon className="w-3 h-3 text-gray-400 hover:text-[#00A3AF]" />
                                                </button>
                                                <button onClick={() => initiateDeletePrimary(tag.id, p.originalIndex)} className="p-1 hover:bg-gray-100 rounded-full">
                                                  <TrashIcon className="w-3 h-3 text-gray-400 hover:text-red-500" />
                                                </button>
                                              </div>
                                            </>
                                          )}
                                       </div>
                                     </div>
                                   );
                                 })}
                               </div>
                             </div>
                           );
                         })}
                      </div>

                      {/* PENDING ENTRY FORM */}
                      {entry && (
                        <div className="p-4 rounded-xl bg-white border-2 border-[#E0F7FA] shadow-md relative z-30 mt-2">
                              {pending[0]?.id === entry.id &&
                                !masterConfirmed &&
                                !masterCancelled && (
                                  <div className="flex items-center gap-2 w-full mb-2">
                                    <div className="relative flex-1">
                                      <input
                                        type="text"
                                        placeholder="Master (optional)"
                                        value={masterInput}
                                        onChange={(e) => {
                                          setMasterInput(e.target.value);
                                          setShowMasterSuggestions(true);
                                        }}
                                        className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#00A3AF]"
                                      />
                                      {showMasterSuggestions && masterInput && masterSuggestions.length > 0 && (
                                          <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-lg border border-gray-200 z-50 max-h-48 overflow-y-auto">
                                            {masterSuggestions.map((s, i) => (
                                              <div key={i} className="px-4 py-2 text-sm cursor-pointer hover:bg-[#E7FAFC] hover:text-[#00A3AF]"
                                                onClick={() => { setMasterInput(s!); setShowMasterSuggestions(false); }}>
                                                {s}
                                              </div>
                                            ))}
                                          </div>
                                        )}
                                    </div>
                                    <button onClick={handleMasterAdd} className="px-3 py-2 bg-[#00A3AF] text-white rounded-lg text-sm font-medium">Add</button>
                                    <button onClick={handleMasterCancel} className="px-3 py-2 border text-gray-600 rounded-lg text-sm bg-white hover:bg-gray-50">Cancel</button>
                                  </div>
                                )}

                              {pending[0]?.id === entry.id && masterConfirmed && !masterCancelled && (
                                  <div className="flex items-center justify-between bg-[#F0FDFA] px-3 py-2 rounded border border-[#CCFBF1] mb-2">
                                    <div className="text-sm font-bold text-[#0F766E]">{masterInput || "Master (empty)"}</div>
                                    <button onClick={() => setMasterConfirmed(false)} className="text-xs text-gray-500 hover:text-[#0F766E]">Edit</button>
                                  </div>
                                )}

                              {!entry.primaryInputClosed && (
                                <div className="flex items-center gap-2 w-full">
                                  <div className="relative flex-1">
                                    <input
                                      type="text"
                                      placeholder={`Primary tag...`}
                                      value={entry.primaryInput}
                                      onChange={(e) => {
                                        handlePrimaryChange(entry.id, e.target.value);
                                        setShowPrimarySuggestions(entry.id);
                                      }}
                                      className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#00A3AF]"
                                    />
                                    {showPrimarySuggestions === entry.id && entry.primaryInput && getPrimarySuggestions(entry.id).length > 0 && (
                                        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-lg border border-gray-200 z-50 max-h-48 overflow-y-auto">
                                          {getPrimarySuggestions(entry.id).map((p, i) => (
                                              <div key={i} className="px-4 py-2 text-sm cursor-pointer hover:bg-[#E7FAFC] hover:text-[#00A3AF]"
                                                onClick={() => { handlePrimaryChange(entry.id, p); setShowPrimarySuggestions(null); }}>
                                                {p}
                                              </div>
                                            )
                                          )}
                                        </div>
                                      )}
                                  </div>
                                  <button onClick={() => handleAddPrimaryForEntry(entry.id)} className="px-3 py-2 bg-[#00A3AF] text-white rounded-lg text-sm font-medium">Add</button>
                                </div>
                              )}

                              {entry.primaryList.length > 0 && (
                                <div className="relative mt-4 ml-2">
                                  <div className="absolute left-[9px] top-0 bottom-2 w-[2px] bg-gray-200"></div>
                                  <div className="space-y-3">
                                    {entry.primaryList.map((p, i) => (
                                      <div key={i} className="relative pl-6 flex items-center justify-between text-sm group">
                                        <div className="absolute left-[9px] top-1/2 w-3 h-[2px] bg-gray-200 -translate-y-1/2"></div>
                                        <div className="absolute left-[6px] top-1/2 -translate-y-1/2 w-2 h-2 bg-white border border-gray-300 rounded-full"></div>
                                        
                                        <span className="text-gray-700 bg-gray-50 px-2 py-1 rounded border border-gray-100">{p}</span>
                                        <button onClick={() => handleDeletePendingPrimary(entry.id, i)} className="text-red-500 text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                                          <TrashIcon className="w-4 h-4" />
                                        </button>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
            
            {activeTab === "recent" && <RecentTags />}
          </div>
        </div>
      </main>
    </div>
  );
}