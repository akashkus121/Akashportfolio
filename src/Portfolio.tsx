import React, { Suspense, lazy, useEffect, useRef, useState } from "react";
import {
  Mail,
  Phone,
  Github,
  Linkedin,
  MapPin,
  Menu,
  X,
  ArrowUpRight,
  ExternalLink,
  Box,
  Move,
  Orbit,
  RotateCcw,
  Sparkles,
  Layers,
  Table2,
  GitBranch,
  Download,
  Eye,
  Heart,
  Copy,
  Check,
  Briefcase,
  Sun,
  Moon,
} from "lucide-react";

import type { SceneMode, ThemeMode } from "./components/BlueprintScene3D";
import TiltCard3D from "./components/TiltCard3D";
import MovingProjectGallery, { ProjectSlide } from "./components/MovingProjectGallery";
import StartupLoader from "./components/StartupLoader";
import CustomCursor from "./components/CustomCursor";
import PageHolderAnime, { PageHolderMobileBadge } from "./components/PageHolderAnime";
import { loadPortfolioTelemetry, togglePortfolioLike } from "./services/telemetryService";
import { playThemeSwitchSound } from "./services/soundService";

const BlueprintScene3D = lazy(() => import("./components/BlueprintScene3D"));

import akashPhoto from "./assets/Akash.png";
import akashHoldLeft from "./assets/akash-hold-left.png";
import akashHoldRight from "./assets/akash-hold-right.png";
import akashPresent from "./assets/akash-present.png";
import akashCv from "./assets/Akashcv.pdf";
import stationeryStorefront from "./assets/projects/stationery-storefront.jpg";
import stationeryAdmin from "./assets/projects/stationery-admin.jpg";
import stationeryCheckout from "./assets/projects/stationery-checkout.jpg";
import nivaasaGatehouse from "./assets/projects/nivaasa-gatehouse.jpg";
import nivaasaSla from "./assets/projects/nivaasa-sla.jpg";
import nivaasaMobile from "./assets/projects/nivaasa-mobile.svg";
import nexstorePos from "./assets/projects/nexstore-pos.jpg";
import nexstoreKds from "./assets/projects/nexstore-kds.jpg";
import nexstoreB2b from "./assets/projects/nexstore-b2b.jpg";

/* ------------------------------------------------------------------ */
/*  PALETTE — Blueprint / Spatial 3D Technical-Drawing Themes          */
/* ------------------------------------------------------------------ */
const themes = {
  dark: {
    ink: "#0A1A2E",
    panel: "rgba(15, 36, 64, 0.78)",
    panelSolid: "#0F2440",
    surface: "rgba(7, 19, 35, 0.74)",
    surfacePill: "rgba(10, 26, 46, 0.78)",
    headerBg: "rgba(7, 20, 38, 0.84)",
    headerBorder: "rgba(94, 200, 222, 0.28)",
    drawerBg: "rgba(7, 20, 38, 0.96)",
    line: "#3D6E8F",
    lineBright: "#5EC8DE",
    text: "#EAF0F6",
    muted: "#8CA0B8",
    amber: "#F2A65A",
    ctaText: "#0A1A2E",
    zebra: "rgba(255,255,255,0.02)",
    photoOverlayBg: "rgba(10, 26, 46, 0.82)",
    emerald: "#34D399",
  },
  light: {
    ink: "#F3F7FC",
    panel: "rgba(255, 255, 255, 0.86)",
    panelSolid: "#FFFFFF",
    surface: "rgba(241, 245, 249, 0.9)",
    surfacePill: "rgba(255, 255, 255, 0.92)",
    headerBg: "rgba(255, 255, 255, 0.88)",
    headerBorder: "rgba(2, 132, 199, 0.24)",
    drawerBg: "rgba(255, 255, 255, 0.97)",
    line: "#94A3B8",
    lineBright: "#0284C7",
    text: "#0F172A",
    muted: "#475569",
    amber: "#D97706",
    ctaText: "#FFFFFF",
    zebra: "rgba(15, 23, 42, 0.025)",
    photoOverlayBg: "rgba(255, 255, 255, 0.92)",
    emerald: "#059669",
  },
};

type ThemePalette = (typeof themes)["dark"];

const mono = "'JetBrains Mono', ui-monospace, monospace";
const display = "'Space Grotesk', sans-serif";
const body = "'Inter', sans-serif";

/* ------------------------------------------------------------------ */
/*  DATA                                                               */
/* ------------------------------------------------------------------ */
const sheets = [
  { id: "about", num: "01", label: "ABOUT" },
  { id: "experience", num: "02", label: "EXPERIENCE" },
  { id: "projects", num: "03", label: "PROJECTS" },
  { id: "skills", num: "04", label: "SKILLS" },
  { id: "education", num: "05", label: "EDUCATION" },
  { id: "contact", num: "06", label: "CONTACT" },
];

const skills = [
  { item: "01", name: "C#", cat: "Language" },
  { item: "02", name: "TypeScript", cat: "Language" },
  { item: "03", name: "JavaScript (ES6+)", cat: "Language" },
  { item: "04", name: "SQL / HTML5 / CSS3", cat: "Language" },
  { item: "05", name: "ASP.NET Core 8 / 10", cat: "Backend" },
  { item: "06", name: ".NET Framework 4.x", cat: "Backend" },
  { item: "07", name: "ASP.NET Web API & MVC", cat: "Backend" },
  { item: "08", name: "Entity Framework Core 9", cat: "Backend" },
  { item: "09", name: "SignalR & Server-Sent Events (SSE)", cat: "Backend" },
  { item: "10", name: "LINQ & REST APIs", cat: "Backend" },
  { item: "11", name: "Node.js", cat: "Backend" },
  { item: "12", name: "React 19 & Vite", cat: "Frontend" },
  { item: "13", name: "Zustand · IndexedDB Offline Sync", cat: "Frontend" },
  { item: "14", name: "Capacitor 8 (Android APK)", cat: "Frontend" },
  { item: "15", name: "Tailwind CSS & Bootstrap", cat: "Frontend" },
  { item: "16", name: "PostgreSQL (Supabase / Npgsql)", cat: "Database" },
  { item: "17", name: "SQL Server", cat: "Database" },
  { item: "18", name: "Upstash Redis (MQ & Distributed Cache)", cat: "Database" },
  { item: "19", name: "MongoDB", cat: "Database" },
  { item: "20", name: "JWT / Phone OTP / Signed Magic Links", cat: "Security" },
  { item: "21", name: "Multi-Tenant RBAC & Session Mgmt", cat: "Security" },
  { item: "22", name: "Docker · Render · Vercel", cat: "Tooling" },
  { item: "23", name: "Git · GitHub · GitHub Actions", cat: "Tooling" },
  { item: "24", name: "QuestPDF · ClosedXML · Cloudinary", cat: "Tooling" },
  { item: "25", name: "Postman · Visual Studio", cat: "Tooling" },
];

const skillCategories = ["All", "Language", "Backend", "Frontend", "Database", "Security", "Tooling"];

const skillDeckMeta: Record<string, { code: string; summary: string }> = {
  Language: {
    code: "MOD-01",
    summary: "Strongly-typed backend & frontend foundations",
  },
  Backend: {
    code: "MOD-02",
    summary: "High-throughput APIs, background workers & real-time streams",
  },
  Frontend: {
    code: "MOD-03",
    summary: "Responsive web interfaces & Capacitor native mobile builds",
  },
  Database: {
    code: "MOD-04",
    summary: "Relational persistence, Redis message queues & dual-layer caching",
  },
  Security: {
    code: "MOD-05",
    summary: "Tenant-isolated RBAC, OTP, JWT & cryptographic magic links",
  },
  Tooling: {
    code: "MOD-06",
    summary: "Containers, CI/CD pipelines, PDF/Excel engines & media hosting",
  },
};

interface ProjectItem {
  name: string;
  stack: string[];
  blurb: string;
  pipeline: string[];
  points: string[];
  href?: string;
  repoHref?: string;
  slides: ProjectSlide[];
}

