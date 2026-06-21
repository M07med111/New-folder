import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { TopBar } from "@/components/sidebar";
import { useState } from "react";
import { Plus, X, Briefcase } from "lucide-react";
import { toast } from "sonner";
import { StatusBadge } from "./clients.$id";

export const Route = createFileRoute("/_authenticated/cases")({
  component: CasesPage,
});

function CasesPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");

  const { data: cases = [] } = useQuery({
    queryKey: ["cases", q],
    queryFn: async () => {
      let query = supabase.from("cases").select("*, clients(full_name)").order("created_at", { ascending: false });
      if (q) query = query.ilike("case_number", `%${q}%`);
      return (await query).data ?? [];
    },
  });
  const { data: clients = [] } = useQuery({
    queryKey: ["clients-list"],
    queryFn: async () => (await supabase.from("clients").select("id, full_name").order("full_name")).data ?? [],
  });

  const create = useMutation({
    mutationFn: async (form: any) => {
      const { data: u } = await supabase.auth.getUser();
      const { error } = await supabase.from("cases").insert({ ...form, user_id: u.user!.id });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("تمت إضافة القضية");
      qc.invalidateQueries({ queryKey: ["cases"] });
      setOpen(false);
    },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <div>
      <TopBar>
        <button onClick={() => setOpen(true)} className="btn-gold px-4 py-2 rounded-md font-semibold flex items-center gap-2">
          <Plus className="w-4 h-4" /> قضية جديدة
        </button>
      </TopBar>

      <div className="mb-6">
        <h1 className="text-3xl font-bold">القضايا</h1>
        <p className="text-muted-foreground mt-1">جميع القضايا الموكلة للمكتب</p>
      </div>

      <input placeholder="ابحث برقم القضية..." value={q} onChange={(e) => setQ(e.target.value)}
        className="w-full md:max-w-sm bg-card border border-border rounded-md px-4 py-2.5 text-sm outline-none focus:border-[var(--gold)] mb-5" />

      <div className="glass-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-muted-foreground">
            <tr>
              <th className="text-right p-3">رقم القضية</th>
              <th className="text-right p-3">الموكل</th>
              <th className="text-right p-3">المحكمة</th>
              <th className="text-right p-3">الخصم</th>
              <th className="text-right p-3">الحالة</th>
            </tr>
          </thead>
          <tbody>
            {cases.map((c: any) => (
              <tr key={c.id} className="border-t border-border hover:bg-muted/30">
                <td className="p-3"><Link to="/cases/$id" params={{ id: c.id }} className="text-[var(--gold)] font-semibold">#{c.case_number}</Link></td>
                <td className="p-3">{c.clients?.full_name ?? "—"}</td>
                <td className="p-3">{c.court_name ?? "—"}</td>
                <td className="p-3">{c.opponent_name ?? "—"}</td>
                <td className="p-3"><StatusBadge status={c.status} /></td>
              </tr>
            ))}
            {cases.length === 0 && (
              <tr><td colSpan={5} className="p-10 text-center text-muted-foreground"><Briefcase className="w-8 h-8 mx-auto mb-2 opacity-50" />لا توجد قضايا</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {open && <NewCaseModal clients={clients} onClose={() => setOpen(false)} onSubmit={(f: any) => create.mutate(f)} loading={create.isPending} />}
    </div>
  );
}

function NewCaseModal({ clients, onClose, onSubmit, loading }: any) {
  const [form, setForm] = useState({ client_id: "", case_number: "", court_name: "", opponent_name: "", case_type: "", status: "active", next_session_date: "", notes: "" });
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 backdrop-blur-sm p-4">
      <div className="glass-card w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold">قضية جديدة</h3>
          <button onClick={onClose}><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); const payload = { ...form, next_session_date: form.next_session_date || null }; onSubmit(payload); }} className="space-y-3">
          <Field label="الموكل" required>
            <select required value={form.client_id} onChange={(e) => setForm({ ...form, client_id: e.target.value })} className="input">
              <option value="">اختر موكلاً</option>
              {clients.map((c: any) => <option key={c.id} value={c.id}>{c.full_name}</option>)}
            </select>
          </Field>
          <Field label="رقم القضية" required>
            <input required value={form.case_number} onChange={(e) => setForm({ ...form, case_number: e.target.value })} className="input" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="المحكمة"><input value={form.court_name} onChange={(e) => setForm({ ...form, court_name: e.target.value })} className="input" /></Field>
            <Field label="نوع القضية"><input value={form.case_type} onChange={(e) => setForm({ ...form, case_type: e.target.value })} className="input" /></Field>
          </div>
          <Field label="الخصم"><input value={form.opponent_name} onChange={(e) => setForm({ ...form, opponent_name: e.target.value })} className="input" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="موعد الجلسة القادمة"><input type="datetime-local" value={form.next_session_date} onChange={(e) => setForm({ ...form, next_session_date: e.target.value })} className="input" /></Field>
            <Field label="الحالة">
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="input">
                <option value="active">نشطة</option>
                <option value="pending">معلّقة</option>
                <option value="closed">منتهية</option>
              </select>
            </Field>
          </div>
          <Field label="ملاحظات"><textarea rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="input" /></Field>
          <button disabled={loading} className="btn-gold w-full py-2.5 rounded-md font-bold">{loading ? "..." : "حفظ"}</button>
        </form>
        <style>{`.input{width:100%;background:var(--input);border:1px solid var(--border);border-radius:.5rem;padding:.55rem .75rem;color:var(--foreground);outline:none;font-size:.875rem}.input:focus{border-color:var(--gold)}`}</style>
      </div>
    </div>
  );
}

function Field({ label, children, required }: any) {
  return (
    <label className="block">
      <span className="text-sm text-muted-foreground mb-1 block">{label}{required && <span className="text-[var(--gold)]"> *</span>}</span>
      {children}
    </label>
  );
}
