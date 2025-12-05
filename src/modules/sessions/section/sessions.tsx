"use client";

import { useEffect, useRef, useState } from "react";
import { sessionsData } from "../data/sessions";
import { PencilIcon, TrashIcon, CheckIcon, XMarkIcon, PlusIcon, ChatBubbleBottomCenterTextIcon } from "@heroicons/react/24/solid";
import { DeleteModal } from "../components/action-modals"; 
import RecentTags from "../components/RecentTags";
import Link from "next/link";

// --- 1. DEFINING INTERNAL TYPES ---

interface PrimaryTagDetail {
  value: string;
  messageIndex: number;
  comment?: string;
}

interface TagItem {
  id: string;
  master: string | null;
  masterComment?: string; // NEW: Comment for the master tag
  primaryList: PrimaryTagDetail[];
  allText: string[]; 
}

// Updated Pending Entry to support object structure in primaryList
interface PendingPrimary {
  value: string;
  comment?: string;
}

export interface PendingEntry {
  id: string;
  messageIndex: number;
  text: string;
  primaryInput: string;
  primaryInputClosed?: boolean;
  primaryList: PendingPrimary[];
}

// Types for the mixed list (Data + Dividers)
type RowType = 'data' | 'section' | 'subsection';

interface DisplayItem {
  id: string;
  type: RowType;
  originalData?: typeof sessionsData[0];
  originalIndex?: number;
  title?: string;
  isEditing?: boolean;
}

