import Sidebar from "@/components/Sidebar/Sidebar";
import Image from "next/image";
import MainLayout from "./(routes)/(main-layout)/layout";

export default function Home() {
  return (
    <div className="flex min-h-screen font-sans bg-zinc-50">
      <MainLayout children={undefined} />
    </div>
  );
}

