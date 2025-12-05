// // import Sidebar from "@/components/Sidebar/Sidebar";
// // import Image from "next/image";
// // import MainLayout from "./(routes)/(main-layout)/layout";

// // export default function Home() {
// //   return (
// //     <div className="flex min-h-screen font-sans bg-zinc-50">
// //       <MainLayout children={undefined} />
// //     </div>
// //   );
// // }


// "use client";
// import MainLayout from "./(routes)/(main-layout)/layout";
// import Link from "next/link";
// import { motion } from "framer-motion";

// export default function Home() {
//   return (
//     <MainLayout>
//       <div className="flex flex-col items-center justify-center h-screen text-center bg-white px-6">

//         {/* Animated container */}
//         <motion.div
//           initial={{ opacity: 0, y: 30 }}
//           animate={{ opacity: 1, y: 0 }}
//           transition={{ duration: 0.7, ease: "easeOut" }}
//           className="max-w-2xl"
//         >
//           <h1 className="text-4xl md:text-5xl font-bold mb-4 text-[#111827]">
//             Welcome to <span className="text-[#00A3AF]">eqilibrium-collab</span>
//           </h1>

//           <p className="text-lg md:text-xl mb-8 text-gray-600 leading-relaxed">
//             A collaborative platform built for seamless <span className="text-[#00A3AF] font-medium">project management</span>, 
//             real-time <span className="text-[#111827] font-medium">team communication</span>, and highly productive workflows.
//             Boost your collaboration and manage sessions effortlessly.
//           </p>

//           {/* Animated Button */}
//         {/* Animated Buttons Container */}
// <div className="flex gap-4 justify-center mt-4">
//   <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
//     <Link
//       href="/sessions"
//       className="bg-[#00A3AF] hover:bg-[#008B94] text-white px-8 py-3 rounded-lg text-lg shadow-xl transition"
//     >
//       Go to Sessions
//     </Link>
//   </motion.div>

//   <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
//     <Link
//       href="/manual-transcription"
//       className="bg-[#00A3AF] hover:bg-[#008B94] text-white px-8 py-3 rounded-lg text-lg shadow-xl transition"
//     >
//       Go to Manual Transcription
//     </Link>
//   </motion.div>
// </div>

//         </motion.div>
//       </div>
//     </MainLayout>
//   );
// }

"use client";

import { useState, useEffect } from "react";
import MainLayout from "./(routes)/(main-layout)/layout";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowRightIcon, 
  MicrophoneIcon, 
  SparklesIcon,
  TagIcon,          // Added for "Tags"
  PencilSquareIcon  // Added for "Manual Tool"
} from "@heroicons/react/24/outline";

// Data for the rotating card
const SLIDES = [
  {
    id: 1,
    title: "Auto Transcription",
    desc: "Converting speech to text with high accuracy in real-time.",
    icon: MicrophoneIcon,
  },
  {
    id: 2,
    title: "Smart Tags",
    desc: "Organize and categorize your sessions efficiently.",
    icon: TagIcon,
  },
  {
    id: 3,
    title: "Manual Tool",
    desc: "Precise editing control for perfect documentation.",
    icon: PencilSquareIcon,
  },
];

export default function Home() {
  const [index, setIndex] = useState(0);

  // Rotate through slides every 3 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prevIndex) => (prevIndex + 1) % SLIDES.length);
    }, 3000);

    return () => clearInterval(timer);
  }, []);

  // Get current slide data
  const currentSlide = SLIDES[index];

  return (
    <MainLayout>
      <div className="relative min-h-[calc(110vh-64px)] flex items-center bg-gray-50 overflow-hidden">
        
        {/* Abstract Background Shapes */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#00A3AF]/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-200/20 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4" />

        <div className="container mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center relative z-10">
          
          {/* Left Column: Text */}
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="text-left"
          >
            <div className="inline-block px-3 py-1 mb-6 text-xs font-semibold tracking-wider text-[#00A3AF] uppercase bg-[#00A3AF]/10 rounded-full">
              Equilibrium collab
            </div>
            
            <h1 className="text-5xl lg:text-6xl font-extrabold text-[#111827] leading-tight mb-6">
              Balance your <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00A3AF] to-[#007f8a]">
                Collaboration.
              </span>
            </h1>

            <p className="text-lg text-gray-500 mb-8 max-w-lg leading-relaxed">
              Experience the future of project management. Real-time sessions, auto-generated notes, and precise manual transcriptions in one workspace.
            </p>

            {/* BUTTON GROUP */}
            <div className="flex flex-col sm:flex-row flex-wrap gap-4">
              <Link href="/sessions" className="group flex items-center justify-center gap-2 bg-[#111827] text-white px-6 py-3.5 rounded-xl font-medium shadow-lg hover:shadow-xl hover:bg-black transition-all">
               Tags
                <ArrowRightIcon className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link href="/auto-transcription" className="group flex items-center justify-center gap-2 bg-[#00A3AF] text-white px-6 py-3.5 rounded-xl font-medium shadow-lg hover:bg-[#008C97] hover:shadow-xl transition-all">
                Auto Transcription
                <SparklesIcon className="w-4 h-4" />
              </Link>

              <Link href="/manual-transcription" className="flex items-center justify-center gap-2 bg-white text-gray-700 border border-[#00A3AF] px-6 py-3.5 rounded-xl font-medium hover:bg-gray-50 transition-all">
                Manual Tool
              </Link>
            </div>
          </motion.div>

          {/* Right Column: Floating Cards Visual */}
          <motion.div 
             initial={{ opacity: 0, scale: 0.9 }}
             animate={{ opacity: 1, scale: 1 }}
             transition={{ duration: 0.8, delay: 0.2 }}
             className="relative hidden lg:block h-[500px]"
          >
             {/* Decorative Card 1 (Background) */}
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-96 bg-white rounded-2xl shadow-2xl border border-gray-100 p-6 rotate-[-6deg] z-10">
                <div className="h-full flex flex-col justify-between opacity-40">
                    <div className="h-4 w-1/2 bg-gray-200 rounded"></div>
                    <div className="space-y-3">
                        <div className="h-2 w-full bg-gray-100 rounded"></div>
                        <div className="h-2 w-full bg-gray-100 rounded"></div>
                    </div>
                </div>
             </div>
             
             {/* Decorative Card 2 (Foreground - DYNAMIC) */}
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-96 bg-white/90 backdrop-blur-md rounded-2xl shadow-2xl border border-gray-100 p-8 rotate-[3deg] z-20 flex flex-col items-center justify-center text-center">
                
                {/* AnimatePresence handles the exit/enter animations of the switching content */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentSlide.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.4, ease: "easeInOut" }}
                    className="flex flex-col items-center"
                  >
                    <div className="w-16 h-16 bg-[#00A3AF]/10 rounded-full flex items-center justify-center mb-6 text-[#00A3AF]">
                        <currentSlide.icon className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{currentSlide.title}</h3>
                    <p className="text-gray-500 text-sm h-10">{currentSlide.desc}</p>
                  </motion.div>
                </AnimatePresence>

                {/* Visual indicator (Dots) - Kept static so it doesn't jump */}
                <div className="mt-8 flex gap-1 justify-center">
                    <span className="w-1.5 h-1.5 bg-[#00A3AF] rounded-full animate-bounce" style={{ animationDelay: '0s' }}/>
                    <span className="w-1.5 h-1.5 bg-[#00A3AF] rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}/>
                    <span className="w-1.5 h-1.5 bg-[#00A3AF] rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}/>
                </div>
             </div>
          </motion.div>

        </div>
      </div>
    </MainLayout>
  );
}