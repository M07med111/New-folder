import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { TopBar } from "@/components/sidebar";
import { format } from "date-fns";
import { CalendarDays } from "lucide-react";

export const Route = createFileRoute("/_authenticated/sessions")({
  component: SessionsPage,
});

function SessionsPage() {
  const { data: sessions = [] } = useQuery({
    queryKey: ["all-sessions"],
    queryFn: async () => (await supabase.from("sessions")
      .select("*, cases(case_number, court_name, clients(full_name))")
      .order("session_date", { ascending: true })).data ?? [],
  });

  const now = new Date();
  const upcoming = sessions.filter((s: any) => new Date(s.session_date) >= now);
  const past = sessions.filter((s: any) => new Date(s.session_date) < now);

  return (
    <div>
      <TopBar />
      <div className="mb-8">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <CalendarDays className="w-8 h-8 text-[var(--gold)]" /> جدول الجلسات
        </h1>
        <p className="text-muted-foreground mt-1">جميع جلسات المحكمة القادمة والسابقة</p>
      </div>

      <Section title="جلسات قادمة" items={upcoming} highlight />
      <Section title="جلسات سابقة" items={past} />
    </div>
  );
}

function Section({ title, items, highlight }: any) {
  return (
    <div className="glass-card p-6 mb-6">
      <h2 className="font-bold mb-4">{title} ({items.length})</h2>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">لا توجد جلسات.</p>
      ) : (
        <div className="space-y-2">
          {items.map((s: any) => (
            <div key={s.id} className={`p-4 rounded-md border ${highlight ? "border-[var(--gold)]/30 bg-[var(--gold)]/5" : "border-border"}`}>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="font-semibold gold-text">{format(new Date(s.session_date), "EEEE — yyyy/MM/dd HH:mm")}</div>
                <div className="text-sm">قضية #{s.cases?.case_number}</div>
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                {s.cases?.clients?.full_name} • {s.cases?.court_name || "—"}
              </div>
              {s.notes && <div className="text-xs mt-2">{s.notes}</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
