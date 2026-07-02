import Link from "next/link";
import {
  ArrowRight, Play, FileText, Shield, Folder, Sparkles,
  CheckCircle, BarChart2, Clock, Star, Users, Zap, Globe,
  ChevronDown, Menu, Scale, Bell, Lock, TrendingUp, Check,
} from "lucide-react";

// ─── Constants ────────────────────────────────────────────────────────────────

const BRAND = "#6366F1";

// ─── Navbar ───────────────────────────────────────────────────────────────────

function Navbar() {
  const links = ["Product", "Features", "Templates", "Pricing", "Resources", "Company"];
  const hasDropdown = new Set(["Product", "Features", "Resources", "Company"]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-100 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-6 h-16 flex items-center gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0 mr-4">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{background: BRAND}}>
            <Scale className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-[17px] tracking-tight text-gray-900">LegalOS</span>
        </Link>

        {/* Nav */}
        <nav className="hidden md:flex items-center gap-0.5 flex-1">
          {links.map((item) => (
            <button key={item} className="flex items-center gap-1 px-3 py-2 text-[13.5px] text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-50 transition-colors font-medium">
              {item}
              {hasDropdown.has(item) && <ChevronDown className="w-3.5 h-3.5 opacity-50" />}
            </button>
          ))}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2.5 ml-auto shrink-0">
          <Link href="/login" className="hidden sm:block text-[13.5px] font-medium text-gray-600 hover:text-gray-900 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors">
            Sign in
          </Link>
          <Link href="/signup" className="flex items-center gap-1.5 text-[13.5px] font-semibold text-white px-4 py-2 rounded-xl transition-colors" style={{background: BRAND}}>
            Get Started Free <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <button className="md:hidden flex items-center justify-center w-9 h-9 rounded-lg hover:bg-gray-100 transition-colors">
            <Menu className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>
    </header>
  );
}

// ─── Hero visual (floating cards) ────────────────────────────────────────────

