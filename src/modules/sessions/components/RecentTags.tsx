"use client";

import { useState } from "react";
import { PencilIcon, TrashIcon, ChevronDownIcon, MagnifyingGlassIcon } from "@heroicons/react/24/solid";

// --- Types ---
interface RecentPrimary {
  value: string;
}

interface RecentMaster {
  id: string;
  name: string;
  primaries: RecentPrimary[];
}

interface RecentSection {
  id: string;
  name: string; // "Section 1", "Section 2"
  tags: RecentMaster[];
}

// --- Mock Data ---
const MOCK_RECENT_DATA: RecentSection[] = [
  {
    id: "sec1",
    name: "Section 1",
    tags: [
      {
        id: "m1",
        name: "Suspension Systems",
        primaries: [{ value: "Wishbone" }, { value: "MacPherson Strut" }, { value: "Multi-link" }],
      },
      {
        id: "m2",
        name: "Braking Components",
        primaries: [{ value: "Calipers" }, { value: "Rotors" }],
      },
    ],
  },
  {
    id: "sec2",
    name: "Section 2",
    tags: [
      {
        id: "m3",
        name: "Engine Parts",
        primaries: [{ value: "Pistons" }, { value: "Camshaft" }, { value: "Crankshaft" }, { value: "Valves" }],
      },
      {
        id: "m4",
        name: "Transmission",
        primaries: [{ value: "Gearbox" }, { value: "Clutch" }],
      },
    ],
  },
];

interface RecentTagsProps {}


export default function RecentTags({ 
}: RecentTagsProps) {
  
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSection, setSelectedSection] = useState<string | null>(null); // null = Show All
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Filter Logic
  const filteredData = MOCK_RECENT_DATA.filter((section) => {
    if (selectedSection && section.name !== selectedSection) return false;
    return true;
  });

  const toggleDropdown = () => setIsDropdownOpen(!isDropdownOpen);
  
  const handleSelectSection = (name: string | null) => {
    setSelectedSection(name);
    setSearchTerm(name || "");
    setIsDropdownOpen(false);
  };

  return (
    <div className="flex flex-col ">
      {/* --- Search / Dropdown Bar --- */}
     <div className="mb-6 relative">
  <div
    onClick={toggleDropdown}
    className={`flex items-center px-3 py-2 rounded-xl shadow-sm border transition-all duration-300 bg-white cursor-pointer
      ${isDropdownOpen ? "border-[#00A3AF] shadow-lg" : "border-gray-200 hover:border-[#00A3AF]"}`}
  >
    {/* Search Icon → Subtle Pulse Effect */}
    <MagnifyingGlassIcon
      className="w-4 h-4 text-gray-400 mr-2 transition-all group-hover:scale-110"
    />

    {/* Search Label */}
    <span className="flex-1 text-sm text-gray-700 select-none">
      {searchTerm || "Select the session"}
    </span>

    {/* Animated Dropdown Arrow */}
    <ChevronDownIcon
      className={`w-4 h-4 text-gray-500 transition-transform duration-300 ${
        isDropdownOpen ? "rotate-180 text-[#00A3AF]" : ""
      }`}
    />
  </div>

  {/* Dropdown Content */}
  {isDropdownOpen && (
    <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-lg border border-gray-200 z-50 overflow-hidden animate-[fadeIn_0.2s_ease-out]">
      <div
        className="px-4 py-2 text-sm hover:bg-[#E7FAFC] hover:text-[#00A3AF] cursor-pointer text-gray-600 transition"
        onClick={() => handleSelectSection(null)}
      >
        Show All Session
      </div>
      {MOCK_RECENT_DATA.map((sec) => (
        <div
          key={sec.id}
          className="px-4 py-2 text-sm cursor-pointer text-gray-600 border-t border-gray-50 hover:bg-[#E7FAFC] hover:text-[#00A3AF] transition"
          onClick={() => handleSelectSection(sec.name)}
        >
          {sec.name}
        </div>
      ))}
    </div>
  )}
</div>


      {/* --- Tag List Render --- */}
      <div className="flex-1 overflow-y-auto pb-4">
        {filteredData.map((section) => (
          <div key={section.id} className="mb-6">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 pl-1">
              {section.name}
            </h3>
            
            <div className="space-y-1">
              {section.tags.map((tag) => (
                <div key={tag.id} className="relative mb-6">
                  
                  {/* 1. MASTER HEADER */}
                  {/* Reusing exact UI from Sessions.tsx */}
                  <div className="bg-white px-3 py-3 rounded-lg flex items-center justify-between text-sm font-bold text-[#111827] border border-gray-200 shadow-md relative z-20 mb-2">
                    <div className="absolute -left-[1px] top-1/2 -translate-y-1/2 w-[4px] h-[60%] bg-[#00A3AF] rounded-r"></div>
                    <span className="pl-2 truncate">{tag.name}</span>
                  </div>

                  {/* 2. VERTICAL SPINE */}
                  {tag.primaries.length > 0 && (
                    <div 
                      className="absolute w-[2px] bg-[#00A3AF] left-[18px] z-0"
                      style={{
                        top: '48px', // Start below header
                        bottom: '14px', // Stop at last item center
                      }} 
                    />
                  )}

                  {/* 3. PRIMARY TAGS */}
                  <div className="pt-0 relative z-10">
                    {tag.primaries.map((p, i) => (
                      <div key={i} className="relative pl-10 py-1.5 flex items-center group/item">
                        
                        {/* Horizontal Connector */}
                        <div className="absolute left-[18px] top-1/2 w-[18px] h-[1.5px] bg-[#00A3AF] -translate-y-1/2 z-0" />
                        
                        {/* Node (Dot) */}
                        <div className="absolute left-[14.5px] top-1/2 -translate-y-1/2 w-[9px] h-[9px] bg-white border-[2px] border-[#00A3AF] rounded-full z-10" />

                        {/* Text Card */}
                        <div className="flex-1 flex items-center justify-between rounded-full px-3 py-1.5 cursor-default">
                          <span className="text-[13px] font-medium text-gray-700 truncate max-w-[200px]" title={p.value}>
                            {p.value}
                          </span>
                        </div>

                      </div>
                    ))}
                  </div>

                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}