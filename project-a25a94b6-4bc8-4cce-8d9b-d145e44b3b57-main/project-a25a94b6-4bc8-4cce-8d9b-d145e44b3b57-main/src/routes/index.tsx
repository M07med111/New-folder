import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { Scale, Shield, Briefcase, CalendarClock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  beforeLoad: async () => {
    if (typeof window === "undefined") return;
    const { data } = await supabase.auth.getSession();
    if (data.session) throw redirect({ to: "/dashboard" });
  },
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen">
      <header className="container mx-auto flex items-center justify-between px-6 py-6">
        <div className="flex items-center gap-3">
          <div className="grid place-items-center w-10 h-10 rounded-md btn-gold">
            <Scale className="w-5 h-5" />
          </div>
          <span className="text-xl font-display gold-text font-bold">ميزان</span>
        </div>
        <Link to="/login" className="btn-gold px-5 py-2 rounded-md font-semibold">
          تسجيل الدخول
        </Link>
      </header>

      <main className="container mx-auto px-6 pt-16 pb-24 text-center">
        <span className="inline-block px-3 py-1 rounded-full text-xs border border-[var(--gold)]/30 text-[var(--gold)]">
          منصّة المحامين الاحترافية
        </span>
        <h1 className="mt-6 text-5xl md:text-7xl font-bold leading-tight">
          إدارة <span className="gold-text">مكتبك القانوني</span>
          <br /> بأناقة لا تُضاهى
        </h1>
        <p className="mt-6 max-w-2xl mx-auto text-lg text-muted-foreground">
          نظام متكامل لإدارة الموكلين، القضايا، الجلسات، المستندات والمدفوعات. صُمم خصيصاً
          للمحامين الذين يقدّرون التميّز.
        </p>
        <div className="mt-10 flex items-center justify-center gap-4">
          <Link to="/login" className="btn-gold px-7 py-3 rounded-md font-semibold">
            ابدأ الآن
          </Link>
        </div>

        <div className="mt-20 grid sm:grid-cols-2 lg:grid-cols-4 gap-5 text-right">
          {[
            { icon: Briefcase, t: "إدارة القضايا", d: "تتبّع كل قضية بتفاصيلها وحالتها." },
            { icon: CalendarClock, t: "جدول الجلسات", d: "تقويم تفاعلي بتذكيرات ذكية." },
            { icon: Shield, t: "أمان عالي", d: "بياناتك محميّة بأعلى المعايير." },
            { icon: Scale, t: "تقارير مالية", d: "متابعة الأتعاب والمدفوعات بسهولة." },
          ].map((f) => (
            <div key={f.t} className="glass-card p-6">
              <f.icon className="w-7 h-7 text-[var(--gold)]" />
              <h3 className="mt-3 font-bold text-lg">{f.t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{f.d}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