const projects: ProjectItem[] = [
  {
    name: "Lumina Atelier — Executive Stationery & Workspace System",
    stack: [
      "ASP.NET Core 8",
      "React 19",
      "TypeScript",
      "PostgreSQL (Supabase)",
      "Upstash Redis MQ",
      "SSE",
      "QuestPDF",
      "ClosedXML",
      "Docker",
    ],
    blurb:
      "Enterprise-grade stationery & workspace management platform featuring zero-downtime checkout via an Upstash Redis Message Queue, dual-layer caching, real-time Server-Sent Events (SSE) stock sync, and automated PDF/Excel sales intelligence.",
    pipeline: [
      "Checkout",
      "DB Health Check",
      "Upstash Redis LPUSH",
      "PendingQueueProcessor (15s)",
      "SSE Live Sync",
    ],
    points: [
      "Zero-Downtime Checkout & Redis MQ: Routes orders to Upstash Redis (LPUSH orders:pending + orders:user:{id}) during DB timeouts, with PendingQueueProcessorService draining queued orders every 15s for a 0ms lost-orders guarantee",
      "Dual-Layer Product Caching & Targeted SSE: Combines backend Redis caching (products:id:{id}) with frontend in-memory caching for 0ms category switching, 350ms debounced search, and /api/events/stream in-memory stock updates",
      "Executive Customer Storefront: Static 4-product Best Sellers grid, stock-aware cart steppers ([-] Qty [+]), floating Cart & My Orders FABs, and UPI / Card / COD checkout formatted in Rs.",
      "5-Tab Admin Management Suite: Quick-stock steppers, low-stock alerts, live CSV batch ingestion with validation badges, daily KPIs (Gross Revenue, AOV, Units Sold), plus 1-click QuestPDF statements and ClosedXML Excel reports",
    ],
    href: "https://stationary-new-ten.vercel.app/",
    slides: [
      {
        src: stationeryStorefront,
        label: "STOREFRONT",
        caption: "Executive catalog, 0ms cached category switching & stock-aware cart steppers",
      },
      {
        src: stationeryAdmin,
        label: "ADMIN SSE",
        caption: "5-tab Admin Suite with /api/events/stream SSE telemetry & batch CSV ingestion",
      },
      {
        src: stationeryCheckout,
        label: "MQ & REPORTS",
        caption: "Zero-downtime UPI / Card / COD checkout + QuestPDF & ClosedXML statements",
      },
    ],
  },
  {
    name: "Nivaasa — Smart Apartment Society & Gate Security",
    stack: [
      "ASP.NET Core 10",
      "React 19",
      "TypeScript",
      "Supabase PostgreSQL",
      "Capacitor 8",
      "SignalR & SSE",
    ],
    blurb:
      "Modern residential ERP, exclusive Gatehouse security console, and automated facilities platform engineered for gated communities — unifying zero-friction OTP/magic-link identity, instant visitor admission, SLA-driven maintenance, and Android mobile apps.",
    pipeline: [
      "Occupied Flat Pass",
      "Resident Doorbell",
      "Direct Admission",
      "15m SLA Escalation",
      "Photo Proof",
    ],
    points: [
      "Security Gatehouse with Instant Direct Admission: Occupied-only flat validation, real-time doorbell push via SignalR/SSE, automatic Inside Premises admission with audible chime & voice alert, and exit audit logs",
      "Strict 6-role RBAC & Multi-Society Tenant Isolation across SuperAdmin, Admin, Manager, Resident, Worker, and exclusive Security Gatekeeper routes",
      "Smart Staff Assignment & 15-Minute SLA Auto-Escalation matching technician skills/blocks with lowest active workload, auto-reassigning unaccepted tickets, plus completion photo proof & 1–5★ resident ratings",
      "Zero-friction identity with one-tap phone OTP and cryptographic signed Magic Links (/worker/task?token=...) for passwordless field-worker execution",
      "Community Feed, Pinned Notices, Event RSVPs, Resident Marketplace, and native Android APK packaged with Capacitor 8 (offline caching + push notifications)",
    ],
    href: "https://nivaasa-nu.vercel.app/",
    repoHref: "https://github.com/akashkus121/Nivaasa",
    slides: [
      {
        src: nivaasaGatehouse,
        label: "GATEHOUSE",
        caption: "Exclusive Security console with occupied-flat validation & instant admission",
      },
      {
        src: nivaasaSla,
        label: "15M SLA & OPS",
        caption: "Skill-matched dispatch, 15-min SLA escalation & photo resolution proof",
      },
      {
        src: nivaasaMobile,
        label: "MOBILE & FEED",
        caption: "Capacitor 8 Android doorbell approvals, community notices & marketplace",
      },
    ],
  },
  {
    name: "Tillveda — Multi-Tenant POS, Inventory & Supply Chain",
    stack: [
      "ASP.NET Core 8",
      "EF Core 8",
      "React 18",
      "TypeScript",
      "Tailwind v4",
      "Zustand",
      "IndexedDB",
      "PostgreSQL / SQL Server",
      "SSE",
    ],
    blurb:
      "Multi-tenant B2B retail & restaurant ERP combining an offline-capable Point of Sale (POS), real-time Kitchen Display System (KDS), Customer Pickup TV display, B2B Vendor Procurement Portal, and AI inventory forecasting.",
    pipeline: [
      "Brand & Outlet",
      "POS Offline Queue",
      "BOM Deduction",
      "KDS SSE Stream",
      "Vendor PO / GRN",
    ],
    points: [
      "5-Tier Multi-Tenant RBAC: Enforces strict Brand, Outlet, and Vendor isolation across SuperAdmin, Brand Admin, Outlet Manager, Cashier, and B2B Vendor accounts using 15m JWT access tokens + 7d HttpOnly refresh cookies and cross-tab BroadcastChannel auth sync",
      "Offline-First POS & Finished-First BOM Engine: Queues counter sales, stock adjustments, and wastage in IndexedDB with ClientTransactionId idempotency, auto-deducts 3-level composite BOM recipes, prints 80mm/58mm thermal receipts, and supports void/discard stock restoration",
      "Real-Time KDS & Pickup TV Display: Streams ticket transitions (Pending -> Preparing -> Ready -> Completed) via /api/kds/stream SSE with event replay, audio/speech chimes, and standalone TV pickup board (?view=customer-display)",
      "Dine-In Table Management & Split Billing: Supports dining table floor tracking, live table orders, SKU/barcode counter billing, customer CRM profiles, and multi-payment settlements",
      "Central Brand Catalog & Differential Outlet Pricing: Maps master Saleable & Non-Saleable raw materials across outlets with per-outlet selling prices, enable/disable toggles, UOM conversions (Pcs/Kg/g/L/ml/m/Box), and cashier saleable-only isolation",
      "B2B Vendor Procurement & Inter-Outlet Transfers: Full Indent/PO lifecycle (Submitted -> Dispatched Delivery Challan -> GRN Received), PO payment tracking, and inter-outlet stock transfers",
      "Daily Closing, Wastage & Bulk CSV Ops: Atomic CSV bulk item creation and stock updates with live client preview, idempotent wastage declarations, and frozen DailyClosingStock EOD snapshots across Sales, Billing, Customer & Settlement reports",
      "AI Operations Assistant & Dual-DB Portability: Gemini-powered (with deterministic fallback) 14-day burn-rate stockout predictions, automated PO drafts, EOD briefings, plus configurable PostgreSQL <-> SQL Server EF Core provider switching",
    ],
    href: "https://tillveda.vercel.app/",
    repoHref: "https://github.com/akashkus121/ERP",
    slides: [
      {
        src: nexstorePos,
        label: "POS & RECEIPT",
        caption: "Fast counter billing, IndexedDB offline queue & 80mm thermal receipt",
      },
      {
        src: nexstoreKds,
        label: "KDS & TV",
        caption: "Live SSE Kitchen Display System & Customer Pickup TV token board",
      },
      {
        src: nexstoreB2b,
        label: "B2B & AI OPS",
        caption: "Vendor PO/Challan/GRN lifecycle & 14-day AI burn-rate stockout forecast",
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/*  UTILITIES                                                          */
/* ------------------------------------------------------------------ */
function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const fn = () => setReduced(mq.matches);
    mq.addEventListener?.("change", fn);
    return () => mq.removeEventListener?.("change", fn);
  }, []);
  return reduced;
}

function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) {
      setShow(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          window.setTimeout(() => setShow(true), delay);
          obs.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [delay, reduced]);

  return (
    <div ref={ref} className={`reveal ${show ? "show" : ""} ${className}`}>
      {children}
    </div>
  );
}

function CornerMark({
  style = {},
  color = "#5EC8DE",
}: {
  style?: React.CSSProperties;
  color?: string;
}) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      style={{ position: "absolute", pointerEvents: "none", ...style }}
    >
      <line x1="7" y1="0" x2="7" y2="14" stroke={color} strokeWidth="1" opacity="0.65" />
      <line x1="0" y1="7" x2="14" y2="7" stroke={color} strokeWidth="1" opacity="0.65" />
    </svg>
  );
}

