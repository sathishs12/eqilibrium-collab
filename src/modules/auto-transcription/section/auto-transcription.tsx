"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import SessionVideoPlayer from "@/modules/manual-transcription/components/session-video-player";
import Image from "next/image";
import UserIcon from "../../../../public/icons/profile-circle.png";
import { TranscriptEntry } from "../templates/types";
import { transcriptEntries } from "../data/transcript-datas";

export default function AutoTranscription() {
  const [isGlobalSaved, setIsGlobalSaved] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleGlobalSave = () => {
    setIsGlobalSaved(true);
    setTimeout(() => setIsGlobalSaved(false), 2000);
  };

  return (
    <div className="h-[100dvh] w-full bg-gray-50 flex flex-col font-sans text-[#111827] overflow-hidden relative">

      {/* HEADER */}
      <div className="shrink-0 bg-gray-50 z-30 shadow-sm lg:shadow-none">
        <header className="bg-white border-b border-[#F0F0F0] h-[50px] lg:h-[60px] flex items-center px-4 lg:px-6 justify-between">
          <div className="flex items-center gap-3 lg:gap-4">
            <Link href="/" className="hover:opacity-70 transition">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-gray-600">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
              </svg>
            </Link>
            <h1 className="text-[16px] lg:text-[18px] font-semibold text-gray-800">Sessions</h1>
          </div>
        </header>

        {/* ACTION BAR */}
        <div className="px-4 lg:px-6 py-2  flex items-center justify-between">
          <h2 className="text-[18px] lg:text-[20px] font-medium text-[#111827]">Auto Transcription</h2>
          <div className="flex gap-2 lg:gap-3">
            <button className="px-3 lg:px-4 py-1.5 lg:py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-xs lg:text-sm font-medium hover:bg-gray-50 transition">
              Export
            </button>
            <button
              onClick={handleGlobalSave}
              disabled={isGlobalSaved}
              className={`px-3 lg:px-4 py-1.5 lg:py-2 rounded-lg text-xs lg:text-sm font-medium transition shadow-sm
              ${isGlobalSaved ? "bg-gray-300 text-gray-500 cursor-not-allowed" : "bg-[#00A3AF] text-white hover:bg-[#008C97]"}`}
            >
              {isGlobalSaved ? "Saved" : "Save"}
            </button>
          </div>
        </div>
      </div>

      {/* MAIN LAYOUT */}
      <div className="flex flex-col lg:flex-row flex-1 overflow-hidden px-4 lg:px-6 pb-6 gap-6">

        {/* TRANSCRIPT FEED */}
        <div className="flex-1 w-full bg-white rounded-2xl shadow-sm border border-gray-100 overflow-y-auto p-4 sm:p-5 lg:p-6 custom-scrollbar">
          <div className="flex flex-col gap-4">
            {transcriptEntries.map(({ id, name, time, text }: TranscriptEntry) => (
              <div key={id} className="flex flex-col gap-2">

                {/* HEADER */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center min-w-[104px] gap-2 px-3 py-2 rounded-[8px] bg-gray-100">
                    <Image src={UserIcon} alt={name} width={14} height={14} />
                    <span className="text-sm whitespace-nowrap">{name}</span>
                  </div>

                  <div className="flex items-center gap-1 text-gray-400 text-xs font-medium">
                    <img src="/icons/clock-1.png" alt="Clock" className="w-[14px] h-[14px]" />
                    {time}
                  </div>
                </div>

                {/* TEXT */}
                <div className="bg-[#FAFAFA] rounded-[10px] p-[12px]">
                  <p className="text-sm leading-relaxed text-gray-600 text-justify">
                    {text}
                  </p>
                </div>

              </div>
            ))}
          </div>
        </div>

        {/* VIDEO PLAYER */}
        <div
          className="
            w-full 
            h-[220px] 
            sm:h-[260px] 
            lg:w-[420px] 
            lg:h-[280px] 
            rounded-[15px] 
            overflow-hidden 
            shadow-md 
            bg-black 
            flex 
            items-center 
            justify-center
          "
        >
          <SessionVideoPlayer
            ref={videoRef}
            videoUrl="/videos/manual-transcription-video.mp4"
            isPlaying={isVideoPlaying}
            onPlayStateChange={setIsVideoPlaying}
          />
        </div>

      </div>
    </div>
  );
}
