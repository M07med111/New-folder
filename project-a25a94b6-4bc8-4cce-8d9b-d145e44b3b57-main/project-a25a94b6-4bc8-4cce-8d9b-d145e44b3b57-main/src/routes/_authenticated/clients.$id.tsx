import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { TopBar } from "@/components/sidebar";
import { ArrowRight, Briefcase, Phone, MapPin, FileText } from "lucide-react";

export const Route = createFileRoute("/_authenticated/clients/$id")({
  component: ClientDetail,
});

function ClientDetail() {
  const { id } = Route.useParams();
  const { data: client } = useQuery({
    queryKey: ["client", id],
    queryFn: async () => (await supabase.from("clients").select("*").eq("id", id).maybeSingle()).data,
  });
  const { data: cases = [] } = useQuery({
    queryKey: ["client-cases", id],
    queryFn: async () => (await supabase.from("cases").select("*").eq("client_id", id).order("created_at", { ascending: false })).data ?? [],
  });

  if (!client) return <div className="p-6 text-muted-foreground">جارٍ التحميل...</div>;

  return (
    <div>
      <TopBar />
      <Link to="/clients" className="text-sm text-muted-foreground hover:text-[var(--gold)] flex items-center gap-1 mb-4">
        <ArrowRight className="w-4 h-4" /> رجوع للموكلين
      </Link>

      <div className="glass-card p-6 mb-6">
        <h1 className="text-2xl font-bold">{client.full_name}</h1>
        <div className="grid sm:grid-cols-3 gap-4 mt-4 text-sm">
          {client.phone && <Info icon={Phone} label="الهاتف" value={client.phone} />}
          {client.national_id && <Info icon={FileText} label="الرقم القومي" value={client.national_id} />}
          {client.address && <Info icon={MapPin} label="العنوان" value={client.address} />}
        </div>
        {client.notes && <p className="mt-5 p-4 bg-muted/50 rounded-md text-sm">{client.notes}</p>}
      </div>

      <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><Briefcase className="w-5 h-5 text-[var(--gold)]" />القضايا</h2>
      <div className="grid md:grid-cols-2 gap-4">
        {cases.map((c) => (
          <Link key={c.id} to="/cases/$id" params={{ id: c.id }} className="glass-card p-4 hover:border-[var(--gold)] transition">
            <div className="flex items-center justify-between">
              <span className="font-bold">قضية #{c.case_number}</span>
              <StatusBadge status={c.status} />
            </div>
            <div className="text-sm text-muted-foreground mt-2">{c.court_name || "—"}</div>
            <div className="text-xs text-muted-foreground mt-1">الخصم: {c.opponent_name || "—"}</div>
          </Link>
        ))}
        {cases.length === 0 && <div className="text-muted-foreground text-sm">لا توجد قضايا.</div>}
      </div>
    </div>
  );
}

function Info({ icon: Icon, label, value }: any) {
  return (
    <div className="flex items-start gap-2">
      <Icon className="w-4 h-4 text-[var(--gold)] mt-0.5" />
      <div>
        <div className="text-xs text-muted-foreground">{label}</div>
        <div>{value}</div>
      </div>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    active: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    pending: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    closed: "bg-zinc-500/15 text-zinc-300 border-zinc-500/30",
  };
  const label: Record<string, string> = { active: "نشطة", pending: "معلّقة", closed: "منتهية" };
  return <span className={`text-xs px-2 py-0.5 rounded-full border ${map[status] ?? map.active}`}>{label[status] ?? status}</span>;
}
