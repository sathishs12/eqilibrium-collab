"use client";

import Image from "next/image";
import { useState } from "react";

const menuItems = [
  { id: 1, label: "Home", icon: "/icons/home.png" },
  { id: 2, label: "Dashboard", icon: "/icons/Group.png" },
  { id: 3, label: "User Tick", icon: "/icons/user-tick.png" },
  { id: 4, label: "Documents", icon: "/icons/document.png" },
  { id: 5, label: "Settings", icon: "/icons/Frame.png" },
  { id: 6, label: "User", icon: "/icons/user.png" },
  { id: 7, label: "Users", icon: "/icons/users.png" },
  { id: 8, label: "Pen Tool", icon: "/icons/pen.png" },
];

export default function Sidebar() {
  const [active, setActive] = useState(1);

  return (
    <aside className="w-[72px] h-screen bg-[#111827] flex flex-col justify-between items-center py-5">

      {/* Top logo */}
      <div className="flex flex-col items-center gap-6">
        <div className="w-[40px] h-[40px] relative flex justify-center items-center">
          <div className="absolute w-[35px] h-[35px] bg-[#00A3AF] rounded-full flex items-center justify-center">
            <div className="w-[19px] h-[19px] bg-white rounded-full" />
          </div>
        </div>

        {/* Menu */}
        <div className="flex flex-col gap-6">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActive(item.id)}
              className={`w-[40px] h-[40px] flex items-center justify-center rounded-[10px] transition
                ${active === item.id ? "bg-white/10" : "bg-transparent"}
              `}
            >
              <Image
                src={item.icon}
                alt={item.label}
                width={20}
                height={20}
                // className="invert"
              />
            </button>
          ))}
        </div>
      </div>

      {/* Bottom Profile */}
      <div className="w-[40px] h-[40px] rounded-full overflow-hidden">
        <Image src="/images/user.png" alt="User" width={40} height={40} />
      </div>
    </aside>
  );
}
