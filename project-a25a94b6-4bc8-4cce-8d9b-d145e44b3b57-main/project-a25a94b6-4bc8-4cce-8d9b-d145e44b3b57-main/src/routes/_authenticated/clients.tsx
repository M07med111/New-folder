import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { TopBar } from "@/components/sidebar";
import { useState } from "react";
import { Plus, UserCircle2, Phone, X } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

export const Route = createFileRoute("/_authenticated/clients")({
  component: ClientsPage,
});

function ClientsPage() {
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);

  const { data: clients = [] } = useQuery({
    queryKey: ["clients", q],
    queryFn: async () => {
      let query = supabase.from("clients").select("*").order("created_at", { ascending: false });
      if (q) query = query.ilike("full_name", `%${q}%`);
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });

  const create = useMutation({
    mutationFn: async (form: any) => {
      const { data: u } = await supabase.auth.getUser();
      const { error } = await supabase.from("clients").insert({ ...form, user_id: u.user!.id });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("تمت إضافة الموكل");
      qc.invalidateQueries({ queryKey: ["clients"] });
      setOpen(false);
    },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <div>
      <TopBar>
        <button onClick={() => setOpen(true)} className="btn-gold px-4 py-2 rounded-md font-semibold flex items-center gap-2">
          <Plus className="w-4 h-4" /> موكل جديد
        </button>
      </TopBar>

      <div className="mb-6">
        <h1 className="text-3xl font-bold">الموكلون</h1>
        <p className="text-muted-foreground mt-1">إدارة جميع موكلي المكتب</p>
      </div>

      <div className="mb-5">
        <input
          placeholder="ابحث بالاسم..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="w-full md:max-w-sm bg-card border border-border rounded-md px-4 py-2.5 text-sm outline-none focus:border-[var(--gold)]"
        />
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {clients.map((c, i) => (
          <motion.div key={c.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
            <Link to="/clients/$id" params={{ id: c.id }} className="glass-card p-5 block hover:border-[var(--gold)] transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-secondary grid place-items-center text-[var(--gold)]">
                  <UserCircle2 className="w-7 h-7" />
                </div>
                <div className="min-w-0">
                  <div className="font-semibold truncate">{c.full_name}</div>
                  <div className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                    <Phone className="w-3 h-3" />{c.phone || "—"}
                  </div>
                </div>
              </div>
              {c.address && <p className="mt-3 text-xs text-muted-foreground line-clamp-2">{c.address}</p>}
            </Link>
          </motion.div>
        ))}
        {clients.length === 0 && (
          <div className="col-span-full glass-card p-10 text-center text-muted-foreground">لا يوجد موكلون بعد. ابدأ بإضافة الأول.</div>
        )}
      </div>

      {open && <NewClientModal onClose={() => setOpen(false)} onSubmit={(f: any) => create.mutate(f)} loading={create.isPending} />}
    </div>
  );
}

function NewClientModal({ onClose, onSubmit, loading }: any) {
  const [form, setForm] = useState({ full_name: "", national_id: "", phone: "", address: "", notes: "" });
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 backdrop-blur-sm p-4">
      <div className="glass-card w-full max-w-lg p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold">إضافة موكل جديد</h3>
          <button onClick={onClose}><X className="w-5 h-5" /></button>
        </div>
        <form
          onSubmit={(e) => { e.preventDefault(); onSubmit(form); }}
          className="space-y-3"
        >
          {[
            ["full_name", "الاسم الكامل", true],
            ["national_id", "الرقم القومي", false],
            ["phone", "رقم الهاتف", false],
            ["address", "العنوان", false],
          ].map(([k, l, req]: any) => (
            <div key={k}>
              <label className="text-sm text-muted-foreground mb-1 block">{l}</label>
              <input
                required={req}
                value={(form as any)[k]}
                onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                className="w-full bg-input border border-border rounded-md px-3 py-2 outline-none focus:border-[var(--gold)]"
              />
            </div>
          ))}
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">ملاحظات</label>
            <textarea rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full bg-input border border-border rounded-md px-3 py-2 outline-none focus:border-[var(--gold)]" />
          </div>
          <button disabled={loading} className="btn-gold w-full py-2.5 rounded-md font-bold">
            {loading ? "..." : "حفظ"}
          </button>
        </form>
      </div>
    </div>
  );
}
