import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { TopBar } from "@/components/sidebar";
import { ArrowRight, CalendarDays, Plus } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";
import { toast } from "sonner";
import { StatusBadge } from "./clients.$id";

export const Route = createFileRoute("/_authenticated/cases/$id")({
  component: CaseDetail,
});

function CaseDetail() {
  const { id } = Route.useParams();
  const qc = useQueryClient();
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");

  const { data: c } = useQuery({
    queryKey: ["case", id],
    queryFn: async () => (await supabase.from("cases").select("*, clients(id, full_name)").eq("id", id).maybeSingle()).data,
  });
  const { data: sessions = [] } = useQuery({
    queryKey: ["case-sessions", id],
    queryFn: async () => (await supabase.from("sessions").select("*").eq("case_id", id).order("session_date", { ascending: false })).data ?? [],
  });

  const addSession = useMutation({
    mutationFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      const { error } = await supabase.from("sessions").insert({
        user_id: u.user!.id, case_id: id, session_date: new Date(date).toISOString(), notes,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("تمت إضافة الجلسة");
      qc.invalidateQueries({ queryKey: ["case-sessions", id] });
      setDate(""); setNotes("");
    },
    onError: (e: any) => toast.error(e.message),
  });

  if (!c) return <div className="p-6 text-muted-foreground">جارٍ التحميل...</div>;

  return (
    <div>
      <TopBar />
      <Link to="/cases" className="text-sm text-muted-foreground hover:text-[var(--gold)] flex items-center gap-1 mb-4">
        <ArrowRight className="w-4 h-4" /> رجوع للقضايا
      </Link>

      <div className="glass-card p-6 mb-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold">قضية #{c.case_number}</h1>
            <Link to="/clients/$id" params={{ id: c.clients?.id }} className="text-sm text-[var(--gold)] mt-1 inline-block">{c.clients?.full_name}</Link>
          </div>
          <StatusBadge status={c.status} />
        </div>
        <div className="grid sm:grid-cols-3 gap-4 mt-5 text-sm">
          <Info label="المحكمة" value={c.court_name} />
          <Info label="الخصم" value={c.opponent_name} />
          <Info label="نوع القضية" value={c.case_type} />
        </div>
        {c.notes && <p className="mt-5 p-4 bg-muted/50 rounded-md text-sm">{c.notes}</p>}
      </div>

      <div className="glass-card p-6">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><CalendarDays className="w-5 h-5 text-[var(--gold)]" />الجلسات</h2>

        <form onSubmit={(e) => { e.preventDefault(); addSession.mutate(); }} className="grid sm:grid-cols-[1fr_1fr_auto] gap-3 mb-6">
          <input required type="datetime-local" value={date} onChange={(e) => setDate(e.target.value)}
            className="bg-input border border-border rounded-md px-3 py-2 outline-none focus:border-[var(--gold)] text-sm" />
          <input placeholder="ملاحظات" value={notes} onChange={(e) => setNotes(e.target.value)}
            className="bg-input border border-border rounded-md px-3 py-2 outline-none focus:border-[var(--gold)] text-sm" />
          <button className="btn-gold px-4 py-2 rounded-md font-semibold flex items-center gap-2"><Plus className="w-4 h-4" />إضافة</button>
        </form>

        <div className="space-y-3">
          {sessions.map((s: any) => (
            <div key={s.id} className="border-r-2 border-[var(--gold)] pr-4 py-2">
              <div className="font-semibold text-sm">{format(new Date(s.session_date), "yyyy/MM/dd — HH:mm")}</div>
              {s.notes && <div className="text-xs text-muted-foreground mt-1">{s.notes}</div>}
            </div>
          ))}
          {sessions.length === 0 && <p className="text-muted-foreground text-sm">لا توجد جلسات بعد.</p>}
        </div>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-0.5">{value || "—"}</div>
    </div>
  );
}