function SheetHeader({
  num,
  label,
  title,
  subtitle,
  palette,
}: {
  num: string;
  label: string;
  title: string;
  subtitle?: string;
  palette: ThemePalette;
}) {
  return (
    <div className="mb-8 md:mb-12">
      <div className="flex items-center gap-3 mb-3">
        <span
          style={{ color: palette.amber, fontFamily: mono, letterSpacing: "0.25em" }}
          className="text-xs"
        >
          SHEET {num}
        </span>
        <span style={{ backgroundColor: palette.line, opacity: 0.35 }} className="h-px flex-1" />
        <span
          style={{ color: palette.muted, fontFamily: mono, letterSpacing: "0.2em" }}
          className="text-xs hidden sm:inline"
        >
          {label}
        </span>
      </div>
      <h2
        style={{ color: palette.text, fontFamily: display }}
        className="text-2xl sm:text-3xl md:text-4xl font-semibold"
      >
        {title}
      </h2>
      {subtitle && (
        <p
          style={{ color: palette.muted, fontFamily: body }}
          className="mt-3 max-w-2xl text-sm md:text-base leading-relaxed"
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  MAIN COMPONENT                                                     */
/* ------------------------------------------------------------------ */
export default function Portfolio() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      return localStorage.getItem("ak_portfolio_theme") === "light" ? "light" : "dark";
    } catch {
      return "dark";
    }
  });
  const palette = themes[theme];
  const isLight = theme === "light";

  const [loaderDone, setLoaderDone] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSheet, setActiveSheet] = useState("about");
  const [sceneMode, setSceneMode] = useState<SceneMode>("ambient");
  const [resetSignal, setResetSignal] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [selectedSkillCat, setSelectedSkillCat] = useState("All");
  const [skillView, setSkillView] = useState<"deck" | "table">("deck");
  const [viewsCount, setViewsCount] = useState<number>(1);
  const [likesCount, setLikesCount] = useState<number>(0);
  const [hasLiked, setHasLiked] = useState<boolean>(false);
  const [likePulse, setLikePulse] = useState(false);
  const [copiedField, setCopiedField] = useState<"email" | "phone" | null>(null);

  const handleToggleTheme = () => {
    const next: ThemeMode = theme === "dark" ? "light" : "dark";
    setTheme(next);
    try {
      localStorage.setItem("ak_portfolio_theme", next);
    } catch {
      // ignore storage errors
    }
    playThemeSwitchSound(next);
  };

  useEffect(() => {
    document.body.style.backgroundColor = palette.ink;
    document.body.style.color = palette.text;
  }, [palette.ink, palette.text]);

  const handleCopy = async (field: "email" | "phone", value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // Clipboard fallback ignored if restricted
    }
  };

  useEffect(() => {
    document.title = "Akash Kushwaha — Full-Stack Software Engineer";
    loadPortfolioTelemetry().then((data) => {
      setViewsCount(data.views);
      setLikesCount(data.likes);
      setHasLiked(data.hasLiked);
    });
  }, []);

  const handleToggleLike = async () => {
    setLikePulse(true);
    window.setTimeout(() => setLikePulse(false), 450);
    const prevLiked = hasLiked;
    setHasLiked(!prevLiked);
    setLikesCount((c) => Math.max(0, c + (prevLiked ? -1 : 1)));
    const updated = await togglePortfolioLike(prevLiked);
    setLikesCount(updated.likes);
    setHasLiked(updated.hasLiked);
  };

  useEffect(() => {
    const onScroll = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      setScrollProgress(Math.min(1, Math.max(0, window.scrollY / maxScroll)));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = sheets
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSheet(entry.target.id);
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((s) => obs.observe(s));
    return () => obs.disconnect();
  }, []);

  const scrollTo = (id: string) => {
    setMobileOpen(false);
    setSceneMode("ambient");
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const filteredSkills =
    selectedSkillCat === "All"
      ? skills
      : skills.filter((s) => s.cat === selectedSkillCat);

  const isInteractive3D = sceneMode !== "ambient";

  return (
    <div
      className={`${
        isLight ? "grid-paper-light" : "grid-paper"
      } relative min-h-screen w-full overflow-x-hidden transition-colors duration-300`}
      style={{ backgroundColor: palette.ink, color: palette.text, fontFamily: body }}
    >
      {/* ---------------------------------------------------------- STARTUP LOADER & CUSTOM CURSOR */}
      {!loaderDone && (
        <StartupLoader
          avatarSrc={akashPhoto}
          theme={theme}
          onComplete={() => setLoaderDone(true)}
        />
      )}
      <CustomCursor theme={theme} />

      {/* ---------------------------------------------------------- 3D WEBGL SCENE */}
      <Suspense fallback={null}>
        <BlueprintScene3D
          mode={sceneMode}
          resetSignal={resetSignal}
          scrollProgress={scrollProgress}
          theme={theme}
        />
      </Suspense>

      {/* ---------------------------------------------------------- FLOATING SPATIAL GLASS HEADER */}
      <header className="fixed top-3 inset-x-0 z-50 px-3 sm:px-6 pointer-events-none">
        <div
          className="pointer-events-auto max-w-6xl mx-auto rounded-2xl border backdrop-blur-2xl overflow-hidden transition-all duration-300"
          style={{
            backgroundColor: palette.headerBg,
            borderColor: palette.headerBorder,
            boxShadow: isLight
              ? "0 16px 40px -12px rgba(15, 23, 42, 0.14), 0 0 24px -10px rgba(2, 132, 199, 0.18)"
              : "0 16px 45px -12px rgba(0, 0, 0, 0.78), 0 0 28px -10px rgba(94, 200, 222, 0.25)",
          }}
        >
          <div className="px-3.5 sm:px-5 h-14 sm:h-16 flex items-center justify-between gap-2">
            {/* Brand Identity with Live Avatar */}
            <button
              type="button"
              onClick={() => scrollTo("hero")}
              className="flex items-center gap-2.5 group whitespace-nowrap shrink-0"
            >
              <div className="relative">
                <img
                  src={akashPhoto}
                  alt="Akash Kushwaha"
                  className="h-8 w-8 sm:h-9 sm:w-9 rounded-full object-cover object-top ring-2 transition-all"
                  style={{
                    boxShadow: `0 0 0 2px ${palette.lineBright}88`,
                  }}
                />
                <span
                  className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 animate-pulse"
                  style={{ outlineColor: palette.ink }}
                />
              </div>
              <div className="text-left leading-tight">
                <span
                  style={{ fontFamily: display, color: palette.text }}
                  className="text-sm sm:text-base font-bold tracking-tight block"
                >
                  Akash<span style={{ color: palette.lineBright }}>.dev</span>
                </span>
                <span
                  style={{ fontFamily: mono, color: palette.muted }}
                  className="hidden sm:block text-[9px] tracking-[0.16em]"
                >
                  .NET · REACT · 3D
                </span>
              </div>
            </button>

            {/* Center Pill Nav Rail */}
            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex items-center gap-1 rounded-full p-1 border"
              style={{
                backgroundColor: palette.surfacePill,
                borderColor: `${palette.line}45`,
              }}
            >
              {sheets.map((s) => {
                const isActive = activeSheet === s.id;
                const cleanLabel = s.label.charAt(0) + s.label.slice(1).toLowerCase();
                return (
                  <button
                    type="button"
                    key={s.id}
                    onClick={() => scrollTo(s.id)}
                    style={{
                      fontFamily: body,
                      color: isActive ? palette.text : palette.muted,
                      background: isActive
                        ? isLight
                          ? "linear-gradient(90deg, rgba(2,132,199,0.16), rgba(217,119,6,0.16))"
                          : "linear-gradient(90deg, rgba(94,200,222,0.22), rgba(242,166,90,0.22))"
                        : "transparent",
                      borderColor: isActive ? `${palette.lineBright}65` : "transparent",
                      boxShadow: isActive ? `0 0 14px ${palette.lineBright}2e` : "none",
                    }}
                    className="text-xs font-medium px-2.5 xl:px-3 py-1.5 rounded-full border transition-all duration-200 whitespace-nowrap shrink-0"
                  >
                    {cleanLabel}
                  </button>
                );
              })}
            </nav>

            {/* Right Action Cluster (Desktop) */}
            <div className="hidden lg:flex items-center gap-1.5 xl:gap-2 shrink-0">
              {/* Theme Switcher with Sound */}
              <button
                type="button"
                onClick={handleToggleTheme}
                aria-label={isLight ? "Switch to dark theme" : "Switch to light theme"}
                title={isLight ? "Switch to Dark Theme (Sound)" : "Switch to Light Theme (Sound)"}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border text-[11px] transition-all hover:scale-105 whitespace-nowrap shrink-0"
                style={{
                  borderColor: `${palette.line}65`,
                  backgroundColor: palette.surfacePill,
                  color: palette.amber,
                  fontFamily: mono,
                }}
              >
                {isLight ? <Moon size={13} /> : <Sun size={13} />}
                <span className="hidden xl:inline">{isLight ? "DARK" : "LIGHT"}</span>
              </button>

              <div
                className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-full border text-[11px] whitespace-nowrap shrink-0"
                style={{
                  borderColor: `${palette.line}55`,
                  backgroundColor: palette.surfacePill,
                  fontFamily: mono,
                }}
                title="Portfolio Views & Likes"
              >
                <span className="inline-flex items-center gap-1" style={{ color: palette.muted }}>
                  <Eye size={12} color={palette.lineBright} />
                  <span style={{ color: palette.text }}>{viewsCount}</span>
                </span>
                <span className="h-3 w-px" style={{ backgroundColor: `${palette.line}55` }} />
                <button
                  type="button"
                  onClick={handleToggleLike}
                  data-cursor="like"
                  aria-label={hasLiked ? "Unlike portfolio" : "Like portfolio"}
                  className={`inline-flex items-center gap-1 transition-transform ${
                    likePulse ? "scale-125" : "hover:scale-105"
                  }`}
                  style={{ color: hasLiked ? "#E11D48" : palette.amber }}
                >
                  <Heart size={12} fill={hasLiked ? "#E11D48" : "none"} />
                  <span>{likesCount}</span>
                </button>
              </div>

              <a
                href={akashCv}
                download="Akash_Kushwaha_CV.pdf"
                style={{
                  borderColor: `${palette.lineBright}75`,
                  color: palette.lineBright,
                  fontFamily: mono,
                }}
                className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 border rounded-full transition-colors whitespace-nowrap shrink-0"
              >
                <Download size={13} /> CV
              </a>

              <a
                href="mailto:908akashkushwaha@gmail.com"
                style={{
                  backgroundColor: palette.amber,
                  color: palette.ctaText,
                  fontFamily: mono,
                  boxShadow: `0 0 18px ${palette.amber}44`,
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold px-3.5 py-1.5 rounded-full hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
              >
                Hire Me <ArrowUpRight size={13} />
              </a>
            </div>

            {/* Right Action Cluster (Mobile & Tablet) */}
            <div className="lg:hidden flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleToggleTheme}
                aria-label={isLight ? "Switch to dark theme" : "Switch to light theme"}
                className="p-2 rounded-full border transition-transform active:scale-95"
                style={{
                  borderColor: `${palette.line}65`,
                  backgroundColor: palette.surfacePill,
                  color: palette.amber,
                }}
              >
                {isLight ? <Moon size={15} /> : <Sun size={15} />}
              </button>
              <button
                type="button"
                onClick={handleToggleLike}
                data-cursor="like"
                aria-label="Like portfolio"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border text-[11px] font-mono whitespace-nowrap"
                style={{
                  borderColor: `${palette.line}60`,
                  backgroundColor: palette.surfacePill,
                  color: hasLiked ? "#E11D48" : palette.amber,
                }}
              >
                <Heart size={12} fill={hasLiked ? "#E11D48" : "none"} />
                <span>{likesCount}</span>
              </button>
              <a
                href={akashCv}
                download="Akash_Kushwaha_CV.pdf"
                aria-label="Download CV"
                style={{
                  borderColor: `${palette.lineBright}70`,
                  color: palette.lineBright,
                  fontFamily: mono,
                }}
                className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1.5 border rounded-full whitespace-nowrap"
              >
                <Download size={12} /> CV
              </a>
              <button
                type="button"
                className="p-2 rounded-full border"
                style={{
                  borderColor: `${palette.line}55`,
                  backgroundColor: palette.surfacePill,
                }}
                onClick={() => setMobileOpen((v) => !v)}
                aria-label="Toggle menu"
              >
                {mobileOpen ? (
                  <X size={18} color={palette.text} />
                ) : (
                  <Menu size={18} color={palette.text} />
                )}
              </button>
            </div>
          </div>

          {/* Sleek Scroll Progress Laser Line */}
          <div className="h-[2px] w-full" style={{ backgroundColor: `${palette.line}28` }}>
            <div
              className="h-full transition-[width] duration-75"
              style={{
                width: `${Math.round(scrollProgress * 100)}%`,
                background: `linear-gradient(90deg, ${palette.lineBright}, ${palette.amber})`,
              }}
            />
          </div>

          {/* Mobile Glass Drawer */}
          {mobileOpen && (
            <div
              className="lg:hidden px-4 py-4 backdrop-blur-2xl"
              style={{
                backgroundColor: palette.drawerBg,
                borderTop: `1px solid ${palette.line}33`,
              }}
            >
              <div className="grid grid-cols-2 gap-2">
                {sheets.map((s) => {
                  const isActive = activeSheet === s.id;
                  const cleanLabel = s.label.charAt(0) + s.label.slice(1).toLowerCase();
                  return (
                    <button
                      type="button"
                      key={s.id}
                      onClick={() => scrollTo(s.id)}
                      style={{
                        fontFamily: mono,
                        color: isActive ? palette.text : palette.muted,
                        borderColor: isActive ? `${palette.lineBright}65` : `${palette.line}40`,
                        background: isActive
                          ? isLight
                            ? "linear-gradient(90deg, rgba(2,132,199,0.14), rgba(217,119,6,0.14))"
                            : "linear-gradient(90deg, rgba(94,200,222,0.16), rgba(242,166,90,0.16))"
                          : palette.surface,
                      }}
                      className="text-left text-xs px-3 py-2.5 rounded-lg border transition-colors"
                    >
                      <span style={{ color: palette.amber }}>{s.num}</span> · {cleanLabel}
                    </button>
                  );
                })}
              </div>
              <div
                className="mt-3 pt-3 border-t flex items-center justify-between gap-2"
                style={{ borderColor: `${palette.line}33` }}
              >
                <span
                  className="inline-flex items-center gap-1.5 text-[11px] font-mono"
                  style={{ color: palette.muted }}
                >
                  <Eye size={13} color={palette.lineBright} />
                  {viewsCount} views
                </span>
                <a
                  href="mailto:908akashkushwaha@gmail.com"
                  onClick={() => setMobileOpen(false)}
                  style={{ backgroundColor: palette.amber, color: palette.ctaText, fontFamily: mono }}
                  className="inline-flex items-center gap-1 text-xs font-semibold px-4 py-2 rounded-full"
                >
                  Hire Me <ArrowUpRight size={13} />
                </a>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Interactive 3D HUD Notice when Orbit/Pan is active */}
      {isInteractive3D && (
        <div
          className="fixed top-20 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-full border backdrop-blur-md flex items-center gap-2 shadow-lg pointer-events-none"
          style={{
            backgroundColor: palette.headerBg,
            borderColor: `${palette.amber}80`,
            fontFamily: mono,
          }}
        >
          <span
            className="h-2 w-2 rounded-full animate-pulse"
            style={{ backgroundColor: palette.amber }}
          />
          <span className="text-[11px]" style={{ color: palette.text }}>
            {sceneMode === "pan"
              ? "3D PAN ACTIVE — DRAG TO PAN SCENE · SCROLL TO ZOOM"
              : "3D ORBIT ACTIVE — DRAG TO ROTATE · SHIFT+DRAG TO PAN"}
          </span>
        </div>
      )}

      {/* Floating 3D Viewport Controller Dock */}
      <div
        className="fixed bottom-4 right-4 z-40 flex items-center gap-1 p-1.5 rounded-md border backdrop-blur-xl shadow-2xl"
        style={{
          backgroundColor: palette.headerBg,
          borderColor: `${palette.lineBright}50`,
          fontFamily: mono,
        }}
      >
        <button
          type="button"
          onClick={() => setSceneMode("ambient")}
          title="Scroll mode (automatic 3D parallax)"
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-[11px] transition-colors"
          style={{
            backgroundColor: sceneMode === "ambient" ? `${palette.lineBright}26` : "transparent",
            color: sceneMode === "ambient" ? palette.lineBright : palette.muted,
          }}
        >
          <Box size={13} />
          <span className="hidden sm:inline">AUTO</span>
        </button>
        <button
          type="button"
          onClick={() => setSceneMode((m) => (m === "orbit" ? "ambient" : "orbit"))}
          title="Orbit 3D scene"
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-[11px] transition-colors"
          style={{
            backgroundColor: sceneMode === "orbit" ? `${palette.amber}28` : "transparent",
            color: sceneMode === "orbit" ? palette.amber : palette.muted,
          }}
        >
          <Orbit size={13} />
          <span>ORBIT</span>
        </button>
        <button
          type="button"
          onClick={() => setSceneMode((m) => (m === "pan" ? "ambient" : "pan"))}
          title="Pan 3D scene"
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-[11px] transition-colors"
          style={{
            backgroundColor: sceneMode === "pan" ? `${palette.amber}28` : "transparent",
            color: sceneMode === "pan" ? palette.amber : palette.muted,
          }}
        >
          <Move size={13} />
          <span>PAN IT</span>
        </button>
        <button
          type="button"
          onClick={() => setResetSignal((n) => n + 1)}
          aria-label="Reset 3D camera"
          title="Reset 3D camera"
          className="p-1.5 rounded transition-colors"
          style={{ color: palette.muted }}
        >
          <RotateCcw size={13} />
        </button>
      </div>

      {/* Main Content Wrapper (fades slightly when actively orbiting/panning 3D world) */}
      <div
        className={`relative z-10 pt-20 sm:pt-24 transition-opacity duration-300 ${isInteractive3D ? "pointer-events-none opacity-30" : "opacity-100"
          }`}
      >
        {/* ---------------------------------------------------------- HERO */}
        <section id="hero" className="scroll-mt-24 max-w-6xl mx-auto px-4 sm:px-6 md:px-8 pt-6 sm:pt-10 md:pt-14 pb-16">
          <Reveal>
            <div
              className="relative backdrop-blur-md shadow-2xl"
              style={{
                border: `1px solid ${palette.line}60`,
                backgroundColor: palette.panel,
              }}
            >
              <CornerMark style={{ top: -7, left: -7 }} color={palette.lineBright} />
              <CornerMark style={{ top: -7, right: -7 }} color={palette.lineBright} />
              <CornerMark style={{ bottom: -7, left: -7 }} color={palette.lineBright} />
              <CornerMark style={{ bottom: -7, right: -7 }} color={palette.lineBright} />

              <div className="p-5 sm:p-8 md:p-12 grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                {/* Left Column: Intro & CTAs */}
                <div className="lg:col-span-7 order-2 lg:order-1">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-sm border mb-5"
                    style={{
                      borderColor: `${palette.lineBright}45`,
                      backgroundColor: `${palette.lineBright}14`,
                    }}
                  >
                    <Sparkles size={13} color={palette.amber} />
                    <span
                      style={{ color: palette.lineBright, fontFamily: mono, letterSpacing: "0.18em" }}
                      className="text-[10px] sm:text-xs"
                    >
                      FULL-STACK SOFTWARE ENGINEER · .NET &amp; REACT
                    </span>
                  </div>

                  <h1
                    style={{ color: palette.text, fontFamily: display }}
                    className="text-4xl sm:text-5xl md:text-6xl font-bold leading-[1.04] tracking-tight"
                  >
                    Akash Kushwaha
                  </h1>

                  <p
                    style={{ color: palette.muted, fontFamily: body }}
                    className="mt-5 text-sm sm:text-base md:text-lg max-w-2xl leading-relaxed"
                  >
                    Full-stack software engineer building production systems with{" "}
                    <span style={{ color: palette.text }} className="font-medium">ASP.NET Core</span>,{" "}
                    <span style={{ color: palette.text }} className="font-medium">React</span> and{" "}
                    <span style={{ color: palette.text }} className="font-medium">TypeScript</span> —
                    shipping payment integrations, REST APIs and real-time features at Sigmoss Systems.
                  </p>

                  <div className="mt-7 flex flex-wrap gap-3">
                    <a
                      href="mailto:908akashkushwaha@gmail.com"
                      style={{ backgroundColor: palette.amber, color: palette.ctaText, fontFamily: mono }}
                      className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold px-5 py-3 rounded-sm hover:opacity-90 transition-opacity"
                    >
                      <Mail size={16} /> EMAIL ME
                    </a>
                    <button
                      type="button"
                      onClick={() => scrollTo("projects")}
                      style={{ borderColor: palette.lineBright, color: palette.text, fontFamily: mono }}
                      className="inline-flex items-center gap-2 text-xs sm:text-sm px-5 py-3 border rounded-sm hover:bg-[#5EC8DE]/10 transition-colors"
                    >
                      VIEW PROJECTS <ArrowUpRight size={15} />
                    </button>
                    <a
                      href={akashCv}
                      download="Akash_Kushwaha_CV.pdf"
                      style={{ borderColor: `${palette.amber}85`, color: palette.amber, fontFamily: mono }}
                      className="inline-flex items-center gap-2 text-xs sm:text-sm px-4 py-3 border rounded-sm hover:bg-[#F2A65A]/10 transition-colors"
                    >
                      <Download size={15} /> DOWNLOAD CV
                    </a>
                    <button
                      type="button"
                      onClick={() => setSceneMode("pan")}
                      data-cursor="pan"
                      style={{ borderColor: `${palette.line}80`, color: palette.lineBright, fontFamily: mono }}
                      className="inline-flex items-center gap-2 text-xs sm:text-sm px-4 py-3 border rounded-sm hover:border-[#F2A65A] hover:text-[#F2A65A] transition-colors"
                    >
                      <Move size={15} /> PAN 3D STAGE
                    </button>
                  </div>

                  {/* Live Portfolio Views & Like Bar */}
                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <div
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-sm border text-xs"
                      style={{
                        borderColor: `${palette.line}50`,
                        backgroundColor: palette.surface,
                        fontFamily: mono,
                      }}
                    >
                      <Eye size={14} color={palette.lineBright} />
                      <span style={{ color: palette.muted }}>PORTFOLIO VIEWS:</span>
                      <span style={{ color: palette.text }} className="font-semibold">
                        {viewsCount.toLocaleString()}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleToggleLike}
                      data-cursor="like"
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-sm border text-xs transition-all ${likePulse ? "scale-105" : "hover:scale-[1.02]"
                        }`}
                      style={{
                        borderColor: hasLiked ? "rgba(225, 29, 72, 0.7)" : `${palette.amber}65`,
                        backgroundColor: hasLiked ? "rgba(225, 29, 72, 0.12)" : `${palette.amber}18`,
                        color: hasLiked ? (isLight ? "#BE123C" : "#FDA4AF") : palette.amber,
                        fontFamily: mono,
                      }}
                    >
                      <Heart size={14} fill={hasLiked ? "#E11D48" : "none"} color={hasLiked ? "#E11D48" : palette.amber} />
                      <span>{hasLiked ? "LIKED" : "LIKE PORTFOLIO"}</span>
                      <span className="font-semibold">({likesCount.toLocaleString()})</span>
                    </button>
                  </div>
                </div>

                {/* Right Column: Akash's Real Portrait in 3D Holographic Frame */}
                <div className="lg:col-span-5 order-1 lg:order-2 flex justify-center">
                  <TiltCard3D
                    maxTilt={11}
                    glowColor={isLight ? "rgba(2, 132, 199, 0.16)" : "rgba(94, 200, 222, 0.16)"}
                    className="w-full max-w-[300px] sm:max-w-[340px]"
                  >
                    <div
                      className="animate-float-3d relative p-3 rounded-sm border shadow-2xl"
                      style={{
                        borderColor: `${palette.lineBright}65`,
                        backgroundColor: palette.panel,
                        boxShadow: isLight
                          ? "0 24px 60px -15px rgba(2, 132, 199, 0.18)"
                          : "0 24px 60px -15px rgba(94, 200, 222, 0.22)",
                      }}
                    >
                      {/* CAD Corner Brackets */}
                      <span className="absolute -top-1.5 -left-1.5 w-4 h-4 border-t-2 border-l-2" style={{ borderColor: palette.amber }} />
                      <span className="absolute -top-1.5 -right-1.5 w-4 h-4 border-t-2 border-r-2" style={{ borderColor: palette.amber }} />
                      <span className="absolute -bottom-1.5 -left-1.5 w-4 h-4 border-b-2 border-l-2" style={{ borderColor: palette.amber }} />
                      <span className="absolute -bottom-1.5 -right-1.5 w-4 h-4 border-b-2 border-r-2" style={{ borderColor: palette.amber }} />

                      {/* Portrait Viewport (Real Photo Only) */}
                      <div
                        className="relative aspect-[4/4.3] w-full overflow-hidden rounded-[2px] border"
                        style={{ borderColor: `${palette.line}55`, backgroundColor: palette.panelSolid }}
                      >
                        <img
                          src={akashPhoto}
                          alt="Akash Kushwaha — Full-Stack Software Engineer"
                          className="h-full w-full object-cover object-top transition-transform duration-700 hover:scale-105"
                        />
                        {/* Animated blueprint scanner line */}
                        <div
                          aria-hidden="true"
                          className="animate-scanline pointer-events-none absolute inset-x-0 h-10"
                          style={{
                            background: isLight
                              ? "linear-gradient(180deg, transparent, rgba(2, 132, 199, 0.22), transparent)"
                              : "linear-gradient(180deg, transparent, rgba(94, 200, 222, 0.26), transparent)",
                          }}
                        />

                        {/* Bottom Vignette */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-20"
                          style={{
                            background: isLight
                              ? "linear-gradient(180deg, transparent, rgba(15, 23, 42, 0.55))"
                              : "linear-gradient(180deg, transparent, rgba(10,26,46,0.9))",
                          }}
                        />
                        {/* Floating 3D Status Overlay */}
                        <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                          <span
                            className="inline-flex items-center gap-1.5 px-2 py-1 rounded-sm text-[10px] font-mono backdrop-blur-md border"
                            style={{
                              backgroundColor: palette.photoOverlayBg,
                              borderColor: `${palette.lineBright}55`,
                              color: palette.lineBright,
                            }}
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            OPEN TO WORK
                          </span>
                          <span
                            className="text-[10px] font-mono px-2 py-1 rounded-sm border backdrop-blur-md"
                            style={{
                              backgroundColor: palette.photoOverlayBg,
                              borderColor: `${palette.amber}55`,
                              color: palette.amber,
                            }}
                          >
                            PAN-INDIA
                          </span>
                        </div>
                      </div>

                      {/* Frame Footer Readout */}
                      <div
                        className="mt-2.5 flex items-center justify-between text-[10px] font-mono"
                        style={{ color: palette.muted }}
                      >
                        <span>FIG 01 // A. KUSHWAHA</span>
                        <span style={{ color: palette.lineBright }}>REV 2026</span>
                      </div>
                    </div>
                  </TiltCard3D>
                </div>
              </div>

              {/* Production Impact Strip */}
              <div
                className="grid grid-cols-2 md:grid-cols-4 border-t"
                style={{ borderColor: `${palette.line}55` }}
              >
                {[
                  { k: "EXPERIENCE", v: "1.5+ Years (.NET / React)" },
                  { k: "PROD SCALE", v: "100+ Outlets (Payments)" },
                  { k: "LIVE APPS", v: "3 Shipped Platforms" },
                  { k: "AVAILABILITY", v: "Pan-India · Relocate Ready" },
                ].map((c, i) => (
                  <div
                    key={c.k}
                    className="px-4 sm:px-5 py-3.5 sm:py-4"
                    style={{
                      borderLeft: i % 2 === 1 || i % 4 === 0 ? "none" : `1px solid ${palette.line}33`,
                      borderTop: i >= 2 ? `1px solid ${palette.line}33` : "none",
                    }}
                  >
                    <p
                      style={{ color: palette.amber, fontFamily: mono, letterSpacing: "0.15em" }}
                      className="text-[10px]"
                    >
                      {c.k}
                    </p>
                    <p style={{ color: palette.text, fontFamily: mono }} className="text-xs sm:text-sm mt-1">
                      {c.v}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </section>

        {/* ---------------------------------------------------------- ABOUT */}
        <section id="about" className="scroll-mt-20 max-w-6xl mx-auto px-4 sm:px-6 md:px-8 py-12 md:py-20">
          <Reveal>
            <SheetHeader num="01" label="ABOUT" title="Engineering mindset" palette={palette} />
          </Reveal>
          <Reveal delay={80}>
            <PageHolderMobileBadge
              src={akashPresent}
              side="left"
              tag="01 · ABOUT"
              caption="First-principles engineering & zero bottlenecks."
              theme={theme}
            />
            <div className="relative grid md:grid-cols-3 gap-6 md:gap-10">
              <PageHolderAnime
                src={akashHoldLeft}
                side="left"
                tag="01 · ABOUT"
                caption="First-principles engineering & zero bottlenecks."
                theme={theme}
              />
              <div
                className="md:col-span-2 space-y-5 p-6 sm:p-8 backdrop-blur-md"
                style={{
                  color: palette.text,
                  fontFamily: body,
                  border: `1px solid ${palette.line}45`,
                  backgroundColor: palette.panel,
                }}
              >
                <p className="leading-relaxed text-sm sm:text-base">
                  I'm a{" "}
                  <span style={{ color: palette.lineBright }} className="font-medium">
                    Full-Stack Software Engineer
                  </span>{" "}
                  focused on building resilient, low-latency web and mobile platforms. I approach
                  software architecture with first-principles discipline — tracing data flows end to
                  end, eliminating query and network bottlenecks, and designing fault-tolerant
                  services that stay reliable under real production load.
                </p>
                <p className="leading-relaxed text-sm sm:text-base">
                  At Sigmoss Systems, I build across{" "}
                  <span style={{ color: palette.text }} className="font-medium">ASP.NET Core</span> and{" "}
                  <span style={{ color: palette.text }} className="font-medium">.NET Framework 4.x</span>,
                  shipping payment integrations, QR ordering systems, and high-performance REST APIs.
                  Outside work, I architect full-stack products like{" "}
                  <span style={{ color: palette.text }} className="font-medium">Lumina Atelier</span>,{" "}
                  <span style={{ color: palette.text }} className="font-medium">Nivaasa</span>, and{" "}
                  <span style={{ color: palette.text }} className="font-medium">Tillveda</span> — combining
                  Upstash Redis message queues, real-time SSE/SignalR streams, and Capacitor mobile apps.
                </p>
              </div>

              <TiltCard3D maxTilt={7}>
                <div
                  className="p-6 space-y-4 h-full backdrop-blur-md"
                  style={{
                    border: `1px solid ${palette.line}50`,
                    backgroundColor: palette.panel,
                  }}
                >
                  <p
                    style={{ color: palette.amber, fontFamily: mono, letterSpacing: "0.15em" }}
                    className="text-[11px]"
                  >
                    SYSTEM PROFILE
                  </p>
                  {[
                    ["Experience", "1.5+ years, production"],
                    ["Core stack", ".NET 8/10 · React 19 · TS"],
                    ["Data & Real-Time", "PostgreSQL · Redis · SSE"],
                    ["Relocation", "Anywhere in India"],
                  ].map(([k, v]) => (
                    <div
                      key={k}
                      className="flex justify-between gap-4 text-xs sm:text-sm border-b pb-3"
                      style={{ borderColor: `${palette.line}25` }}
                    >
                      <span style={{ color: palette.muted, fontFamily: mono }}>{k}</span>
                      <span style={{ color: palette.text, fontFamily: mono }} className="text-right">
                        {v}
                      </span>
                    </div>
                  ))}
                </div>
              </TiltCard3D>
            </div>
          </Reveal>
        </section>

        {/* ---------------------------------------------------------- EXPERIENCE */}
        <section id="experience" className="scroll-mt-20 max-w-6xl mx-auto px-4 sm:px-6 md:px-8 py-12 md:py-20">
          <Reveal>
            <SheetHeader
              num="02"
              label="EXPERIENCE"
              title="Professional experience"
              subtitle="Software Engineer since April 2025 — shipping payment gateways, real-time ordering, and production APIs across modern and legacy .NET."
              palette={palette}
            />
          </Reveal>
          <Reveal delay={80}>
            <PageHolderMobileBadge
              src={akashPresent}
              side="right"
              tag="02 · WORK"
              caption="Powering 100+ outlets & real-time QR ordering!"
              theme={theme}
            />
            <div className="relative">
              <PageHolderAnime
                src={akashHoldRight}
                side="right"
                tag="02 · WORK"
                caption="Powering 100+ outlets & real-time QR ordering!"
                theme={theme}
              />
              <TiltCard3D maxTilt={4}>
                <div
                  className="backdrop-blur-md"
                  style={{ border: `1px solid ${palette.line}50`, backgroundColor: palette.panel }}
                >
                  <div
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-5 sm:px-6 py-5 border-b"
                    style={{ borderColor: `${palette.line}33` }}
                  >
                    <div>
                      <h3 style={{ color: palette.text, fontFamily: display }} className="text-xl font-semibold">
                        Software Engineer
                      </h3>
                      <p style={{ color: palette.lineBright, fontFamily: mono }} className="text-sm mt-1">
                        Sigmoss Systems Private Limited
                      </p>
                    </div>
                    <div className="flex flex-col sm:items-end gap-1">
                      <span style={{ color: palette.amber, fontFamily: mono }} className="text-xs">
                        APR 2025 — PRESENT
                      </span>
                      <span
                        style={{ color: palette.muted, fontFamily: mono }}
                        className="text-xs flex items-center gap-1"
                      >
                        <MapPin size={12} /> Bangalore, India
                      </span>
                    </div>
                  </div>

                  <ul className="px-5 sm:px-6 py-6 space-y-4">
                    {[
                      "Integrated PhonePe and Paytm payment gateways into ASP.NET Core Web API with checksum verification, callback URL handling, and idempotent processing — eliminating duplicate transactions across 100+ live restaurant outlets.",
                      "Built a QR-based contactless ordering platform (menu, cart, order placement, online payment) using React.js, Context API, ASP.NET Core Web API, SQL Server, and Azure App Service, running live across 2 outlets (~50 orders/day).",
                      "Developed a Kitchen Display System (KDS) in React and ASP.NET Core with 3-second order polling for real-time kitchen intake.",
                      "Optimized inventory and order-management REST APIs with EF Core and LINQ by eliminating N+1 query patterns and tuning SQL Server queries under production traffic.",
                      "Root-caused a production order-sync failure by tracing database-stored API logs, identifying an unresponsive external order-push API that stopped syncing after 3 client retries.",
                    ].map((point, i) => (
                      <li key={i} className="flex gap-3 sm:gap-4">
                        <span style={{ color: palette.amber, fontFamily: mono }} className="text-xs pt-1 shrink-0">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span style={{ color: palette.text, fontFamily: body }} className="text-sm leading-relaxed">
                          {point}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </TiltCard3D>
            </div>
          </Reveal>
        </section>

        {/* ---------------------------------------------------------- PROJECTS */}
        <section id="projects" className="scroll-mt-20 max-w-6xl mx-auto px-4 sm:px-6 md:px-8 py-12 md:py-20">
          <Reveal>
            <SheetHeader
              num="03"
              label="PROJECTS"
              title="Selected builds"
              subtitle="Independent projects with moving 3D previews — drag to pan slides or open the full interactive Pan & Zoom inspector."
              palette={palette}
            />
          </Reveal>
          <PageHolderMobileBadge
            src={akashPresent}
            side="left"
            tag="03 · BUILDS"
            caption="Drag & PAN any live project preview frame!"
            theme={theme}
          />
          <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
            <PageHolderAnime
              src={akashHoldLeft}
              side="left"
              tag="03 · BUILDS"
              caption="Drag & PAN any live project preview frame!"
              theme={theme}
            />
            {projects.map((p, i) => {
              const isWideFeatured = i === projects.length - 1 && projects.length % 2 === 1;
              const primaryLink = p.href ?? p.repoHref ?? "#";
              return (
                <Reveal
                  key={p.name}
                  delay={i * 100}
                  className={isWideFeatured ? "lg:col-span-2" : ""}
                >
                  <TiltCard3D maxTilt={isWideFeatured ? 3.5 : 6} className="h-full">
                    <div
                      className="group relative p-5 sm:p-6 h-full flex flex-col backdrop-blur-md transition-colors duration-300"
                      style={{
                        border: `1px solid ${palette.line}55`,
                        backgroundColor: palette.panel,
                      }}
                    >
                      <CornerMark style={{ top: -6, left: -6 }} color={palette.lineBright} />
                      <CornerMark style={{ top: -6, right: -6 }} color={palette.lineBright} />
                      <CornerMark style={{ bottom: -6, left: -6 }} color={palette.lineBright} />
                      <CornerMark style={{ bottom: -6, right: -6 }} color={palette.lineBright} />

                      <div className={isWideFeatured ? "grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start flex-1" : "flex flex-col flex-1"}>
                        <div className={isWideFeatured ? "lg:col-span-6" : ""}>
                          {/* Header */}
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <span
                                className="text-[10px] font-mono tracking-widest block mb-1"
                                style={{ color: palette.amber }}
                              >
                                BUILD {String(i + 1).padStart(2, "0")} // MOVING PREVIEW
                              </span>
                              <h3 style={{ color: palette.text, fontFamily: display }} className="text-xl font-semibold">
                                {p.name}
                              </h3>
                            </div>
                            <a
                              href={primaryLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Open ${p.name}`}
                              className="p-2 rounded-sm border transition-colors hover:bg-[#5EC8DE]/15 shrink-0"
                              style={{
                                color: palette.lineBright,
                                borderColor: `${palette.lineBright}45`,
                              }}
                            >
                              <ExternalLink size={17} />
                            </a>
                          </div>

                          {/* Stack Pills */}
                          <div className="flex flex-wrap gap-1.5 mt-3">
                            {p.stack.map((t) => (
                              <span
                                key={t}
                                style={{
                                  color: palette.lineBright,
                                  borderColor: `${palette.lineBright}45`,
                                  backgroundColor: palette.surface,
                                  fontFamily: mono,
                                }}
                                className="text-[11px] px-2 py-0.5 border rounded-sm"
                              >
                                {t}
                              </span>
                            ))}
                          </div>

                          {/* Moving Project Image Gallery + Pan/Zoom Inspector */}
                          <MovingProjectGallery
                            projectName={p.name}
                            slides={p.slides}
                            accentColor={palette.lineBright}
                            amberColor={palette.amber}
                            theme={theme}
                          />

                          {/* Architecture Pipeline Flow */}
                          <div
                            className="mb-4 lg:mb-0 p-2.5 rounded-sm border"
                            style={{ borderColor: `${palette.line}45`, backgroundColor: palette.surface }}
                          >
                            <div className="flex items-center gap-1.5 mb-2 text-[10px] font-mono tracking-wider" style={{ color: palette.amber }}>
                              <GitBranch size={11} />
                              <span>SYSTEM FLOW</span>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              {p.pipeline.map((step, sIdx) => (
                                <React.Fragment key={step}>
                                  <span
                                    className="text-[10px] font-mono px-2 py-0.5 rounded-sm border"
                                    style={{
                                      borderColor: `${palette.lineBright}42`,
                                      backgroundColor: palette.panelSolid,
                                      color: palette.text,
                                    }}
                                  >
                                    {step}
                                  </span>
                                  {sIdx < p.pipeline.length - 1 && (
                                    <span className="text-[10px] font-mono" style={{ color: palette.amber }}>
                                      →
                                    </span>
                                  )}
                                </React.Fragment>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className={isWideFeatured ? "lg:col-span-6 flex flex-col h-full justify-between" : "flex flex-col flex-1 mt-4"}>
                          <div>
                            {/* Blurb & Points */}
                            <p style={{ color: palette.muted, fontFamily: body }} className="text-sm leading-relaxed">
                              {p.blurb}
                            </p>

                            <ul className="mt-4 space-y-2.5 flex-1">
                              {p.points.map((pt) => (
                                <li key={pt} style={{ color: palette.text, fontFamily: body }} className="text-xs sm:text-sm flex gap-2">
                                  <span style={{ color: palette.amber }} className="shrink-0">
                                    —
                                  </span>
                                  <span>{pt}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="mt-5 pt-4 border-t flex flex-wrap items-center justify-between gap-2" style={{ borderColor: `${palette.line}33` }}>
                            <span className="text-[11px] font-mono" style={{ color: palette.muted }}>
                              {p.slides.length} LIVE FRAMES · DRAG OR CLICK PAN IT
                            </span>
                            <div className="flex items-center gap-4">
                              {p.repoHref && (
                                <a
                                  href={p.repoHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-xs font-mono hover:underline"
                                  style={{ color: palette.lineBright }}
                                >
                                  <Github size={13} /> SOURCE
                                </a>
                              )}
                              {p.href && (
                                <a
                                  href={p.href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-xs font-mono hover:underline"
                                  style={{ color: palette.amber }}
                                >
                                  LIVE DEMO <ArrowUpRight size={14} />
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </TiltCard3D>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* ---------------------------------------------------------- SKILLS / 3D DECK & BOM */}
        <section id="skills" className="scroll-mt-20 max-w-6xl mx-auto px-4 sm:px-6 md:px-8 py-12 md:py-20">
          <Reveal>
            <SheetHeader
              num="04"
              label="SKILLS"
              title="Skills & Tech Stack"
              subtitle="Every component that goes into what I ship — inspect as a 3D spatial deck or switch to the engineering BOM table."
              palette={palette}
            />
          </Reveal>
          <Reveal delay={80}>
            <PageHolderMobileBadge
              src={akashPresent}
              side="right"
              tag="04 · STACK"
              caption=".NET 8/10 · React 19 · Redis MQ · SignalR"
              theme={theme}
            />
            <div className="relative">
              <PageHolderAnime
                src={akashHoldRight}
                side="right"
                tag="04 · STACK"
                caption=".NET 8/10 · React 19 · Redis MQ · SignalR"
                theme={theme}
              />
              {/* Category Filter Bar + View Switcher */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                <div className="flex flex-wrap gap-2">
                  {skillCategories.map((cat) => {
                    const active = selectedSkillCat === cat;
                    return (
                      <button
                        type="button"
                        key={cat}
                        onClick={() => setSelectedSkillCat(cat)}
                        style={{
                          fontFamily: mono,
                          borderColor: active ? palette.amber : `${palette.line}50`,
                          backgroundColor: active ? `${palette.amber}22` : palette.panel,
                          color: active ? palette.amber : palette.muted,
                        }}
                        className="text-xs px-3 py-1.5 border rounded-sm transition-colors"
                      >
                        {cat.toUpperCase()}
                      </button>
                    );
                  })}
                </div>

                <div
                  className="inline-flex items-center p-1 rounded-sm border self-start sm:self-auto"
                  style={{
                    borderColor: `${palette.line}55`,
                    backgroundColor: palette.panel,
                    fontFamily: mono,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setSkillView("deck")}
                    className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] rounded-sm transition-colors"
                    style={{
                      backgroundColor: skillView === "deck" ? `${palette.lineBright}24` : "transparent",
                      color: skillView === "deck" ? palette.lineBright : palette.muted,
                    }}
                  >
                    <Layers size={12} /> 3D DECK
                  </button>
                  <button
                    type="button"
                    onClick={() => setSkillView("table")}
                    className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] rounded-sm transition-colors"
                    style={{
                      backgroundColor: skillView === "table" ? `${palette.lineBright}24` : "transparent",
                      color: skillView === "table" ? palette.lineBright : palette.muted,
                    }}
                  >
                    <Table2 size={12} /> BOM TABLE
                  </button>
                </div>
              </div>

              {skillView === "deck" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {skillCategories
                    .filter((cat) => cat !== "All" && (selectedSkillCat === "All" || selectedSkillCat === cat))
                    .map((cat) => {
                      const items = skills.filter((s) => s.cat === cat);
                      const meta = skillDeckMeta[cat];
                      return (
                        <TiltCard3D key={cat} maxTilt={7} className="h-full">
                          <div
                            className="relative p-5 h-full flex flex-col backdrop-blur-md"
                            style={{
                              border: `1px solid ${palette.line}55`,
                              backgroundColor: palette.panel,
                            }}
                          >
                            <CornerMark style={{ top: -5, left: -5 }} color={palette.lineBright} />
                            <CornerMark style={{ top: -5, right: -5 }} color={palette.lineBright} />
                            <CornerMark style={{ bottom: -5, left: -5 }} color={palette.lineBright} />
                            <CornerMark style={{ bottom: -5, right: -5 }} color={palette.lineBright} />

                            <div className="flex items-center justify-between gap-2 mb-2">
                              <span
                                className="text-[10px] font-mono tracking-widest"
                                style={{ color: palette.amber }}
                              >
                                {meta.code} // {items.length} ITEMS
                              </span>
                              <span
                                className="text-[10px] font-mono px-2 py-0.5 rounded-sm border"
                                style={{
                                  borderColor: `${palette.lineBright}40`,
                                  color: palette.lineBright,
                                }}
                              >
                                {cat.toUpperCase()}
                              </span>
                            </div>

                            <h3
                              style={{ color: palette.text, fontFamily: display }}
                              className="text-lg font-semibold"
                            >
                              {cat}
                            </h3>
                            <p
                              style={{ color: palette.muted, fontFamily: body }}
                              className="text-xs mt-1 mb-4 leading-relaxed"
                            >
                              {meta.summary}
                            </p>

                            <div className="flex flex-wrap gap-2 mt-auto">
                              {items.map((skill) => (
                                <div
                                  key={skill.item}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm border text-xs"
                                  style={{
                                    borderColor: `${palette.line}45`,
                                    backgroundColor: palette.surface,
                                  }}
                                >
                                  <span
                                    style={{ color: palette.amber, fontFamily: mono }}
                                    className="text-[10px]"
                                  >
                                    {skill.item}
                                  </span>
                                  <span style={{ color: palette.text, fontFamily: body }}>
                                    {skill.name}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </TiltCard3D>
                      );
                    })}
                </div>
              ) : (
                <div
                  className="backdrop-blur-md"
                  style={{ border: `1px solid ${palette.line}45`, backgroundColor: palette.panel }}
                >
                  <div
                    className="hidden sm:grid grid-cols-[70px_1fr_160px] px-6 py-3 border-b"
                    style={{ borderColor: `${palette.line}33`, fontFamily: mono }}
                  >
                    <span style={{ color: palette.muted }} className="text-[11px] tracking-widest">
                      ITEM
                    </span>
                    <span style={{ color: palette.muted }} className="text-[11px] tracking-widest">
                      DESIGNATION
                    </span>
                    <span style={{ color: palette.muted }} className="text-[11px] tracking-widest">
                      CATEGORY
                    </span>
                  </div>
                  <div>
                    {filteredSkills.map((skill, i) => (
                      <div
                        key={skill.name}
                        className="grid grid-cols-[44px_1fr_auto] sm:grid-cols-[70px_1fr_160px] px-4 sm:px-6 py-3 items-center gap-2"
                        style={{
                          borderBottom:
                            i === filteredSkills.length - 1 ? "none" : `1px solid ${palette.line}22`,
                          backgroundColor: i % 2 === 1 ? palette.zebra : "transparent",
                        }}
                      >
                        <span style={{ color: palette.amber, fontFamily: mono }} className="text-xs">
                          {skill.item}
                        </span>
                        <span style={{ color: palette.text, fontFamily: body }} className="text-sm">
                          {skill.name}
                        </span>
                        <span
                          style={{ color: palette.lineBright, fontFamily: mono }}
                          className="text-[11px] text-right sm:text-left"
                        >
                          {skill.cat}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Reveal>
        </section>

        {/* ---------------------------------------------------------- EDUCATION */}
        <section id="education" className="scroll-mt-20 max-w-6xl mx-auto px-4 sm:px-6 md:px-8 py-12 md:py-20">
          <Reveal>
            <SheetHeader num="05" label="EDUCATION" title="Foundation" palette={palette} />
          </Reveal>
          <Reveal delay={80}>
            <PageHolderMobileBadge
              src={akashPresent}
              side="left"
              tag="05 · EDU"
              caption="B.Tech. @ MMMUT · Built for scale."
              theme={theme}
            />
            <div className="relative">
              <PageHolderAnime
                src={akashHoldLeft}
                side="left"
                tag="05 · EDU"
                caption="B.Tech. @ MMMUT · Built for scale."
                theme={theme}
              />
              <TiltCard3D maxTilt={4}>
                <div
                  className="p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 backdrop-blur-md"
                  style={{ border: `1px solid ${palette.line}45`, backgroundColor: palette.panel }}
                >
                  <div>
                    <h3 style={{ color: palette.text, fontFamily: display }} className="text-lg font-semibold">
                      Bachelor of Technology (B.Tech.)
                    </h3>
                    <p style={{ color: palette.lineBright, fontFamily: mono }} className="text-sm mt-1">
                      Madan Mohan Malaviya University of Technology
                    </p>
                    <p
                      style={{ color: palette.muted, fontFamily: mono }}
                      className="text-xs mt-1 flex items-center gap-1"
                    >
                      <MapPin size={12} /> Gorakhpur, UP
                    </p>
                  </div>
                  <div className="flex gap-8">
                    <div>
                      <p
                        style={{ color: palette.muted, fontFamily: mono, letterSpacing: "0.15em" }}
                        className="text-[10px]"
                      >
                        CGPA
                      </p>
                      <p style={{ color: palette.text, fontFamily: mono }} className="text-base sm:text-lg mt-1">
                        7.05 / 10
                      </p>
                    </div>
                    <div>
                      <p
                        style={{ color: palette.muted, fontFamily: mono, letterSpacing: "0.15em" }}
                        className="text-[10px]"
                      >
                        DURATION
                      </p>
                      <p style={{ color: palette.text, fontFamily: mono }} className="text-base sm:text-lg mt-1">
                        2020 — 2024
                      </p>
                    </div>
                  </div>
                </div>
              </TiltCard3D>
            </div>
          </Reveal>
        </section>

        {/* ---------------------------------------------------------- CONTACT */}
        <section id="contact" className="scroll-mt-20 max-w-6xl mx-auto px-4 sm:px-6 md:px-8 pt-12 pb-24 md:py-20">
          <Reveal>
            <div
              className="relative p-6 sm:p-10 md:p-14 text-center backdrop-blur-md"
              style={{ border: `1px solid ${palette.line}55`, backgroundColor: palette.panel }}
            >
              <PageHolderAnime
                src={akashHoldRight}
                side="right"
                tag="06 · HIRE ME"
                caption="Ready to relocate anywhere in India!"
                theme={theme}
              />
              <PageHolderMobileBadge
                src={akashPresent}
                side="right"
                tag="06 · HIRE ME"
                caption="Ready to relocate anywhere in India!"
                theme={theme}
              />
              <CornerMark style={{ top: -7, left: -7 }} color={palette.lineBright} />
              <CornerMark style={{ top: -7, right: -7 }} color={palette.lineBright} />
              <CornerMark style={{ bottom: -7, left: -7 }} color={palette.lineBright} />
              <CornerMark style={{ bottom: -7, right: -7 }} color={palette.lineBright} />

              <p
                style={{ color: palette.amber, fontFamily: mono, letterSpacing: "0.25em" }}
                className="text-xs"
              >
                SHEET 06 — CONTACT
              </p>
              <h2
                style={{ color: palette.text, fontFamily: display }}
                className="text-3xl md:text-5xl font-semibold mt-4"
              >
                Let's build something.
              </h2>
              <p
                style={{ color: palette.muted, fontFamily: body }}
                className="mt-4 max-w-xl mx-auto text-sm md:text-base"
              >
                Open to full-stack and .NET/React roles across India (ready to relocate anywhere)
                at product and fintech companies. Reach out directly — no forms, no gatekeeping.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <div
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-sm border text-xs font-mono"
                  style={{
                    borderColor: `${palette.line}55`,
                    backgroundColor: palette.surface,
                  }}
                >
                  <Eye size={14} color={palette.lineBright} />
                  <span style={{ color: palette.muted }}>VIEWS:</span>
                  <span style={{ color: palette.text }} className="font-semibold">
                    {viewsCount.toLocaleString()}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleToggleLike}
                  data-cursor="like"
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-sm border text-xs font-mono transition-all ${likePulse ? "scale-110" : "hover:scale-105"
                    }`}
                  style={{
                    borderColor: hasLiked ? "rgba(225,29,72,0.75)" : `${palette.amber}80`,
                    backgroundColor: hasLiked ? "rgba(225,29,72,0.14)" : `${palette.amber}18`,
                    color: hasLiked ? (isLight ? "#BE123C" : "#FDA4AF") : palette.amber,
                  }}
                >
                  <Heart size={14} fill={hasLiked ? "#E11D48" : "none"} color={hasLiked ? "#E11D48" : palette.amber} />
                  <span>{hasLiked ? "APPRECIATED" : "LIKE MY PORTFOLIO"} · {likesCount.toLocaleString()}</span>
                </button>
              </div>

              {/* Hiring Team & Agency Quick-Brief */}
              <div
                className="mt-6 max-w-3xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-3 text-left p-4 rounded-sm border"
                style={{
                  borderColor: `${palette.line}45`,
                  backgroundColor: palette.surface,
                }}
              >
                <div>
                  <p className="text-[10px] font-mono tracking-widest flex items-center gap-1" style={{ color: palette.amber }}>
                    <Briefcase size={11} /> TARGET ROLES
                  </p>
                  <p className="text-xs font-mono mt-1" style={{ color: palette.text }}>
                    Full-Stack .NET / React Engineer
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-mono tracking-widest" style={{ color: palette.lineBright }}>
                    ENGAGEMENT
                  </p>
                  <p className="text-xs font-mono mt-1" style={{ color: palette.text }}>
                    Full-Time · Product &amp; Agency Teams
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-mono tracking-widest" style={{ color: palette.emerald }}>
                    RELOCATION
                  </p>
                  <p className="text-xs font-mono mt-1" style={{ color: palette.text }}>
                    Anywhere in India (Immediate)
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <a
                  href="mailto:908akashkushwaha@gmail.com"
                  style={{ backgroundColor: palette.amber, color: palette.ctaText, fontFamily: mono }}
                  className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold px-4 sm:px-5 py-3 rounded-sm hover:opacity-90 transition-opacity break-all"
                >
                  <Mail size={16} /> 908akashkushwaha@gmail.com
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy("email", "908akashkushwaha@gmail.com")}
                  style={{ borderColor: `${palette.amber}65`, color: palette.amber, fontFamily: mono }}
                  className="inline-flex items-center gap-1.5 text-xs px-3.5 py-3 border rounded-sm hover:opacity-85 transition-opacity"
                >
                  {copiedField === "email" ? <Check size={15} /> : <Copy size={15} />}
                  {copiedField === "email" ? "COPIED" : "COPY EMAIL"}
                </button>
                <a
                  href="tel:+917019748875"
                  style={{ borderColor: palette.line, color: palette.text, fontFamily: mono }}
                  className="inline-flex items-center gap-2 text-xs sm:text-sm px-4 sm:px-5 py-3 border rounded-sm transition-colors"
                >
                  <Phone size={16} /> +91-7019748875
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy("phone", "+917019748875")}
                  style={{ borderColor: `${palette.line}70`, color: palette.muted, fontFamily: mono }}
                  className="inline-flex items-center gap-1.5 text-xs px-3.5 py-3 border rounded-sm transition-colors"
                >
                  {copiedField === "phone" ? <Check size={15} color={palette.emerald} /> : <Copy size={15} />}
                  {copiedField === "phone" ? "COPIED" : "COPY NO."}
                </button>
                <a
                  href="https://www.linkedin.com/in/akash-kushwaha-35b812227/"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ borderColor: palette.line, color: palette.text, fontFamily: mono }}
                  className="inline-flex items-center gap-2 text-xs sm:text-sm px-4 sm:px-5 py-3 border rounded-sm hover:border-white transition-colors"
                >
                  <Linkedin size={16} /> LinkedIn
                </a>
                <a
                  href={akashCv}
                  download="Akash_Kushwaha_CV.pdf"
                  style={{ borderColor: palette.lineBright, color: palette.lineBright, fontFamily: mono }}
                  className="inline-flex items-center gap-2 text-xs sm:text-sm px-4 sm:px-5 py-3 border rounded-sm hover:bg-[#5EC8DE]/10 transition-colors"
                >
                  <Download size={16} /> Download CV
                </a>
                <a
                  href="https://github.com/akashkus121"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ borderColor: palette.line, color: palette.text, fontFamily: mono }}
                  className="inline-flex items-center gap-2 text-xs sm:text-sm px-4 sm:px-5 py-3 border rounded-sm hover:border-white transition-colors"
                >
                  <Github size={16} /> GitHub
                </a>
              </div>
            </div>
          </Reveal>

          <div
            className="flex flex-col sm:flex-row justify-between items-center gap-2 mt-10 pt-6 pb-8 sm:pb-0"
            style={{ borderTop: `1px solid ${palette.line}25` }}
          >
            <p style={{ color: palette.muted, fontFamily: mono }} className="text-[11px]">
              AKASH KUSHWAHA — REV. 2026.12
            </p>
            <p style={{ color: palette.muted, fontFamily: mono }} className="text-[11px]">
              INDIA · OPEN TO RELOCATE
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
