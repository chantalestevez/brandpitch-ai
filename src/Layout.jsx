import React, { useState } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { creatorProfiles } from "@/lib/brandpitchData";
import { useAuth } from "@/lib/AuthContext";
import { useQuery } from "@tanstack/react-query";
import {
  Sparkles,
  User,
  Menu,
  LogOut,
  ChevronRight,
  Send,
  Inbox,
  LayoutTemplate
} from "lucide-react";
import BrandLogo from "@/components/BrandLogo";

const navItems = [
  { name: "Generate Pitch", page: "GenerateEmail", icon: Sparkles },
  { name: "Templates", page: "Templates", icon: LayoutTemplate },
  { name: "Inbox", page: "Inbox", icon: Inbox },
  { name: "Sent", page: "SentEmails", icon: Send },
  { name: "Profile", page: "Profile", icon: User },
];

export default function Layout({ children, currentPageName }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();

  const { data: profile } = useQuery({
    queryKey: ["creatorProfile", user?.id],
    queryFn: creatorProfiles.get,
    enabled: !!user?.id,
  });
  const displayName = profile
    ? [profile.first_name, profile.last_name].filter(Boolean).join(" ") || profile.name || user?.full_name || user?.email?.split("@")[0] || "Creator"
    : user?.full_name || user?.email?.split("@")[0] || "Creator";
  const displayInitial = displayName?.[0]?.toUpperCase() || "U";

  const handleLogout = async () => {
    await logout();
    window.location.assign("/Landing");
  };

  return (
    <div className="min-h-screen bg-[#FAFBFC] flex">
      <style>{`
        :root {
          --accent: #b25ee3;
          --accent-light: #f7edfb;
          --navy: #0F1B2D;
          --navy-light: #1A2B42;
        }
      `}</style>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-[260px] bg-[#0F1B2D] text-white flex flex-col transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="p-6 border-b border-white/10">
          <Link to={createPageUrl("Home")} className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#b25ee3] to-[#c87af0] flex items-center justify-center">
              <BrandLogo size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight">BrandPitch</h1>
                <span className="text-[9px] font-semibold uppercase tracking-widest bg-[#b25ee3]/20 text-[#c87af0] border border-[#b25ee3]/30 rounded-full px-1.5 py-0.5">Beta</span>
              </div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-medium">AI Outreach</p>
            </div>
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const isActive = currentPageName === item.page;
            return (
              <Link
                key={item.page}
                to={createPageUrl(item.page)}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${
                  isActive
                    ? "bg-white/10 text-white"
                    : "text-white/50 hover:text-white hover:bg-white/5"
                }`}
              >
                <item.icon className={`w-[18px] h-[18px] ${isActive ? "text-[#b25ee3]" : ""}`} />
                <span>{item.name}</span>
                {isActive && <ChevronRight className="w-4 h-4 ml-auto text-white/30" />}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#b25ee3] to-[#c87af0] flex items-center justify-center text-xs font-bold shrink-0">
              {displayInitial}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{displayName}</p>
              <p className="text-[11px] text-white/40 truncate">{user?.email || ""}</p>
            </div>
            <button
              onClick={handleLogout}
              title="Log out"
              className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-white transition-colors shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Mobile header */}
        <header className="lg:hidden sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-b border-gray-100 px-4 py-3 flex items-center justify-between">
          <button onClick={() => setSidebarOpen(true)} className="p-2 -ml-2 rounded-lg hover:bg-gray-100">
            <Menu className="w-5 h-5 text-gray-700" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#b25ee3] to-[#c87af0] flex items-center justify-center">
              <BrandLogo size={16} />
            </div>
            <span className="font-bold text-gray-900">BrandPitch</span>
          </div>
          <div className="w-9" />
        </header>

        <main className="flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}