function HeroVisual() {
  const circ = 2 * Math.PI * 30;
  const progress = 0.92 * circ;

  return (
    <div className="relative w-full max-w-[520px] h-[500px] select-none">
      {/* Background blob */}
      <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-indigo-50 via-violet-50 to-purple-50" />
      <div
        className="absolute inset-0 rounded-3xl opacity-20"
        style={{
          backgroundImage: "radial-gradient(circle at 1.5px 1.5px, #6366f1 1.5px, transparent 0)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* Notification — top right */}
      <div className="absolute top-7 right-6 bg-white rounded-2xl shadow-lg border border-gray-100 px-3.5 py-2.5 flex items-center gap-2.5 z-20">
        <div className="w-7 h-7 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
          <Check className="w-3.5 h-3.5 text-emerald-600" />
        </div>
        <div>
          <p className="text-[11px] font-bold text-gray-800 leading-tight">MSA Signed</p>
          <p className="text-[10px] text-gray-400 leading-tight">TechNova Solutions</p>
        </div>
      </div>

      {/* Main card — health score + stats */}
      <div className="absolute top-16 left-6 right-6 bg-white rounded-2xl shadow-xl border border-gray-100 p-5 z-10">
        {/* Top row */}
        <div className="flex items-start justify-between mb-5">
          <div>
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Legal Health Score</p>
            <div className="flex items-baseline gap-1.5">
              <span className="text-5xl font-black text-gray-900 leading-none">92</span>
              <span className="text-xl text-gray-300 font-normal">/100</span>
            </div>
            <span className="inline-flex items-center gap-1 mt-2 text-[11px] font-bold px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-full">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Excellent
            </span>
          </div>
          <svg viewBox="0 0 80 80" className="w-20 h-20 shrink-0">
            <circle cx="40" cy="40" r="30" fill="none" stroke="#EEF2FF" strokeWidth="9" />
            <circle
              cx="40" cy="40" r="30"
              fill="none" stroke="#6366F1" strokeWidth="9" strokeLinecap="round"
              strokeDasharray={`${progress} ${circ}`}
              transform="rotate(-90 40 40)"
            />
            <text x="40" y="44" textAnchor="middle" fill="#1e1b4b" fontSize="14" fontWeight="800" fontFamily="sans-serif">92%</text>
          </svg>
        </div>

        {/* Stat mini cards */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { val: "142", label: "Contracts",   sub: "8 expiring", color: "text-indigo-600",  bg: "bg-indigo-50" },
            { val: "24",  label: "Compliance",  sub: "5 overdue",  color: "text-emerald-600", bg: "bg-emerald-50" },
            { val: "356", label: "Documents",   sub: "+12 this wk",color: "text-amber-600",   bg: "bg-amber-50" },
          ].map((s) => (
            <div key={s.label} className={`${s.bg} rounded-xl p-3`}>
              <p className={`text-2xl font-black leading-none ${s.color}`}>{s.val}</p>
              <p className="text-[11px] font-semibold text-gray-600 mt-0.5">{s.label}</p>
              <p className="text-[10px] text-gray-400 mt-0.5">{s.sub}</p>
            </div>
          ))}
        </div>
      </div>

      {/* AI analysis card — floating bottom-right */}
      <div className="absolute bottom-24 right-4 w-[210px] bg-white rounded-2xl shadow-xl border border-gray-100 p-4 z-20">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0" style={{background: BRAND}}>
            <Sparkles className="w-3 h-3 text-white" />
          </div>
          <span className="text-[11px] font-bold text-gray-800">AI Contract Review</span>
        </div>
        <p className="text-[10px] text-gray-400 mb-2.5 font-medium">Vendor Agreement · analysed</p>
        <div className="space-y-1.5">
          {[
            { dot: "bg-red-500",   text: "Uncapped liability clause" },
            { dot: "bg-amber-400", text: "No governing law specified" },
            { dot: "bg-emerald-500", text: "Termination clause — OK" },
          ].map(({ dot, text }) => (
            <div key={text} className="flex items-center gap-2">
              <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${dot}`} />
              <span className="text-[10px] text-gray-600">{text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Compliance deadline chip — bottom-left */}
      <div className="absolute bottom-7 left-6 bg-amber-50 border border-amber-200 rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5 z-20">
        <div className="w-7 h-7 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
          <Bell className="w-3.5 h-3.5 text-amber-600" />
        </div>
        <div>
          <p className="text-[11px] font-bold text-amber-900">GSTR-3B due in 3 days</p>
          <p className="text-[10px] text-amber-600 font-medium">Set reminder →</p>
        </div>
      </div>
    </div>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────

function Hero() {
  return (
    <section className="bg-white pt-16 pb-20">
      <div className="mx-auto max-w-7xl px-6 grid lg:grid-cols-2 gap-16 items-center">
        {/* Left */}
        <div className="max-w-xl">
          <div className="inline-flex items-center gap-2 text-[12px] font-bold px-4 py-1.5 rounded-full border mb-7 text-indigo-700 bg-indigo-50 border-indigo-200">
            <Sparkles className="w-3.5 h-3.5" />
            AI-Powered Legal Operating System
          </div>

          <h1 className="text-5xl lg:text-6xl font-extrabold leading-[1.08] tracking-tight text-gray-900 mb-6">
            The Operating System{" "}
            <br className="hidden lg:block" />
            for Your{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-500 bg-clip-text text-transparent">
              Legal Operations
            </span>
          </h1>

          <p className="text-lg text-gray-500 leading-relaxed mb-8">
            LegalOS helps startups and businesses manage contracts, compliance, documents, and legal workflows in one AI-powered workspace — built specifically for Indian law.
          </p>

          <div className="flex flex-wrap gap-3 mb-12">
            <Link
              href="/signup"
              className="flex items-center gap-2 font-semibold text-white px-6 py-3.5 rounded-xl text-sm transition-all hover:opacity-90 shadow-lg shadow-indigo-200"
              style={{background: `linear-gradient(135deg, ${BRAND} 0%, #7C3AED 100%)`}}
            >
              Start Free — No card needed <ArrowRight className="w-4 h-4" />
            </Link>
            <button className="flex items-center gap-2.5 border border-gray-200 hover:border-gray-300 bg-white text-gray-700 font-semibold px-6 py-3.5 rounded-xl text-sm transition-colors hover:bg-gray-50">
              <div className="w-7 h-7 rounded-full bg-gray-900 flex items-center justify-center shrink-0">
                <Play className="w-3 h-3 text-white fill-white ml-0.5" />
              </div>
              Watch Demo
            </button>
          </div>

          {/* Trust row */}
          <div className="flex flex-wrap gap-x-8 gap-y-3">
            {[
              { icon: Clock,  title: "14-Day Free Trial",    sub: "No credit card required" },
              { icon: Lock,   title: "Bank-grade Security",  sub: "SOC 2 compliant" },
              { icon: Globe,  title: "Built for India",      sub: "GST · MCA · SEBI · RBI" },
            ].map(({ icon: Icon, title, sub }) => (
              <div key={title} className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-gray-500" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-800 leading-tight">{title}</p>
                  <p className="text-[11px] text-gray-400 leading-tight">{sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right */}
        <div className="hidden lg:flex justify-end">
          <HeroVisual />
        </div>
      </div>
    </section>
  );
}

// ─── Stats bar ────────────────────────────────────────────────────────────────

function StatsBar() {
  return (
    <div className="bg-gray-900 py-10">
      <div className="mx-auto max-w-5xl px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
        {[
          { val: "500+",    label: "Businesses trust LegalOS" },
          { val: "50,000+", label: "Contracts managed" },
          { val: "₹100Cr+", label: "Contract value processed" },
          { val: "99.9%",   label: "Platform uptime" },
        ].map(({ val, label }) => (
          <div key={label}>
            <p className="text-3xl font-black text-white mb-1">{val}</p>
            <p className="text-sm text-gray-400">{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Logos ────────────────────────────────────────────────────────────────────

function Logos() {
  return (
    <section className="bg-white border-y border-gray-100 py-12">
      <p className="text-center text-sm font-semibold text-gray-400 uppercase tracking-widest mb-8">
        Trusted by fast-growing companies across India
      </p>
      <div className="mx-auto max-w-5xl px-6 flex items-center justify-center flex-wrap gap-10">
        {[
          { name: "zepto",      style: "text-[#FF3D00] font-black text-2xl" },
          { name: "Razorpay",   style: "text-[#1D6FE8] font-bold text-xl" },
          { name: "ZETWERK",    style: "text-gray-800 font-black text-xl tracking-widest" },
          { name: "innovaccer", style: "text-[#C42B2B] font-bold text-xl" },
          { name: "mamaearth",  style: "text-[#2F9E44] font-extrabold text-xl" },
          { name: "CRED",       style: "text-gray-900 font-black text-xl tracking-wide" },
          { name: "boAt",       style: "text-gray-900 font-black italic text-2xl" },
        ].map(({ name, style }) => (
          <span key={name} className={`${style} opacity-40 hover:opacity-70 transition-opacity cursor-default`}>
            {name}
          </span>
        ))}
      </div>
    </section>
  );
}

// ─── Features ─────────────────────────────────────────────────────────────────

const FEATURES = [
  {
    icon: FileText,
    iconBg: "bg-indigo-50",
    iconColor: "text-indigo-600",
    accentColor: "group-hover:border-indigo-200",
    title: "AI Contract Drafting",
    body: "Generate accurate, India-compliant contracts from 100+ templates in minutes. Customise clauses with AI suggestions.",
    tags: ["NDA", "MSA", "Employment", "SSA", "Founders"],
  },
  {
    icon: Shield,
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-600",
    accentColor: "group-hover:border-emerald-200",
    title: "AI Contract Review",
    body: "Upload any contract and get an instant risk analysis — flagged clauses, missing terms, and plain-English summaries.",
    tags: ["Risk Score", "Clause flags", "Redline suggestions"],
  },
  {
    icon: Clock,
    iconBg: "bg-amber-50",
    iconColor: "text-amber-600",
    accentColor: "group-hover:border-amber-200",
    title: "Compliance Management",
    body: "Never miss a filing. Automated reminders for GST, TDS, ROC, PF/ESI, and all Indian statutory obligations.",
    tags: ["GST", "TDS", "MCA", "ROC", "PF/ESI"],
  },
  {
    icon: Folder,
    iconBg: "bg-sky-50",
    iconColor: "text-sky-600",
    accentColor: "group-hover:border-sky-200",
    title: "Document Vault",
    body: "Securely store, version-control, and share all your legal documents. Full-text search across your entire library.",
    tags: ["Version control", "E-sign", "Sharing"],
  },
  {
    icon: Sparkles,
    iconBg: "bg-violet-50",
    iconColor: "text-violet-600",
    accentColor: "group-hover:border-violet-200",
    title: "AI Legal Assistant",
    body: "Ask any legal question, draft notices, summarise agreements, and research Indian case law — all in one chat.",
    tags: ["Chat", "Research", "Drafting", "Q&A"],
  },
  {
    icon: Scale,
    iconBg: "bg-rose-50",
    iconColor: "text-rose-600",
    accentColor: "group-hover:border-rose-200",
    title: "Legal Notices",
    body: "Draft and send legally sound notices — demand letters, termination notices, cease-and-desist — in minutes.",
    tags: ["Demand notice", "Termination", "C&D"],
  },
];

function Features() {
  return (
    <section className="bg-white py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-sm font-bold uppercase tracking-widest mb-3" style={{color: BRAND}}>
            Everything in one platform
          </p>
          <h2 className="text-4xl font-extrabold text-gray-900 mb-4">
            Everything you need to run legal like a pro
          </h2>
          <p className="text-gray-500 text-lg">
            One platform. Every legal need. Powered by AI built for Indian law.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map(({ icon: Icon, iconBg, iconColor, accentColor, title, body, tags }) => (
            <div key={title} className={`group border border-gray-100 ${accentColor} rounded-2xl p-6 hover:shadow-lg transition-all bg-white`}>
              <div className={`w-12 h-12 rounded-2xl ${iconBg} flex items-center justify-center mb-5`}>
                <Icon className={`w-5 h-5 ${iconColor}`} />
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">{title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed mb-4">{body}</p>
              <div className="flex flex-wrap gap-1.5 mb-5">
                {tags.map((t) => (
                  <span key={t} className="text-[10px] font-semibold px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full">
                    {t}
                  </span>
                ))}
              </div>
              <button className="text-sm font-semibold flex items-center gap-1.5 group-hover:gap-2.5 transition-all" style={{color: BRAND}}>
                Learn more <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Feature spotlight ────────────────────────────────────────────────────────

function SpotlightCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-gray-50 border border-gray-100 p-6 h-full flex items-center justify-center min-h-[280px]">
      {children}
    </div>
  );
}

function AIReviewVisual() {
  const risks = [
    { level: "High",   label: "Uncapped liability — no ceiling on damages",   color: "bg-red-500",   text: "text-red-700",   bg: "bg-red-50" },
    { level: "Medium", label: "Indemnity lacks defence-cost carve-out",        color: "bg-amber-400", text: "text-amber-700", bg: "bg-amber-50" },
    { level: "Low",    label: "Termination notice is 60 days — standard",      color: "bg-emerald-500", text: "text-emerald-700", bg: "bg-emerald-50" },
    { level: "Low",    label: "Karnataka jurisdiction — aligns with defaults",  color: "bg-emerald-500", text: "text-emerald-700", bg: "bg-emerald-50" },
  ];
  return (
    <SpotlightCard>
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs text-gray-400 font-medium">Master Services Agreement</p>
            <p className="text-sm font-bold text-gray-800">Risk Analysis</p>
          </div>
          <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full">
            <div className="w-2 h-2 rounded-full bg-amber-400" />
            <span className="text-[10px] font-bold text-amber-700">2 issues found</span>
          </div>
        </div>
        <div className="space-y-2">
          {risks.map(({ level, label, color, text, bg }) => (
            <div key={label} className={`flex items-start gap-2.5 ${bg} rounded-xl p-3`}>
              <div className={`w-2 h-2 rounded-full mt-1 shrink-0 ${color}`} />
              <div className="flex-1 min-w-0">
                <span className={`text-[9px] font-bold uppercase tracking-wide ${text} block mb-0.5`}>{level}</span>
                <span className="text-[11px] text-gray-700 leading-snug">{label}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold" style={{color: BRAND}}>
          <Sparkles className="w-3.5 h-3.5" />
          Suggest redlines for flagged clauses
        </div>
      </div>
    </SpotlightCard>
  );
}

function ComplianceVisual() {
  const items = [
    { task: "GSTR-3B — June 2026",       days: 2,  color: "bg-red-500",    chip: "bg-red-50 text-red-700",    label: "Overdue" },
    { task: "TDS Return Q4 FY2026",       days: 5,  color: "bg-amber-400",  chip: "bg-amber-50 text-amber-700", label: "5 days left" },
    { task: "PF ECR Challan",             days: 8,  color: "bg-blue-500",   chip: "bg-blue-50 text-blue-700",  label: "8 days left" },
    { task: "ROC Annual Return MCA-21",   days: 22, color: "bg-violet-500", chip: "bg-violet-50 text-violet-700", label: "22 days left" },
    { task: "Advance Tax — Q1 FY2027",    days: 45, color: "bg-gray-300",   chip: "bg-gray-50 text-gray-500",  label: "45 days left" },
  ];
  return (
    <SpotlightCard>
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm font-bold text-gray-800">Compliance Calendar</p>
          <span className="text-[10px] font-bold px-2.5 py-1 bg-red-50 text-red-600 border border-red-100 rounded-full">1 overdue</span>
        </div>
        <div className="space-y-2">
          {items.map(({ task, color, chip, label }) => (
            <div key={task} className="flex items-center gap-3 py-1">
              <div className={`w-1.5 h-8 rounded-full shrink-0 ${color}`} />
              <p className="text-[12px] font-medium text-gray-700 flex-1 truncate">{task}</p>
              <span className={`text-[10px] font-bold px-2 py-1 rounded-full shrink-0 ${chip}`}>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </SpotlightCard>
  );
}

function FeatureSpotlights() {
  const spotlights = [
    {
      badge: "AI Contract Review",
      badgeColor: "text-indigo-600 bg-indigo-50 border-indigo-200",
      headline: "Know exactly what you're signing",
      body: "Upload any contract — NDA, MSA, employment, investment — and LegalOS AI instantly identifies risky clauses, missing provisions, and gives you actionable redline suggestions.",
      bullets: [
        "Risk-scored clause-by-clause analysis",
        "Missing terms flagged automatically",
        "AI-generated counter-suggestions",
        "Comparison against your playbook",
      ],
      visual: <AIReviewVisual />,
      flip: false,
    },
    {
      badge: "Compliance Management",
      badgeColor: "text-emerald-600 bg-emerald-50 border-emerald-200",
      headline: "Never miss a compliance deadline again",
      body: "LegalOS tracks every Indian statutory obligation — GST, TDS, ROC, PF/ESI, Professional Tax, and more. Automated reminders ensure you file on time, every time.",
      bullets: [
        "Pre-configured Indian compliance calendar",
        "Smart reminders 30, 15, and 3 days ahead",
        "Filing status tracker",
        "Multi-entity support",
      ],
      visual: <ComplianceVisual />,
      flip: true,
    },
  ];

  return (
    <section className="bg-gray-50 py-24">
      <div className="mx-auto max-w-7xl px-6 space-y-20">
        {spotlights.map(({ badge, badgeColor, headline, body, bullets, visual, flip }) => (
          <div key={headline} className={`grid lg:grid-cols-2 gap-12 items-center ${flip ? "lg:[&>*:first-child]:order-2" : ""}`}>
            {/* Text */}
            <div className="max-w-lg">
              <span className={`inline-block text-[11px] font-bold px-3 py-1.5 rounded-full border mb-5 ${badgeColor}`}>
                {badge}
              </span>
              <h2 className="text-3xl font-extrabold text-gray-900 mb-4 leading-tight">{headline}</h2>
              <p className="text-gray-500 leading-relaxed mb-7">{body}</p>
              <ul className="space-y-3 mb-8">
                {bullets.map((b) => (
                  <li key={b} className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5" style={{background: BRAND}}>
                      <Check className="w-3 h-3 text-white" />
                    </div>
                    <span className="text-sm text-gray-700">{b}</span>
                  </li>
                ))}
              </ul>
              <Link href="/signup" className="inline-flex items-center gap-2 text-sm font-bold transition-colors" style={{color: BRAND}}>
                See it in action <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            {/* Visual */}
            <div>{visual}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ─── Built for India ──────────────────────────────────────────────────────────

function BuiltForIndia() {
  const regs = [
    { label: "GST",             desc: "GSTR-1, 3B, 9, 9C filings" },
    { label: "TDS / TCS",       desc: "26Q, 27Q, 24Q returns" },
    { label: "MCA / ROC",       desc: "Annual return & event filings" },
    { label: "PF / ESI",        desc: "Monthly ECR & contribution" },
    { label: "SEBI",            desc: "DRHP, disclosures, insider" },
    { label: "Income Tax",      desc: "Advance tax, ITR, 15CA/CB" },
    { label: "MSME",            desc: "Udyam registration & notices" },
    { label: "Shops & Est.",    desc: "State-level registrations" },
  ];

  return (
    <section className="py-24" style={{background: "#0f172a"}}>
      <div className="mx-auto max-w-7xl px-6 grid lg:grid-cols-2 gap-16 items-center">
        {/* Left */}
        <div>
          <span className="inline-block text-[11px] font-bold px-3 py-1.5 rounded-full border mb-6 text-indigo-300 border-indigo-700 bg-indigo-900/50">
            Built for Indian businesses
          </span>
          <h2 className="text-4xl font-extrabold text-white mb-5 leading-tight">
            Every Indian regulation,{" "}
            <span className="text-indigo-400">one platform</span>
          </h2>
          <p className="text-gray-400 text-lg leading-relaxed mb-8">
            From GST filings and TDS returns to MCA compliance and SEBI disclosures — LegalOS is purpose-built around Indian statutory obligations, not adapted from a foreign product.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link href="/signup" className="inline-flex items-center gap-2 font-semibold text-sm px-6 py-3.5 rounded-xl text-white transition-all hover:opacity-90" style={{background: BRAND}}>
              Explore compliance features <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Right — regulation grid */}
        <div className="grid grid-cols-2 gap-3">
          {regs.map(({ label, desc }) => (
            <div key={label} className="rounded-2xl border border-white/10 bg-white/5 p-4 hover:bg-white/10 transition-colors">
              <p className="text-sm font-bold text-white mb-1">{label}</p>
              <p className="text-[12px] text-gray-400">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Testimonials ─────────────────────────────────────────────────────────────

const TESTIMONIALS = [
  {
    quote: "LegalOS caught 3 risky clauses in our Series A SSA that our team had missed. It paid for itself in the first week.",
    name: "Arjun Mehta",
    role: "Co-founder & CEO",
    company: "FinStack India",
    avatar: "AM",
    rating: 5,
  },
  {
    quote: "We cut legal ops spend by 70% while staying fully compliant. GST, TDS, ROC — everything is tracked automatically now.",
    name: "Priya Sharma",
    role: "Head of Legal",
    company: "Veloce Commerce",
    avatar: "PS",
    rating: 5,
  },
  {
    quote: "The AI assistant actually understands Indian law. It cited the correct ICA jurisdiction clause for our Karnataka-based agreements.",
    name: "Rohan Nair",
    role: "Founder",
    company: "BuildRight Technologies",
    avatar: "RN",
    rating: 5,
  },
];

function Testimonials() {
  return (
    <section className="bg-white py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="text-center mb-14">
          <p className="text-sm font-bold uppercase tracking-widest mb-3" style={{color: BRAND}}>
            Customer stories
          </p>
          <h2 className="text-4xl font-extrabold text-gray-900">
            Loved by legal &amp; ops teams
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {TESTIMONIALS.map(({ quote, name, role, company, avatar, rating }) => (
            <div key={name} className="border border-gray-100 rounded-2xl p-7 hover:shadow-lg hover:border-gray-200 transition-all">
              <div className="flex gap-0.5 mb-5">
                {Array.from({ length: rating }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-gray-700 text-[15px] leading-relaxed mb-6">&ldquo;{quote}&rdquo;</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0" style={{background: BRAND}}>
                  {avatar}
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900">{name}</p>
                  <p className="text-xs text-gray-400">{role} · {company}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Pricing ──────────────────────────────────────────────────────────────────

const PLANS = [
  {
    name: "Starter",
    price: "₹2,999",
    period: "/month",
    desc: "For early-stage startups",
    features: [
      "5 AI contract drafts / month",
      "Basic compliance calendar",
      "Document vault (5 GB)",
      "AI contract review (3/month)",
      "Email support",
    ],
    cta: "Start Free Trial",
    href: "/signup",
    highlight: false,
  },
  {
    name: "Scale",
    price: "₹7,999",
    period: "/month",
    desc: "Most popular for growing teams",
    features: [
      "Unlimited AI contract drafts",
      "Full compliance tracking",
      "Unlimited document vault",
      "Unlimited AI reviews",
      "Team collaboration (5 seats)",
      "Priority support",
    ],
    cta: "Start Free Trial",
    href: "/signup",
    highlight: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    desc: "For large organisations",
    features: [
      "Everything in Scale",
      "Custom AI model training",
      "Unlimited team seats",
      "Dedicated account manager",
      "SLA & security review",
      "On-premise option",
    ],
    cta: "Contact Sales",
    href: "/contact",
    highlight: false,
  },
];

function Pricing() {
  return (
    <section className="bg-gray-50 py-24" id="pricing">
      <div className="mx-auto max-w-5xl px-6">
        <div className="text-center mb-14">
          <p className="text-sm font-bold uppercase tracking-widest mb-3" style={{color: BRAND}}>
            Pricing
          </p>
          <h2 className="text-4xl font-extrabold text-gray-900 mb-3">
            Simple, transparent pricing
          </h2>
          <p className="text-gray-500">Start free for 14 days. No credit card required.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {PLANS.map(({ name, price, period, desc, features, cta, href, highlight }) => (
            <div
              key={name}
              className={`rounded-2xl p-8 flex flex-col border ${
                highlight
                  ? "shadow-2xl shadow-indigo-200 border-indigo-300"
                  : "border-gray-200 bg-white"
              }`}
              style={highlight ? {background: `linear-gradient(145deg, ${BRAND} 0%, #7C3AED 100%)`} : {}}
            >
              {highlight && (
                <span className="self-start text-[10px] font-bold bg-white/20 text-white px-3 py-1 rounded-full mb-4">
                  Most Popular
                </span>
              )}
              <p className={`text-sm font-semibold mb-1.5 ${highlight ? "text-white/70" : "text-gray-500"}`}>{name}</p>
              <div className="flex items-end gap-1 mb-1">
                <span className={`text-4xl font-black leading-none ${highlight ? "text-white" : "text-gray-900"}`}>{price}</span>
                <span className={`text-sm pb-0.5 ${highlight ? "text-white/60" : "text-gray-400"}`}>{period}</span>
              </div>
              <p className={`text-xs mb-7 ${highlight ? "text-white/60" : "text-gray-400"}`}>{desc}</p>
              <ul className="space-y-3 flex-1 mb-8">
                {features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <CheckCircle className={`w-4 h-4 shrink-0 mt-0.5 ${highlight ? "text-white/80" : "text-indigo-500"}`} />
                    <span className={`text-sm ${highlight ? "text-white/90" : "text-gray-600"}`}>{f}</span>
                  </li>
                ))}
              </ul>
              <Link
                href={href}
                className={`text-center py-3.5 rounded-xl text-sm font-bold transition-colors ${
                  highlight
                    ? "bg-white text-indigo-600 hover:bg-gray-50"
                    : "text-white hover:opacity-90"
                }`}
                style={!highlight ? {background: BRAND} : {}}
              >
                {cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── FAQ ──────────────────────────────────────────────────────────────────────

const FAQS = [
  {
    q: "Is LegalOS specific to Indian law?",
    a: "Yes. LegalOS is purpose-built for Indian businesses — covering Indian contract law, the Companies Act, GST, TDS, SEBI regulations, and more. All templates, compliance calendars, and AI suggestions are India-specific.",
  },
  {
    q: "Do I need a lawyer to use LegalOS?",
    a: "No. LegalOS is designed for founders, operations teams, and in-house legal teams to handle day-to-day legal work independently. For complex matters we recommend consulting a qualified advocate, and our AI always flags when professional review is advisable.",
  },
  {
    q: "How does the AI contract review work?",
    a: "Upload a PDF or Word document, and our AI reads every clause, scores the risk level, highlights potentially unfavourable terms, and suggests redlines. The entire review takes under 60 seconds.",
  },
  {
    q: "Can I import our existing contracts?",
    a: "Yes — upload PDFs, Word (.docx), or scanned documents. LegalOS extracts metadata (parties, dates, values, renewal terms) automatically and indexes everything for full-text search.",
  },
  {
    q: "How is my data kept secure?",
    a: "All data is encrypted in transit (TLS 1.3) and at rest (AES-256). We are SOC 2 Type II certified, never train AI models on your data, and offer data residency in India on enterprise plans.",
  },
  {
    q: "What compliance standards does LegalOS cover?",
    a: "GST (GSTR-1, 3B, 9, 9C), TDS/TCS (24Q, 26Q, 27Q), MCA/ROC (annual returns, event-based filings), PF/ESI, Professional Tax, Shops & Establishments, Income Tax (ITR, advance tax), and SEBI (for listed entities).",
  },
];

function FAQ() {
  return (
    <section className="bg-white py-24">
      <div className="mx-auto max-w-3xl px-6">
        <div className="text-center mb-14">
          <p className="text-sm font-bold uppercase tracking-widest mb-3" style={{color: BRAND}}>FAQ</p>
          <h2 className="text-4xl font-extrabold text-gray-900">Common questions</h2>
        </div>
        <div className="space-y-3">
          {FAQS.map(({ q, a }) => (
            <details key={q} className="group border border-gray-100 rounded-2xl bg-gray-50 overflow-hidden">
              <summary className="flex items-center justify-between gap-4 px-6 py-4 cursor-pointer list-none select-none">
                <span className="text-sm font-semibold text-gray-800">{q}</span>
                <ChevronDown className="w-4 h-4 text-gray-400 shrink-0 group-open:rotate-180 transition-transform" />
              </summary>
              <div className="px-6 pb-5">
                <p className="text-sm text-gray-500 leading-relaxed">{a}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── How it works ─────────────────────────────────────────────────────────────

function HowItWorks() {
  return (
    <section className="bg-gray-50 py-24">
      <div className="mx-auto max-w-5xl px-6">
        <div className="text-center mb-14">
          <p className="text-sm font-bold uppercase tracking-widest mb-3" style={{color: BRAND}}>How it works</p>
          <h2 className="text-4xl font-extrabold text-gray-900">Up and running in minutes</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              step: "1",
              icon: Users,
              title: "Create your workspace",
              body: "Sign up, set up your company profile, and invite your team. Takes under 5 minutes — no lawyers needed.",
            },
            {
              step: "2",
              icon: FileText,
              title: "Import or draft documents",
              body: "Upload existing contracts or generate new ones from 100+ AI-powered templates built around Indian law.",
            },
            {
              step: "3",
              icon: TrendingUp,
              title: "Stay on top of everything",
              body: "Get automatic compliance reminders, AI risk alerts, and a live legal health score for your business.",
            },
          ].map(({ step, icon: Icon, title, body }) => (
            <div key={step} className="bg-white rounded-2xl border border-gray-100 p-7">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-black shrink-0" style={{background: BRAND}}>
                  {step}
                </div>
                <div className="w-8 h-8 rounded-xl bg-gray-100 flex items-center justify-center">
                  <Icon className="w-4 h-4 text-gray-500" />
                </div>
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">{title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── CTA banner ───────────────────────────────────────────────────────────────

function CTABanner() {
  return (
    <section className="bg-white py-16">
      <div className="mx-auto max-w-7xl px-6">
        <div
          className="rounded-3xl px-12 py-16 text-center text-white"
          style={{background: `linear-gradient(135deg, #4F46E5 0%, #7C3AED 50%, #9333EA 100%)`}}
        >
          <div className="inline-flex items-center gap-2 bg-white/15 px-4 py-1.5 rounded-full text-sm font-semibold mb-6">
            <Zap className="w-4 h-4 text-yellow-300" />
            500+ businesses already onboard
          </div>
          <h2 className="text-4xl lg:text-5xl font-black mb-4 max-w-2xl mx-auto leading-tight">
            Ready to modernise your legal ops?
          </h2>
          <p className="text-white/70 text-lg mb-10 max-w-md mx-auto">
            Start your free trial today. No credit card needed. Cancel anytime.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/signup"
              className="inline-flex items-center justify-center gap-2 bg-white font-bold px-8 py-4 rounded-xl hover:bg-gray-50 transition-colors text-sm"
              style={{color: BRAND}}
            >
              Start Free 14-Day Trial <ArrowRight className="w-4 h-4" />
            </Link>
            <button className="inline-flex items-center justify-center gap-2 border border-white/30 text-white font-semibold px-8 py-4 rounded-xl hover:bg-white/10 transition-colors text-sm">
              Talk to Sales
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────

function Footer() {
  const cols = [
    { heading: "Product",  links: ["Features", "Templates", "Pricing", "Changelog", "Roadmap"] },
    { heading: "Company",  links: ["About us", "Blog", "Careers", "Press", "Contact"] },
    { heading: "Legal",    links: ["Privacy Policy", "Terms of Service", "Security", "Cookie Policy"] },
    { heading: "Support",  links: ["Help Center", "Documentation", "API Docs", "Status"] },
  ];

  return (
    <footer className="bg-gray-50 border-t border-gray-100">
      <div className="mx-auto max-w-7xl px-6 py-14 grid grid-cols-2 md:grid-cols-6 gap-10">
        {/* Brand */}
        <div className="col-span-2">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{background: BRAND}}>
              <Scale className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-[16px] text-gray-900">LegalOS</span>
          </div>
          <p className="text-sm text-gray-400 leading-relaxed max-w-xs mb-5">
            The AI-powered legal operating system for Indian startups and businesses.
          </p>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-xs text-gray-400">All systems operational</span>
          </div>
        </div>

        {/* Link columns */}
        {cols.map(({ heading, links }) => (
          <div key={heading}>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">{heading}</p>
            <ul className="space-y-2.5">
              {links.map((l) => (
                <li key={l}>
                  <a href="#" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">{l}</a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Bottom bar */}
      <div className="border-t border-gray-200 py-5">
        <div className="mx-auto max-w-7xl px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-400">© 2026 LegalOS Technologies Pvt. Ltd. All rights reserved.</p>
          <p className="text-xs text-gray-400">Made with ❤️ in Bengaluru, India 🇮🇳</p>
        </div>
      </div>
    </footer>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white" style={{fontFamily: "var(--font-sans, system-ui, sans-serif)"}}>
      <Navbar />
      <Hero />
      <StatsBar />
      <Logos />
      <Features />
      <FeatureSpotlights />
      <BuiltForIndia />
      <HowItWorks />
      <Testimonials />
      <Pricing />
      <FAQ />
      <CTABanner />
      <Footer />
    </div>
  );
}
