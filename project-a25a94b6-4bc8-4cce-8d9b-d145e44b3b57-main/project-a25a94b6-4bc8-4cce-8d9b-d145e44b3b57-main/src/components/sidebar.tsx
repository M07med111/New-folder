import { Link, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, Users, Briefcase, CalendarDays, Wallet, LogOut, Scale, Search } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "@tanstack/react-router";

const items = [
  { to: "/dashboard", label: "لوحة التحكم", icon: LayoutDashboard },
  { to: "/clients", label: "الموكلون", icon: Users },
  { to: "/cases", label: "القضايا", icon: Briefcase },
  { to: "/sessions", label: "الجلسات", icon: CalendarDays },
  { to: "/payments", label: "المدفوعات", icon: Wallet },
];

export function Sidebar({ userEmail }: { userEmail?: string | null }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();

  async function logout() {
    await supabase.auth.signOut();
    navigate({ to: "/" });
  }

  return (
    <aside className="hidden md:flex flex-col w-64 shrink-0 bg-sidebar border-l border-border min-h-screen p-4 sticky top-0">
      <div className="flex items-center gap-3 px-2 py-3">
        <div className="grid place-items-center w-10 h-10 rounded-md btn-gold">
          <Scale className="w-5 h-5" />
        </div>
        <div>
          <div className="font-display gold-text font-bold text-lg leading-none">ميزان</div>
          <div className="text-[11px] text-muted-foreground mt-1">إدارة المكاتب القانونية</div>
        </div>
      </div>

      <nav className="mt-6 space-y-1">
        {items.map((it) => {
          const active = path === it.to || path.startsWith(it.to + "/");
          return (
            <Link key={it.to} to={it.to} className={`nav-link ${active ? "active" : ""}`}>
              <it.icon className="w-4 h-4" />
              <span className="text-sm">{it.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto pt-4 border-t border-border">
        <div className="text-xs text-muted-foreground px-2 truncate">{userEmail}</div>
        <button onClick={logout} className="nav-link w-full mt-2 text-right">
          <LogOut className="w-4 h-4" />
          <span className="text-sm">تسجيل الخروج</span>
        </button>
      </div>
    </aside>
  );
}

export function TopBar({ children }: { children?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 mb-8">
      <div className="relative flex-1 max-w-md">
        <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          placeholder="بحث سريع..."
          className="w-full bg-card border border-border rounded-md pr-10 pl-3 py-2.5 text-sm outline-none focus:border-[var(--gold)]"
        />
      </div>
      {children}
    </div>
  );
}
