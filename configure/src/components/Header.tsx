import { Menu } from "lucide-react";
import { useEffect, useState } from "react";
import { AccountMenu } from "@/components/AccountMenu";

interface HeaderProps {
  isOpen: boolean;
  toggleSidebar: () => void;
  isHome: boolean;
  title?: string;
}

export function Header({ toggleSidebar, isHome, title }: HeaderProps) {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isTransparent = isHome && isMobile;

  return (
    <header
      className={`sticky top-0 z-20 flex items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8 ${
        isTransparent
          ? "bg-transparent"
          : "border-b border-slate-200/70 bg-white/80 backdrop-blur-md"
      }`}
    >
      <div className="flex items-center gap-3">
        {isMobile && (
          <button
            onClick={toggleSidebar}
            className={`inline-flex items-center justify-center rounded-xl p-2 shadow-sm transition-colors ${
              isHome
                ? "text-white hover:bg-white/10"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Menu size={22} />
          </button>
        )}
        {!isTransparent && title && (
          <div className="leading-tight">
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Configuration
            </p>
            <h1 className="text-lg font-semibold text-slate-900">{title}</h1>
          </div>
        )}
      </div>
      <div className="flex items-center gap-3">
        <AccountMenu variant="header" />
      </div>
    </header>
  );
}