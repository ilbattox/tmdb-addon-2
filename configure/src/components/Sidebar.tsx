import MultiActionButton from "@/components/MultiActionButton";
import { AccountMenu } from "@/components/AccountMenu";
import { Home, GalleryVerticalEnd, Puzzle, Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import { KoFiDialog } from "react-kofi";
import "react-kofi/dist/styles.css";
import "@/styles/kofi-dialog.css";

type Page = "home" | "catalogs" | "integrations" | "others";

const menuItems = [
  { icon: Home, label: "Home", id: "home" as Page },
  { icon: GalleryVerticalEnd, label: "Catalogs", id: "catalogs" as Page },
  { icon: Puzzle, label: "Integrations", id: "integrations" as Page },
  { icon: Settings, label: "Others", id: "others" as Page },
];

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
}

export function Sidebar({ isOpen, setIsOpen, currentPage, setCurrentPage }: SidebarProps) {
  return (
    <>
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-72 max-w-[85vw] border-r border-white/10 bg-gradient-to-b from-[#0c2138] via-sidebar to-[#081a2e] shadow-2xl transform transition-transform duration-200 ease-in-out",
          isOpen ? "translate-x-0" : "-translate-x-full",
          "md:translate-x-0"
        )}
      >
        <div className="flex h-screen flex-col py-6">
          <div className="mx-5 flex items-center gap-3">
            <img
              src="/logo.png"
              alt="TMDB Logo"
              className="h-12 w-12 rounded-xl shadow-lg shadow-black/30 ring-1 ring-white/10"
            />
            <div className="leading-tight">
              <p className="text-sm font-semibold text-white">TMDB Addon</p>
              <p className="text-[11px] text-slate-400">for Stremio</p>
            </div>
          </div>

          <nav className="mt-8 flex-1 overflow-y-auto">
            <ul className="space-y-1 px-3">
              {menuItems.map((item) => (
                <li key={item.label}>
                  <button
                    onClick={() => {
                      setCurrentPage(item.id);
                      setIsOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all",
                      currentPage === item.id
                        ? "bg-gradient-to-r from-primary/25 to-primary/5 text-white ring-1 ring-primary/30"
                        : "text-slate-400 hover:bg-white/5 hover:text-white"
                    )}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <div className="space-y-3 px-4 pb-4">
            <AccountMenu variant="sidebar" />
            <MultiActionButton />
            <KoFiDialog
              color="#01b4e4"
              textColor="#fff"
              id="mrcanelas"
              label="Support me"
              padding={6}
              iframe={false}
              buttonRadius="6px"
              className="w-full"
            />
          </div>
        </div>
      </div>

      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