export default function Sessions() {
  const [activeTab, setActiveTab] = useState("current");
  const [displayItems, setDisplayItems] = useState<DisplayItem[]>([]);

  // --- Context Menu State ---
  const [contextMenu, setContextMenu] = useState<{
    visible: boolean;
    x: number;
    y: number;
    targetIndex: number;
  } | null>(null);

  // --- Master Input State ---
  const [masterInput, setMasterInput] = useState("");
  const [masterConfirmed, setMasterConfirmed] = useState(false);
  const [masterCancelled, setMasterCancelled] = useState(false);
  const [showMasterSuggestions, setShowMasterSuggestions] = useState(false);
  
  // NEW: Master Comment State
  const [masterPopupOpen, setMasterPopupOpen] = useState(false);
  const [masterCommentText, setMasterCommentText] = useState(""); // Input value
  const [masterComment, setMasterComment] = useState(""); // Stored value

  // --- Primary Input State ---
  const [pending, setPending] = useState<PendingEntry[]>([]);
  const [showPrimarySuggestions, setShowPrimarySuggestions] = useState<string | null>(null);

  // --- Primary Comment Popup State ---
  const [commentPopup, setCommentPopup] = useState<{
    entryId: string;
    tagValue: string;
  } | null>(null);
  const [commentText, setCommentText] = useState("");

  // Data State
  const [tags, setTags] = useState<TagItem[]>([]);
  const [highlightedTexts, setHighlightedTexts] = useState<string[]>([]);
  
  // Inline Edit State
  const [editingItem, setEditingItem] = useState<{
    id: string | null;           
    type: 'master' | 'primary' | null;
    index: number | null;       
    tempValue: string;          
  }>({ id: null, type: null, index: null, tempValue: "" });

  // Delete Modal State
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

  // Initialize Display Items on Mount
  useEffect(() => {
    const initialItems: DisplayItem[] = sessionsData.map((data, index) => ({
      id: `data-${index}`,
      type: 'data',
      originalData: data,
      originalIndex: index
    }));
    setDisplayItems(initialItems);
  }, []);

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
  }, [pending, tags, displayItems]); 

  useEffect(() => {
    const saved = localStorage.getItem("selectedTags_v7");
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
    localStorage.setItem("selectedTags_v7", JSON.stringify(tags));
  }, [tags]);

  // --- CONTEXT MENU HANDLERS ---
  const handleContextMenu = (e: React.MouseEvent, index: number) => {
    e.preventDefault(); 
    e.stopPropagation();
    setContextMenu({
      visible: true,
      x: e.pageX,
      y: e.pageY,
      targetIndex: index
    });
  };

  const handleAddDivider = (type: 'section' | 'subsection') => {
    if (!contextMenu) return;
    const newItems = [...displayItems];
    const newItem: DisplayItem = {
      id: `${type}-${Date.now()}`,
      type: type,
      title: "", 
      isEditing: true 
    };
    newItems.splice(contextMenu.targetIndex, 0, newItem);
    setDisplayItems(newItems);
    setContextMenu(null);
  };

  const updateSectionTitle = (id: string, newTitle: string) => {
    setDisplayItems(prev => prev.map(item => 
      item.id === id ? { ...item, title: newTitle } : item
    ));
  };

  const saveSectionTitle = (id: string) => {
    setDisplayItems(prev => prev.map(item => 
      item.id === id ? { ...item, isEditing: false } : item
    ));
  };

  const toggleSectionEdit = (id: string) => {
    setDisplayItems(prev => prev.map(item => 
      item.id === id ? { ...item, isEditing: true } : item
    ));
  };

  const deleteDisplayItem = (id: string) => {
    setDisplayItems(prev => prev.filter(item => item.id !== id));
  };

  useEffect(() => {
    const handleClick = () => setContextMenu(null);
    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, []);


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

  // ------------------------------------------------------------------
  // --- PRIMARY TAG: POPUP & ADD LOGIC ---
  // ------------------------------------------------------------------

  const handleInitiateAddPrimary = (id: string) => {
    const entry = pending.find(p => p.id === id);
    if (!entry) return;
    const trimmed = entry.primaryInput.trim();
    if (!trimmed) return;

    // Open popup
    setCommentPopup({ entryId: id, tagValue: trimmed });
    setCommentText(""); 
    setShowPrimarySuggestions(null);
  };

  const confirmAddPrimary = (finalComment: string | null) => {
    if (!commentPopup) return;

    setPending((prev) =>
      prev.map((p) => {
        if (p.id !== commentPopup.entryId) return p;
        
        return {
          ...p,
          // Add object with value and comment (if comment is null, it's undefined)
          primaryList: [...p.primaryList, { value: commentPopup.tagValue, comment: finalComment || undefined }],
          primaryInput: "",
          primaryInputClosed: true,
        };
      })
    );

    // Close Popup
    setCommentPopup(null);
    setCommentText("");
  };

  const handlePrimaryPopupCancel = () => {
     // User clicked Cancel: "Popup will close and that particular tag field will added" (without comment)
     confirmAddPrimary(null);
  };

  // ------------------------------------------------------------------
  // --- MASTER TAG: POPUP & ADD LOGIC ---
  // ------------------------------------------------------------------

  const handleMasterAddClick = () => {
    const trimmed = masterInput.trim();
    
    // If empty, just confirm as empty (no popup needed, or existing logic)
    if (!trimmed) {
      setMasterConfirmed(true);
      setMasterCancelled(false);
      return;
    }

    // If has text, open popup to ask for comment
    setMasterPopupOpen(true);
    setMasterCommentText(""); // Reset text area
  };

  const confirmMasterAdd = (finalComment: string | null) => {
    setMasterComment(finalComment || "");
    setMasterConfirmed(true);
    setMasterCancelled(false);
    setMasterPopupOpen(false); // Close popup
  };

  const handleMasterPopupCancel = () => {
    // User clicked Cancel: "Popup will close and tag added" (without comment)
    confirmMasterAdd(null);
  };

  const handleMasterCancelAction = () => {
    // This is the "Cancel" button next to "Add" (not the popup cancel)
    setMasterInput("");
    setMasterComment("");
    setMasterConfirmed(false);
    setMasterCancelled(true);
    setHighlightedTexts(prev => prev.filter(t => !pending.some(p => p.text === t)));
  };

  const handleEditMaster = () => {
     setMasterConfirmed(false);
     // Note: We keep the masterComment in state so if they add again, they can edit it
     // or we could clear it: setMasterComment(""); 
  };

  // ------------------------------------------------------------------
  // --- OVERALL SUBMIT ---
  // ------------------------------------------------------------------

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
        value: val.value,
        comment: val.comment, 
        messageIndex: p.messageIndex
      }))
    );
    
    const allTexts = entriesWithPrimaries.map((p) => p.text);

    const newTag: TagItem = {
      id: Date.now().toString() + Math.random().toString(36).slice(2, 6),
      master: masterToApply,
      masterComment: masterComment || undefined, // Store master comment
      primaryList: allPrimaries,
      allText: allTexts,
    };

    setTags((prev) => [...prev, newTag]);
    setHighlightedTexts((prev) => [...prev, ...allTexts]);

    setPending([]);
    setMasterInput("");
    setMasterComment("");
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

  const startEditing = (id: string, type: 'master' | 'primary', currentValue: string, index: number | null = null) => {
    setEditingItem({ id, type, index, tempValue: currentValue });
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
        if (!trimmedVal) return t; 
        const newList = [...t.primaryList];
        newList[index] = { ...newList[index], value: trimmedVal };
        return { ...t, primaryList: newList };
      }));
    }
    cancelEditing();
  };

  const initiateDeleteMaster = (id: string) => {
    setDeleteState({ isOpen: true, type: 'master', tagId: id });
  };

  const initiateDeletePrimary = (tagId: string, index: number) => {
    setDeleteState({ isOpen: true, type: 'primary', tagId: tagId, primaryIndex: index });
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

  useEffect(() => {
    const container = document.querySelector('main > div'); 
    const left = leftListRef.current;
    const right = rightListRef.current;
    if (!container || !left || !right) return;
  }, []);

  return (
    <div className="flex h-screen w-full bg-[#F9FAFB]">
      
      {/* --- CUSTOM CONTEXT MENU --- */}
      {contextMenu && (
        <div 
          className="fixed bg-white border border-gray-200 shadow-lg rounded-lg py-1 z-50 min-w-[150px]"
          style={{ top: contextMenu.y, left: contextMenu.x }}
        >
          <button 
            onClick={() => handleAddDivider('section')}
            className="w-full text-left px-4 py-2 hover:bg-gray-100 text-xs text-gray-700"
          >
            Insert Section
          </button>
          <button 
            onClick={() => handleAddDivider('subsection')}
            className="w-full text-left px-4 py-2 hover:bg-gray-100 text-xs text-gray-700"
          >
            Insert Sub Section
          </button>
        </div>
      )}

      <DeleteModal 
        isOpen={deleteState.isOpen}
        title={deleteState.type === 'master' ? "Delete Tag Group" : "Delete Primary Tag"}
        message={deleteState.type === 'master' 
          ? "Are you sure you want to delete this Master tag? This will remove all associated primary tags." 
          : "Are you sure you want to delete this primary tag?"}
        onClose={() => setDeleteState({ ...deleteState, isOpen: false })}
        onConfirm={handleConfirmDelete}
      />

      <main className="flex-1 flex flex-col h-full overflow-hidden">
        <header className="w-full h-[60px] bg-white border-b border-[#F0F0F0] flex items-center justify-between px-5 shrink-0">
          <div className="flex items-center gap-3">
           <Link href="/">
              <img src="/icons/arrow-left.png" alt="Back" className="w-[24px] h-[24px] cursor-pointer" />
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
          <div className="flex-1 p-6" ref={leftListRef}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[#111827] text-lg font-semibold">Auto Transcription</h2>
            </div>

            <div className="bg-white p-4 rounded-xl shadow-sm">
              {displayItems.map((item, index) => {
                
                if (item.type === 'section') {
                  return (
                    <div 
                      key={item.id} 
                      ref={(el) => { leftRowRefs.current[index] = el; }}
                      className="my-4 flex items-center gap-4 animate-fade-in group relative"
                    >
                      {item.isEditing ? (
                         <div className="flex items-center gap-2">
                             <span className="text-[10px] text-[#00A3AF] font-bold uppercase text-sm tracking-wider whitespace-nowrap">SECTION - </span>
                             <input 
                                autoFocus
                                type="text"
                                placeholder="Enter name"
                                className="border-b border-[#00A3AF] focus:outline-none text-sm text-gray-700 min-w-[150px]"
                                value={item.title || ""}
                                onChange={(e) => updateSectionTitle(item.id, e.target.value)}
                                onKeyDown={(e) => {
                                   if(e.key === 'Enter') saveSectionTitle(item.id);
                                }}
                                onBlur={() => saveSectionTitle(item.id)}
                             />
                         </div>
                      ) : (
                         <div className="flex items-center gap-2">
                            <span className="text-[10px] text-[#00A3AF] font-bold uppercase text-sm tracking-wider whitespace-nowrap">
                              SECTION - {item.title || "Untitled"}
                            </span>
                            <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => toggleSectionEdit(item.id)} className="p-1 hover:bg-gray-100 rounded">
                                 <PencilIcon className="w-3 h-3 text-gray-400" />
                              </button>
                              <button onClick={() => deleteDisplayItem(item.id)} className="p-1 hover:bg-red-50 rounded ml-1">
                                 <TrashIcon className="w-3 h-3 text-red-400" />
                              </button>
                            </div>
                         </div>
                      )}
                      <div className="h-[2px] bg-[#00A3AF] flex-1 rounded-full"></div>
                    </div>
                  );
                }

                if (item.type === 'subsection') {
                  return (
                    <div 
                      key={item.id} 
                      ref={(el) => { leftRowRefs.current[index] = el; }}
                      className="my-4 flex items-center gap-4 animate-fade-in group relative"
                    >
                      {item.isEditing ? (
                         <div className="flex items-center gap-2">
                             <span className="text-[10px] text-gray-500 font-bold uppercase text-sm tracking-wider whitespace-nowrap">SUB SECTION - </span>
                             <input 
                                autoFocus
                                type="text"
                                placeholder="Enter name"
                                className="border-b border-gray-400 focus:outline-none text-sm text-gray-700 min-w-[150px]"
                                value={item.title || ""}
                                onChange={(e) => updateSectionTitle(item.id, e.target.value)}
                                onKeyDown={(e) => {
                                   if(e.key === 'Enter') saveSectionTitle(item.id);
                                }}
                                onBlur={() => saveSectionTitle(item.id)}
                             />
                         </div>
                      ) : (
                         <div className="flex items-center gap-2">
                            <span className="text-[10px] text-gray-500 font-bold uppercase text-sm tracking-wider whitespace-nowrap">
                              SUB SECTION - {item.title || "Untitled"}
                            </span>
                             <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => toggleSectionEdit(item.id)} className="p-1 hover:bg-gray-100 rounded">
                                 <PencilIcon className="w-3 h-3 text-gray-400" />
                              </button>
                              <button onClick={() => deleteDisplayItem(item.id)} className="p-1 hover:bg-red-50 rounded ml-1">
                                 <TrashIcon className="w-3 h-3 text-red-400" />
                              </button>
                            </div>
                         </div>
                      )}
                      <div className="h-[1px] bg-gray-300 flex-1 rounded-full"></div>
                    </div>
                  );
                }

                const data = item.originalData!;
                const dataIndex = item.originalIndex!;

                return (
                  <div key={item.id} className="relative group/wrapper">
                    <div
                      ref={(el) => { leftRowRefs.current[index] = el; }}
                      className="mb-5 cursor-context-menu"
                      onMouseUp={() => handleTextSelection(dataIndex)}
                      onContextMenu={(e) => handleContextMenu(e, index)}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <img src={data.image} alt={data.name} className="w-[26px] h-[26px] rounded-full" />
                        <span className="font-semibold text-sm">{data.name}</span>
                        <span className="ml-auto flex items-center gap-1">
                          <img src="/icons/clock-1.png" alt="Clock" className="w-[14px] h-[14px]" />
                          <span className="text-gray-400 text-xs">{data.time}</span>
                        </span>
                      </div>
                      <div className="rounded-[10px] p-[12px]">
                        <p className="text-sm leading-relaxed text-gray-600 text-justify">
                          {highlightTextJSX(data.message)}
                        </p>
                      </div>
                    </div>
                    {index < displayItems.length - 1 && (
                      <div 
                        className="absolute bottom-[-10px] left-0 w-full h-[20px] z-10 flex items-center justify-center opacity-0 hover:opacity-100 cursor-pointer transition-opacity duration-200"
                        onClick={(e) => handleContextMenu(e, index + 1)}
                      >
                         <div className="w-full h-[2px] bg-[#00A3AF] relative flex items-center justify-center">
                            <div className="bg-[#00A3AF] text-white rounded-full p-0.5 shadow-sm transform transition-transform hover:scale-110">
                              <PlusIcon className="w-3 h-3" />
                            </div>
                         </div>
                      </div>
                    )}
                  </div>
                );
              })}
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
                {displayItems.map((item, index) => {
                  
                  if (item.type !== 'data') {
                     return (
                        <div 
                            key={item.id} 
                            style={{ minHeight: leftRowHeights[index] || 48, marginTop: '24px', marginBottom: '24px' }} 
                            className="w-full"
                        />
                     );
                  }

                  const dataIndex = item.originalIndex!;
                  const entry = pending.find((p) => p.messageIndex === dataIndex);
                  
                  return (
                    <div
                      key={item.id}
                      className="mb-4 relative flex flex-col"
                      style={{ minHeight: leftRowHeights[index] || 'auto' }}
                    >
                      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
                         {tags.map((tag) => {
                           const indices = tag.primaryList.map(p => p.messageIndex);
                           const startRow = Math.min(...indices);
                           const endRow = Math.max(...indices);
                           
                           const isRowInvolved = dataIndex >= startRow && dataIndex <= endRow;
                           if (!isRowInvolved) return null;

                           const rowPrimaries = tag.primaryList
                             .map((p, i) => ({ ...p, originalIndex: i }))
                             .filter(p => p.messageIndex === dataIndex);

                           const isEditingMaster = editingItem.id === tag.id && editingItem.type === 'master';

                           return (
                             <div key={tag.id} className="pointer-events-auto mb-2 relative h-full">
                               
                               {/* --- MASTER HEADER --- */}
                               {dataIndex === startRow && (
                                 <div className="bg-white px-3 py-3 rounded-lg flex items-center justify-between text-sm font-bold text-[#111827] border border-gray-200 shadow-md relative z-20 mb-2 group/master">
                                   <div className="absolute -left-[1px] top-1/2 -translate-y-1/2 w-[4px] h-[60%] bg-[#00A3AF] rounded-r"></div>
                                   
                                   {/* MASTER TOOLTIP - MOVED BELOW */}
                                   {tag.masterComment && (
                                      <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-max max-w-[200px] hidden group-hover/master:block z-50">
                                          <div className="bg-[#BFE8EB] text-[#111827] text-xs rounded py-1 px-2 shadow-lg relative">
                                              {tag.masterComment}
                                              <div className="absolute bottom-full left-1/2 -translate-x-1/2 border-4 border-transparent border-b-black"></div>
                                          </div>
                                      </div>
                                   )}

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
                                       <div className="flex items-center gap-2 truncate">
                                          <span className="pl-2 truncate">{tag.master ?? "No Master"}</span>
                                          {tag.masterComment && <ChatBubbleBottomCenterTextIcon className="w-3.5 h-3.5 text-gray-400" />}
                                       </div>
                                       <div className="flex items-center space-x-1">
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
                                     top: dataIndex === startRow ? '48px' : '0', 
                                     bottom: dataIndex === endRow ? 'auto' : '-17px',
                                     minHeight: dataIndex === endRow 
                                       ? (rowPrimaries.length > 0 ? (rowPrimaries.length * 44) : 20) + 'px' 
                                       : 'auto'
                                   }} 
                                 />
                               )}

                               {/* --- PRIMARY TAGS --- */}
                               <div className={`${dataIndex === startRow ? 'pt-0' : 'pt-4'} relative z-10`}>
                                 {rowPrimaries.map((p, i) => {
                                   const isEditingThisPrimary = editingItem.id === tag.id && 
                                                                editingItem.type === 'primary' && 
                                                                editingItem.index === p.originalIndex;

                                   return (
                                     <div key={i} className="relative pl-10 py-1.5 flex items-center group/item">
                                       <div className="absolute left-[18px] top-1/2 w-[18px] h-[1.5px] bg-[#00A3AF] -translate-y-1/2 z-0" />
                                       <div className="absolute left-[14.5px] top-1/2 -translate-y-1/2 w-[9px] h-[9px] bg-white border-[2px] border-[#00A3AF] rounded-full z-10" />

                                       <div className="flex-1 flex items-center justify-between rounded-full px-3 py-1.5 cursor-default relative group/tooltip">
                                          {/* --- PRIMARY TOOLTIP - MOVED BELOW --- */}
                                          {p.comment && (
                                            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-max max-w-[200px] hidden group-hover/tooltip:block z-50">
                                               <div className="bg-[#BFE8EB] text-[#111827] text-xs rounded py-1 px-2 shadow-lg relative">
                                                  {p.comment}
                                                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 border-4 border-transparent border-b-black"></div>
                                               </div>
                                            </div>
                                          )}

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
                                              <div className="flex items-center gap-1.5 truncate max-w-[200px]">
                                                <span className="text-[13px] font-medium text-gray-700 truncate" title={p.value}>
                                                  {p.value}
                                                </span>
                                                {p.comment && <ChatBubbleBottomCenterTextIcon className="w-3 h-3 text-gray-400" />}
                                              </div>

                                              <div className="flex items-center space-x-1 opacity-0 group-hover/item:opacity-100 transition-opacity pl-2">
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
                              {/* --- MASTER INPUT AREA --- */}
                              {pending[0]?.id === entry.id &&
                                !masterConfirmed &&
                                !masterCancelled && (
                                  <div className="flex flex-col w-full relative mb-2">
                                    <div className="flex items-center gap-2 w-full">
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
                                      <button onClick={handleMasterAddClick} className="px-3 py-2 bg-[#00A3AF] text-white rounded-lg text-sm font-medium">Add</button>
                                      <button onClick={handleMasterCancelAction} className="px-3 py-2 border text-gray-600 rounded-lg text-sm bg-white hover:bg-gray-50">Cancel</button>
                                    </div>

                                    {/* --- MASTER COMMENT POPUP --- */}
                                    {masterPopupOpen && (
                                      <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.15)] border border-gray-200 p-4 z-[100] animate-in fade-in slide-in-from-top-2">
                                        <div className="mb-2">
                                          <span className="text-xs text-[#00A3AF] font-bold uppercase tracking-wider">Adding Master</span>
                                          <h3 className="text-sm font-semibold text-gray-900">{masterInput}</h3>
                                        </div>
                                        <textarea 
                                          autoFocus
                                          placeholder="Add a comment... (optional)"
                                          className="w-full h-20 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#00A3AF] resize-none mb-3"
                                          value={masterCommentText}
                                          onChange={(e) => setMasterCommentText(e.target.value)}
                                        />
                                        <div className="flex justify-end gap-2">
                                          <button 
                                            onClick={handleMasterPopupCancel}
                                            className="px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-100 rounded hover:bg-gray-200"
                                          >
                                            Cancel
                                          </button>
                                          <button 
                                            onClick={() => confirmMasterAdd(masterCommentText.trim())}
                                            className="px-3 py-1.5 text-xs font-medium text-white bg-[#00A3AF] rounded hover:bg-[#008C97]"
                                          >
                                            Comment
                                          </button>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                )}

                              {/* --- CONFIRMED MASTER DISPLAY --- */}
                              {pending[0]?.id === entry.id && masterConfirmed && !masterCancelled && (
                                  <div className="flex items-center justify-between bg-[#F0FDFA] px-3 py-2 rounded border border-[#CCFBF1] mb-2">
                                    <div className="flex items-center gap-2">
                                        <div className="text-sm font-bold text-[#0F766E]">{masterInput || "Master (empty)"}</div>
                                        {masterComment && (
                                            <div className="group relative">
                                                <ChatBubbleBottomCenterTextIcon className="w-4 h-4 text-[#00A3AF] cursor-help" />
                                                {/* Tooltip for confirmed master in pending state - MOVED BELOW */}
                                                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-max max-w-[200px] hidden group-hover:block z-50">
                                                    <div className="bg-black text-white text-xs rounded py-1 px-2 shadow-lg relative">
                                                        {masterComment}
                                                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 border-4 border-transparent border-b-black"></div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    <button onClick={handleEditMaster} className="text-xs text-gray-500 hover:text-[#0F766E]">Edit</button>
                                  </div>
                                )}

                              {!entry.primaryInputClosed && (
                                <div className="flex flex-col w-full relative">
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
                                    <button onClick={() => handleInitiateAddPrimary(entry.id)} className="px-3 py-2 bg-[#00A3AF] text-white rounded-lg text-sm font-medium">Add</button>
                                  </div>

                                  {/* --- PRIMARY COMMENT POPUP --- */}
                                  {commentPopup?.entryId === entry.id && (
                                    <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.15)] border border-gray-200 p-4 z-[100] animate-in fade-in slide-in-from-top-2">
                                      <div className="mb-2">
                                        <span className="text-xs text-[#00A3AF] font-bold uppercase tracking-wider">Adding Tag</span>
                                        <h3 className="text-sm font-semibold text-gray-900">{commentPopup.tagValue}</h3>
                                      </div>
                                      <textarea 
                                        autoFocus
                                        placeholder="Add a comment... (optional)"
                                        className="w-full h-20 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#00A3AF] resize-none mb-3"
                                        value={commentText}
                                        onChange={(e) => setCommentText(e.target.value)}
                                      />
                                      <div className="flex justify-end gap-2">
                                        <button 
                                          onClick={handlePrimaryPopupCancel}
                                          className="px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-100 rounded hover:bg-gray-200"
                                        >
                                          Cancel
                                        </button>
                                        <button 
                                          onClick={() => confirmAddPrimary(commentText.trim())}
                                          className="px-3 py-1.5 text-xs font-medium text-white bg-[#00A3AF] rounded hover:bg-[#008C97]"
                                        >
                                          Comment
                                        </button>
                                      </div>
                                    </div>
                                  )}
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
                                        
                                        <div className="flex flex-col">
                                          <span className="text-gray-700 bg-gray-50 px-2 py-1 rounded border border-gray-100">{p.value}</span>
                                          {p.comment && (
                                            <span className="text-[10px] text-gray-400 mt-0.5 ml-1 italic truncate max-w-[150px]">"{p.comment}"</span>
                                          )}
                                        </div>
                                        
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