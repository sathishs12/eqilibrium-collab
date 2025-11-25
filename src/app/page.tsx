// import Sidebar from "@/components/Sidebar/Sidebar";
// import Image from "next/image";
// import MainLayout from "./(routes)/(main-layout)/layout";

// export default function Home() {
//   return (
//     <div className="flex min-h-screen font-sans bg-zinc-50">
//       <MainLayout children={undefined} />
//     </div>
//   );
// }


"use client";
import MainLayout from "./(routes)/(main-layout)/layout";
import Link from "next/link";
import { motion } from "framer-motion";

export default function Home() {
  return (
    <MainLayout>
      <div className="flex flex-col items-center justify-center h-screen text-center bg-white px-6">

        {/* Animated container */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="max-w-2xl"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-[#111827]">
            Welcome to <span className="text-[#00A3AF]">eqilibrium-collab</span>
          </h1>

          <p className="text-lg md:text-xl mb-8 text-gray-600 leading-relaxed">
            A collaborative platform built for seamless <span className="text-[#00A3AF] font-medium">project management</span>, 
            real-time <span className="text-[#111827] font-medium">team communication</span>, and highly productive workflows.
            Boost your collaboration and manage sessions effortlessly.
          </p>

          {/* Animated Button */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
          >
            <Link
              href="/sessions"
              className="bg-[#00A3AF] hover:bg-[#008B94] text-white px-8 py-3 rounded-lg text-lg shadow-xl transition"
            >
              Go to Sessions
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </MainLayout>
  );
}
