import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { TopBar } from "@/components/sidebar";
import { Briefcase, Users, CalendarClock, CheckCircle2, Wallet } from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: Dashboard,
});

function Dashboard() {
  const { data } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: async () => {
      const [clients, cases, sessions, closed, payments] = await Promise.all([
        supabase.from("clients").select("*", { count: "exact", head: true }),
        supabase.from("cases").select("*", { count: "exact", head: true }),
        supabase.from("sessions").select("*", { count: "exact", head: true }).gte("session_date", new Date().toISOString()),
        supabase.from("cases").select("*", { count: "exact", head: true }).eq("status", "closed"),
        supabase.from("payments").select("amount,status").eq("status", "pending"),
      ]);
      const pendingTotal = (payments.data ?? []).reduce((s, p) => s + Number(p.amount || 0), 0);
      return {
        clients: clients.count ?? 0,
        cases: cases.count ?? 0,
        upcoming: sessions.count ?? 0,
        closed: closed.count ?? 0,
        pending: pendingTotal,
      };
    },
  });

  const { data: upcoming } = useQuery({
    queryKey: ["upcoming-sessions"],
    queryFn: async () => {
      const { data } = await supabase
        .from("sessions")
        .select("*, cases(case_number, court_name, clients(full_name))")
        .gte("session_date", new Date().toISOString())
        .order("session_date", { ascending: true })
        .limit(5);
      return data ?? [];
    },
  });

  const cards = [
    { label: "إجمالي الموكلين", value: data?.clients ?? 0, icon: Users },
    { label: "إجمالي القضايا", value: data?.cases ?? 0, icon: Briefcase },
    { label: "جلسات قادمة", value: data?.upcoming ?? 0, icon: CalendarClock },
    { label: "قضايا منتهية", value: data?.closed ?? 0, icon: CheckCircle2 },
    { label: "مدفوعات معلّقة", value: `${(data?.pending ?? 0).toLocaleString()} ج.م`, icon: Wallet },
  ];

  return (
    <div>
      <TopBar />
      <div className="mb-8">
        <h1 className="text-3xl font-bold">لوحة التحكم</h1>
        <p className="text-muted-foreground mt-1">نظرة عامة على نشاط المكتب</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {cards.map((c, i) => (
          <motion.div
            key={c.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="glass-card p-5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">{c.label}</span>
              <c.icon className="w-4 h-4 text-[var(--gold)]" />
            </div>
            <div className="mt-3 text-2xl font-bold gold-text">{c.value}</div>
          </motion.div>
        ))}
      </div>

      <div className="mt-10 glass-card p-6">
        <h2 className="text-xl font-bold mb-4">الجلسات القادمة</h2>
        {(!upcoming || upcoming.length === 0) ? (
          <p className="text-muted-foreground text-sm">لا توجد جلسات قادمة.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-muted-foreground border-b border-border">
                <tr><th className="text-right py-2">التاريخ</th><th className="text-right">الموكل</th><th className="text-right">رقم القضية</th><th className="text-right">المحكمة</th></tr>
              </thead>
              <tbody>
                {upcoming.map((s: any) => (
                  <tr key={s.id} className="border-b border-border/50">
                    <td className="py-3">{format(new Date(s.session_date), "yyyy/MM/dd HH:mm")}</td>
                    <td>{s.cases?.clients?.full_name ?? "-"}</td>
                    <td>{s.cases?.case_number ?? "-"}</td>
                    <td>{s.cases?.court_name ?? "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
