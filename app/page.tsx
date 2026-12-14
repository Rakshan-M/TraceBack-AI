"use client";

import dynamic from "next/dynamic";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Bell,
  Building2,
  Calendar,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Cpu,
  Droplets,
  Flame,
  Gift,
  HardHat,
  Home,
  ImagePlus,
  Layers,
  Lightbulb,
  LocateFixed,
  LogIn,
  LogOut,
  MapPin,
  Moon,
  Palette,
  PanelLeft,
  PanelTop,
  Phone,
  Plus,
  Radio,
  Route,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Sun,
  ThumbsUp,
  TrafficCone,
  Trash2,
  Trophy,
  UserCheck,
  UserPlus,
  Waves,
  X,
} from "lucide-react";
import {
  BENGALURU_WARDS,
  CATEGORIES,
  CivicIssue,
  IssueCategory,
  IssueStatus,
} from "@/lib/types";
import NammaMascot from "@/components/NammaMascot";

const BengaluruMap = dynamic(() => import("@/components/BengaluruMap"), {
  ssr: false,
  loading: () => (
    <div className="h-[420px] w-full rounded-3xl border border-sky-500/20 bg-slate-900/70 flex items-center justify-center text-sm text-sky-300">
      Loading Namma Bengaluru Red-Zone Map...
    </div>
  ),
});

type TabKey =
  | "home"
  | "dashboard"
  | "feed"
  | "nearby"
  | "gov"
  | "analytics"
  | "redeem"
  | "report";

type PaletteKey =
  | "cobalt"
  | "aurora"
  | "violet"
  | "titanium"
  | "glacial"
  | "sapphire";

interface PaletteTheme {
  name: string;
  swatch: string;
  accentText: string;
  accentHexLight: string;
  accentHexDark: string;
  accentBg: string;
  accentBorder: string;
  gradientBtn: string;
  gradientBar: string;
  orbOne: string;
  orbTwo: string;
  badgeBg: string;
}

const PREMIUM_PALETTES: Record<PaletteKey, PaletteTheme> = {
  cobalt: {
    name: "Arctic Cobalt",
    swatch: "bg-sky-400",
    accentText: "text-blue-700 dark:text-sky-400",
    accentHexLight: "#1d4ed8",
    accentHexDark: "#38bdf8",
    accentBg: "bg-sky-500/15",
    accentBorder: "border-sky-400/35",
    gradientBtn: "from-sky-400 via-blue-500 to-indigo-600 text-white",
    gradientBar: "from-sky-400 via-blue-500 to-indigo-400",
    orbOne: "bg-sky-500/15",
    orbTwo: "bg-blue-600/15",
    badgeBg: "bg-sky-400 text-slate-950",
  },
  aurora: {
    name: "Midnight Aurora",
    swatch: "bg-emerald-400",
    accentText: "text-emerald-700 dark:text-emerald-400",
    accentHexLight: "#047857",
    accentHexDark: "#34d399",
    accentBg: "bg-emerald-500/15",
    accentBorder: "border-emerald-400/35",
    gradientBtn: "from-emerald-400 via-teal-500 to-cyan-600 text-slate-950",
    gradientBar: "from-emerald-400 via-teal-400 to-cyan-400",
    orbOne: "bg-emerald-500/15",
    orbTwo: "bg-teal-600/15",
    badgeBg: "bg-emerald-400 text-slate-950",
  },
  violet: {
    name: "Nordic Violet",
    swatch: "bg-indigo-400",
    accentText: "text-indigo-700 dark:text-indigo-400",
    accentHexLight: "#4338ca",
    accentHexDark: "#818cf8",
    accentBg: "bg-indigo-500/15",
    accentBorder: "border-indigo-400/35",
    gradientBtn: "from-indigo-500 via-violet-500 to-blue-600 text-white",
    gradientBar: "from-indigo-400 via-violet-500 to-sky-400",
    orbOne: "bg-indigo-500/16",
    orbTwo: "bg-violet-600/16",
    badgeBg: "bg-indigo-400 text-slate-950",
  },
  titanium: {
    name: "Titanium Ice",
    swatch: "bg-slate-400",
    accentText: "text-slate-800 dark:text-sky-200",
    accentHexLight: "#1e293b",
    accentHexDark: "#bae6fd",
    accentBg: "bg-sky-400/15",
    accentBorder: "border-sky-300/35",
    gradientBtn: "from-sky-500 via-blue-600 to-slate-800 text-white",
    gradientBar: "from-sky-300 via-blue-400 to-indigo-400",
    orbOne: "bg-sky-400/12",
    orbTwo: "bg-blue-500/14",
    badgeBg: "bg-sky-300 text-slate-950",
  },
  glacial: {
    name: "Glacial Teal",
    swatch: "bg-teal-400",
    accentText: "text-teal-700 dark:text-teal-300",
    accentHexLight: "#0f766e",
    accentHexDark: "#5eead4",
    accentBg: "bg-teal-400/15",
    accentBorder: "border-teal-300/35",
    gradientBtn: "from-teal-400 via-cyan-500 to-blue-600 text-slate-950",
    gradientBar: "from-teal-300 via-cyan-400 to-blue-500",
    orbOne: "bg-teal-400/15",
    orbTwo: "bg-cyan-600/15",
    badgeBg: "bg-teal-300 text-slate-950",
  },
  sapphire: {
    name: "Royal Sapphire",
    swatch: "bg-blue-500",
    accentText: "text-blue-800 dark:text-blue-400",
    accentHexLight: "#1e40af",
    accentHexDark: "#60a5fa",
    accentBg: "bg-blue-500/15",
    accentBorder: "border-blue-400/35",
    gradientBtn: "from-blue-500 via-indigo-600 to-cyan-500 text-white",
    gradientBar: "from-blue-400 via-indigo-500 to-cyan-400",
    orbOne: "bg-blue-500/16",
    orbTwo: "bg-indigo-600/16",
    badgeBg: "bg-blue-400 text-slate-950",
  },
};

interface SessionUser {
  id: string;
  name: string;
  email: string;
  ward: string;
  role: "citizen" | "gov_marshal";
  karma: number;
}

function getInitials(fullName: string): string {
  return fullName
    .trim()
    .split(/\s+/)
    .map((part) => part[0] || "")
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function getIssueCategoryIcon(category: string) {
  const c = category.toLowerCase();
  if (c.includes("road") || c.includes("pothole"))
    return <Route className="w-4 h-4 text-rose-500 shrink-0" />;
  if (c.includes("garbage") || c.includes("waste") || c.includes("blackspot"))
    return <Trash2 className="w-4 h-4 text-amber-500 shrink-0" />;
  if (c.includes("water") || c.includes("bwssb") || c.includes("pipe"))
    return <Droplets className="w-4 h-4 text-sky-400 shrink-0" />;
  if (c.includes("light") || c.includes("bescom") || c.includes("power"))
    return <Lightbulb className="w-4 h-4 text-yellow-400 shrink-0" />;
  if (c.includes("drain") || c.includes("flood"))
    return <Waves className="w-4 h-4 text-cyan-400 shrink-0" />;
  return <TrafficCone className="w-4 h-4 text-orange-400 shrink-0" />;
}

/* Threshold colors:
   < 25% = Red, 25-50% = Orange, 50-75% = Yellowish Green, > 75% = Cyan, 100% = Green */
function getSolidProgressColor(pct: number): string {
  if (pct >= 100) return "bg-emerald-500";
  if (pct > 75) return "bg-cyan-400";
  if (pct > 50) return "bg-lime-400";
  if (pct >= 25) return "bg-orange-500";
  return "bg-rose-500";
}

function ThresholdProgressBar({
  progress,
  isDark,
}: {
  progress: number;
  isDark: boolean;
}) {
  const clamped = Math.max(0, Math.min(100, progress));
  return (
    <div
      className={`h-2.5 w-full rounded-full overflow-hidden border ${
        isDark
          ? "bg-slate-800/90 border-white/10"
          : "bg-slate-200 border-slate-300/80"
      }`}
    >
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${clamped}%` }}
        transition={{ type: "spring", stiffness: 140, damping: 22 }}
        className={`h-full rounded-full transition-colors duration-300 ${getSolidProgressColor(
          clamped
        )}`}
      />
    </div>
  );
}

/* Holographic Cursor-Tracking Card Wrapper for All Cards */
function HoloCard({
  children,
  className = "",
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  function onMove(e: React.MouseEvent<HTMLDivElement>) {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    setSpot({
      x: ((e.clientX - r.left) / r.width) * 100,
      y: ((e.clientY - r.top) / r.height) * 100,
      active: true,
    });
  }

  return (
    <div
      ref={ref}
      onClick={onClick}
      onMouseMove={onMove}
      onMouseLeave={() => setSpot((s) => ({ ...s, active: false }))}
      style={{
        boxShadow: spot.active
          ? "0 10px 30px rgba(56, 189, 248, 0.18), inset 0 0 0 1px rgba(125, 211, 252, 0.35)"
          : undefined,
      }}
      className={`relative overflow-hidden transition-shadow duration-300 ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-200 z-0"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(360px circle at ${spot.x}% ${spot.y}%, rgba(56,189,248,0.16), rgba(168,85,247,0.08) 42%, transparent 75%)`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

/* Hexagonal Neural-Pulse Emblem + All-Caps "NAMMA OORU BENGALURU" (Adapts to Light & Dark) */
function HexNeuralLogo({
  theme,
  isDark,
}: {
  theme: PaletteTheme;
  isDark: boolean;
}) {
  return (
    <div className="flex items-center gap-2.5 shrink-0">
      <div
        className={`h-9 w-9 rounded-2xl bg-gradient-to-br ${theme.gradientBtn} p-[1.5px] shadow-md shrink-0`}
      >
        <div
          style={{
            backgroundColor: isDark ? "#050c1a" : "#ffffff",
          }}
          className="h-full w-full rounded-[14px] flex items-center justify-center"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke={isDark ? "#38bdf8" : "#1d4ed8"}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polygon points="12 2 21 7 21 17 12 22 3 17 3 7 12 2" />
            <circle cx="12" cy="12" r="3" />
            <path d="M12 2v7M21 7l-6 3.5M3 7l6 3.5" />
          </svg>
        </div>
      </div>
      <div className="leading-tight">
        <div
          style={{ color: isDark ? "#ffffff" : "#0f172a" }}
          className="font-extrabold text-sm sm:text-base tracking-tight whitespace-nowrap flex items-baseline gap-1.5"
        >
          <span>
            TRACEBACK{" "}
            <span
              style={{
                color: isDark ? theme.accentHexDark : theme.accentHexLight,
              }}
            >
              AI 2.0
            </span>
          </span>
          <span
            style={{ color: isDark ? "#7dd3fc" : "#2563eb" }}
            className="text-[9px] font-bold tracking-widest uppercase"
          >
            NAMMA OORU BENGALURU
          </span>
        </div>
        <p
          style={{ color: isDark ? "#cbd5e1" : "#334155" }}
          className="text-[11px] font-medium whitespace-nowrap"
        >
          En problem idhe helu guru — fixed in a jiffy!
        </p>
      </div>
    </div>
  );
}

export default function TracebackApp() {
  const [isDark, setIsDark] = useState(false);
  const [paletteKey, setPaletteKey] = useState<PaletteKey>("cobalt");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [navStyle, setNavStyle] = useState<"topbar" | "sidebar">("sidebar");
  const [activeTab, setActiveTab] = useState<TabKey>("home");
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifBadgeCleared, setNotifBadgeCleared] = useState(false);
  const [todayLabel, setTodayLabel] = useState("");
  const [expandedAnalyticsId, setExpandedAnalyticsId] = useState<string | null>(
    "TB-201"
  );

  // 5-click Developer Mode toggle (on when 5 clicks, off when another 5 clicks)
  const [logoClickCount, setLogoClickCount] = useState(0);
  const [devBannerPhase, setDevBannerPhase] = useState<"off" | "in" | "out">(
    "off"
  );
  const [devToolsUnlocked, setDevToolsUnlocked] = useState(false);
  const [devPanelOpen, setDevPanelOpen] = useState(false);

  const theme = PREMIUM_PALETTES[paletteKey];

  const [issues, setIssues] = useState<CivicIssue[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>("TB-201");

  // Search & filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [sortMode, setSortMode] = useState<"hot" | "recent" | "progress">("hot");
  const [govFilterPill, setGovFilterPill] = useState<
    "all" | "open" | "progress" | "resolved"
  >("all");

  // Auth
  const [user, setUser] = useState<SessionUser | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authWard, setAuthWard] = useState(BENGALURU_WARDS[1].name);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // Report form
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<IssueCategory>("Road & Pothole");
  const [wardIdx, setWardIdx] = useState(0);
  const [locating, setLocating] = useState(false);
  const [coords, setCoords] = useState({
    lat: BENGALURU_WARDS[0].lat,
    lng: BENGALURU_WARDS[0].lng,
  });
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoSourceLabel, setPhotoSourceLabel] = useState<string | null>(null);
  const [verifyNote, setVerifyNote] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const cameraRef = useRef<HTMLInputElement | null>(null);
  const galleryRef = useRef<HTMLInputElement | null>(null);

  const isGovAuthorized = user?.role === "gov_marshal";
  const [editStatus, setEditStatus] = useState<IssueStatus>("In Progress");
  const [editProgress, setEditProgress] = useState(70);
  const [editEta, setEditEta] = useState("2 hrs 30 mins");
  const [editAssociate, setEditAssociate] = useState("Ramesh K.");
  const [editNote, setEditNote] = useState("");

  // Auto-dismiss toast notifications after 4.5 seconds
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  // Scroll progress bar at TOP only
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    setTodayLabel(
      new Intl.DateTimeFormat("en-IN", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      }).format(new Date())
    );
  }, []);

  useEffect(() => {
    fetch("/api/issues")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.issues)) setIssues(d.issues);
      })
      .catch(() => {});
  }, []);

  const selectedIssue = useMemo(
    () => issues.find((i) => i.id === selectedId) || issues[0] || null,
    [issues, selectedId]
  );

  useEffect(() => {
    if (selectedIssue) {
      setEditStatus(selectedIssue.status);
      setEditProgress(selectedIssue.progress);
      setEditEta(selectedIssue.eta);
      setEditAssociate(selectedIssue.fieldAssociate);
      setEditNote(selectedIssue.citizenUpdate);
    }
  }, [selectedIssue]);

  const redZones = useMemo(
    () => issues.filter((i) => i.status !== "Resolved" && i.reportCount >= 5),
    [issues]
  );

  const solvedCount = useMemo(
    () => issues.filter((i) => i.status === "Resolved").length,
    [issues]
  );

  const unassignedCount = useMemo(
    () => issues.filter((i) => i.status === "Reported").length,
    [issues]
  );

  const inProgressCount = useMemo(
    () =>
      issues.filter(
        (i) => i.status === "In Progress" || i.status === "Crew Dispatched"
      ).length,
    [issues]
  );

  const totalSignals = useMemo(
    () => issues.reduce((acc, i) => acc + i.reportCount, 0),
    [issues]
  );

  const topThreePlaces = useMemo(() => {
    const map = new Map<
      string,
      { ward: string; pings: number; count: number }
    >();
    for (const item of issues) {
      const prev = map.get(item.ward) || {
        ward: item.ward,
        pings: 0,
        count: 0,
      };
      map.set(item.ward, {
        ward: item.ward,
        pings: prev.pings + item.reportCount,
        count: prev.count + 1,
      });
    }
    return [...map.values()].sort((a, b) => b.pings - a.pings).slice(0, 3);
  }, [issues]);

  const topPingedIssue = useMemo(() => {
    if (!issues.length) return null;
    return [...issues].sort((a, b) => b.reportCount - a.reportCount)[0];
  }, [issues]);

  const filteredIssues = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = issues.filter((item) => {
      const catOk =
        selectedCategory === "All" || item.category === selectedCategory;
      const qOk =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.ward.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.fieldAssociate.toLowerCase().includes(q);
      return catOk && qOk;
    });
    if (sortMode === "hot")
      return [...list].sort((a, b) => b.reportCount - a.reportCount);
    if (sortMode === "progress")
      return [...list].sort((a, b) => b.progress - a.progress);
    return list;
  }, [issues, searchQuery, selectedCategory, sortMode]);

  const govRows = useMemo(() => {
    if (govFilterPill === "open")
      return issues.filter((i) => i.status === "Reported");
    if (govFilterPill === "progress")
      return issues.filter(
        (i) => i.status === "In Progress" || i.status === "Crew Dispatched"
      );
    if (govFilterPill === "resolved")
      return issues.filter((i) => i.status === "Resolved");
    return issues;
  }, [issues, govFilterPill]);

  const myFiledIssues = useMemo(() => {
    if (!user) return [];
    const exact = issues.filter(
      (i) => i.reportedBy.toLowerCase() === user.name.toLowerCase()
    );
    return exact.length > 0 ? exact : issues.slice(0, 3);
  }, [issues, user]);

  const mySolvedIssues = useMemo(
    () => myFiledIssues.filter((i) => i.status === "Resolved"),
    [myFiledIssues]
  );

  const myActiveIssues = useMemo(
    () => myFiledIssues.filter((i) => i.status !== "Resolved"),
    [myFiledIssues]
  );

  function handleLogoClick() {
    setActiveTab("home");
    const nextCount = logoClickCount + 1;
    if (nextCount < 5) {
      setLogoClickCount(nextCount);
      return;
    }

    setLogoClickCount(0);

    if (devToolsUnlocked) {
      setDevToolsUnlocked(false);
      setDevPanelOpen(false);
      setToast("Developer mode turned off.");
      return;
    }

    setDevBannerPhase("in");
    setTimeout(() => {
      setDevBannerPhase("out");
    }, 450);
    setTimeout(() => {
      setDevBannerPhase("off");
      setDevToolsUnlocked(true);
      setDevPanelOpen(true);
    }, 900);
  }

  interface NavEntry {
    key: TabKey;
    label: string;
    icon: React.ReactNode;
    badge?: string;
    redBadge?: boolean;
  }

  const topBarTabs: NavEntry[] = [
    { key: "home", label: "Home", icon: <Home className="w-3.5 h-3.5" /> },
    { key: "feed", label: "Feed", icon: <Layers className="w-3.5 h-3.5" /> },
    {
      key: "nearby",
      label: "Red-Zone Map",
      icon: <Compass className="w-3.5 h-3.5" />,
      badge: `${redZones.length}`,
      redBadge: true,
    },
    {
      key: "analytics",
      label: "Analytics",
      icon: <BarChart3 className="w-3.5 h-3.5" />,
    },
    ...(user
      ? [
          {
            key: "dashboard" as TabKey,
            label: "My Hub",
            icon: <UserCheck className="w-3.5 h-3.5" />,
            badge: `${myFiledIssues.length}`,
          },
          {
            key: "redeem" as TabKey,
            label: "Redeem",
            icon: <Gift className="w-3.5 h-3.5" />,
            badge: `${user.karma}`,
          },
        ]
      : []),
    ...(isGovAuthorized
      ? [
          {
            key: "gov" as TabKey,
            label: "Gov Portal",
            icon: <Building2 className="w-3.5 h-3.5" />,
          },
        ]
      : []),
    {
      key: "report",
      label: "Report",
      icon: <Plus className="w-3.5 h-3.5" />,
    },
  ];

  const sidebarSections: { heading: string; items: NavEntry[] }[] = [
    {
      heading: "WORKSPACE",
      items: [
        { key: "home", label: "Home", icon: <Home className="w-3.5 h-3.5" /> },
        { key: "feed", label: "Feed", icon: <Layers className="w-3.5 h-3.5" /> },
        {
          key: "nearby",
          label: "Red-Zone Map",
          icon: <Compass className="w-3.5 h-3.5" />,
          badge: `${redZones.length}`,
          redBadge: true,
        },
        {
          key: "analytics",
          label: "Analytics",
          icon: <BarChart3 className="w-3.5 h-3.5" />,
        },
        {
          key: "report",
          label: "Report",
          icon: <Plus className="w-3.5 h-3.5" />,
        },
      ],
    },
    ...(user
      ? [
          {
            heading: "MY ACCOUNT",
            items: [
              {
                key: "dashboard" as TabKey,
                label: "My Hub",
                icon: <UserCheck className="w-3.5 h-3.5" />,
                badge: `${myFiledIssues.length}`,
              },
              {
                key: "redeem" as TabKey,
                label: "Redeem",
                icon: <Gift className="w-3.5 h-3.5" />,
                badge: `${user.karma}`,
              },
            ],
          },
        ]
      : []),
    ...(isGovAuthorized
      ? [
          {
            heading: "CONTROL CENTER",
            items: [
              {
                key: "gov" as TabKey,
                label: "Gov Portal",
                icon: <Building2 className="w-3.5 h-3.5" />,
              },
            ],
          },
        ]
      : []),
  ];

  const cardCls = isDark
    ? "bg-[#081020]/90 border-white/10 text-slate-100 shadow-xl shadow-black/30"
    : "bg-white border-slate-300 text-slate-950 shadow-sm";

  const subCls = isDark
    ? "bg-[#040812]/90 border-white/10 text-slate-100"
    : "bg-slate-100 border-slate-300 text-slate-950";

  const bodyCopy = isDark ? "text-slate-300" : "text-slate-800";
  const metaCopy = isDark ? "text-slate-400" : "text-slate-600";

  function handlePhotoUpload(
    e: React.ChangeEvent<HTMLInputElement>,
    source: "Live Camera" | "Gallery"
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setPhotoPreview(typeof reader.result === "string" ? reader.result : null);
      setPhotoSourceLabel(`${source} • ${file.name}`);
      setToast(`${source} photo attached for Agnes AI verification.`);
    };
    reader.readAsDataURL(file);
  }

  function handleUseMyLocation() {
    if (!navigator.geolocation) {
      setToast("GPS unavailable — click the Bengaluru map to place your pin.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: Number(pos.coords.latitude.toFixed(4)),
          lng: Number(pos.coords.longitude.toFixed(4)),
        });
        setLocating(false);
        setToast("Live GPS coordinates attached.");
      },
      () => {
        setLocating(false);
        setToast("Using selected Bengaluru ward pin.");
      }
    );
  }

  async function handleAuthSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: authMode,
          name: authName,
          email: authEmail,
          password: authPassword,
          ward: authWard,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Sign-in failed");
      } else {
        setUser(data.user);
        setAuthModalOpen(false);
        setActiveTab(data.user.role === "gov_marshal" ? "gov" : "dashboard");
        setToast(`Signed in as ${data.user.name}.`);
      }
    } finally {
      setAuthLoading(false);
    }
  }

  function quickDemoLogin(role: "citizen" | "gov_marshal") {
    if (role === "citizen") {
      setUser({
        id: "USR-1",
        name: "Karthik Gowda",
        email: "karthik@nammablr.in",
        ward: "Koramangala (Ward 151)",
        role: "citizen",
        karma: 215,
      });
      setActiveTab("dashboard");
      setToast("Signed in as Karthik Gowda. My Hub and Redeem are open.");
    } else {
      setUser({
        id: "USR-2",
        name: "Inspector Kavitha Rao",
        email: "marshal@bbmp-demo.in",
        ward: "Silk Board / BTM (Ward 172)",
        role: "gov_marshal",
        karma: 450,
      });
      setActiveTab("gov");
      setToast("Gov Marshal verified — Gov Portal unlocked.");
    }
    setAuthModalOpen(false);
  }

  async function handleCreateIssue(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    setSubmitting(true);
    setVerifyNote(
      "Agnes AI and technical squad verifying photo, location, and duplicates..."
    );
    await new Promise((r) => setTimeout(r, 420));

    try {
      const fullDesc = photoSourceLabel
        ? `${description.trim()} [${photoSourceLabel} | ${coords.lat}, ${coords.lng}]`
        : `${description.trim()} [${coords.lat}, ${coords.lng}]`;

      const res = await fetch("/api/issues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description: fullDesc,
          category,
          ward: BENGALURU_WARDS[wardIdx].name,
          lat: coords.lat,
          lng: coords.lng,
          reportedBy: user?.name || "Bengaluru Citizen",
        }),
      });
      const data = await res.json();
      if (Array.isArray(data.issues)) setIssues(data.issues);
      if (data.issue) setSelectedId(data.issue.id);
      if (user) setUser({ ...user, karma: user.karma + 25 });

      setNotifBadgeCleared(false);
      setToast(
        data.merged
          ? `Merged into ${data.issue.id} (${data.issue.reportCount} reports) — +25 Karma earned.`
          : `Report ${data.issue?.id} published and assigned to ${data.issue?.fieldAssociate} (+25 Karma).`
      );
      setTitle("");
      setDescription("");
      setPhotoPreview(null);
      setPhotoSourceLabel(null);
      setActiveTab(user ? "dashboard" : "feed");
    } finally {
      setSubmitting(false);
      setVerifyNote(null);
    }
  }

  async function handleUpvote(id: string) {
    const res = await fetch("/api/issues", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action: "upvote" }),
    });
    const data = await res.json();
    if (Array.isArray(data.issues)) {
      setIssues(data.issues);
      setNotifBadgeCleared(false);
      setToast("Report count increased — hotspot priority updated.");
    }
  }

  async function handleFieldUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!isGovAuthorized || !selectedIssue) return;
    const res = await fetch("/api/issues", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: selectedIssue.id,
        status: editStatus,
        progress: Number(editProgress),
        eta: editEta,
        fieldAssociate: editAssociate,
        citizenUpdate: editNote,
      }),
    });
    const data = await res.json();
    if (Array.isArray(data.issues)) {
      setIssues(data.issues);
      setToast(`Updated ${selectedIssue.id}: ${editProgress}% • ETA ${editEta}.`);
    }
  }

  function renderAccountCard() {
    if (user) {
      return (
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("dashboard")}
            className="flex items-center gap-2 min-w-0 text-left"
          >
            <div
              className={`h-8 w-8 rounded-full bg-gradient-to-r ${theme.gradientBtn} text-xs font-extrabold flex items-center justify-center shrink-0`}
            >
              {getInitials(user.name)}
            </div>
            <div className="min-w-0">
              <div
                style={{ color: isDark ? "#ffffff" : "#0f172a" }}
                className="text-xs font-bold truncate"
              >
                {user.name}
              </div>
              <div className={`text-[10px] truncate ${metaCopy}`}>
                {user.role === "gov_marshal"
                  ? "Gov Marshal"
                  : `${user.karma} pts`}
              </div>
            </div>
          </button>
          <button
            type="button"
            onClick={() => {
              setUser(null);
              if (activeTab === "gov" || activeTab === "redeem") {
                setActiveTab("home");
              }
              setToast("Signed out.");
            }}
            aria-label="Sign out"
            className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-slate-800 dark:text-slate-200"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      );
    }

    return (
      <button
        type="button"
        onClick={() => setAuthModalOpen(true)}
        className={`w-full py-2 px-3 rounded-xl bg-gradient-to-r ${theme.gradientBtn} text-xs font-extrabold flex items-center justify-center gap-1.5`}
      >
        <LogIn className="w-3.5 h-3.5" />
        <span>Sign In / Account</span>
      </button>
    );
  }

  const gridSummary = `${issues.length} active issues, ${
    redZones.length
  } Red Zones (${redZones.map((r) => r.ward).join(", ")})`;

  const govKpis = [
    {
      label: "TOTAL SIGNALS",
      val: `${totalSignals}`,
      sub: "↗ 8% vs. last week",
      cls: theme.accentText,
      icon: <Radio className={`w-4 h-4 ${theme.accentText}`} />,
    },
    {
      label: "RED ZONES",
      val: `${redZones.length}`,
      sub: "5+ reports merged",
      cls: "text-rose-600 dark:text-rose-400",
      icon: <ShieldAlert className="w-4 h-4 text-rose-500" />,
    },
    {
      label: "IN PROGRESS",
      val: `${inProgressCount}`,
      sub: "Active field crews",
      cls: "text-amber-700 dark:text-amber-400",
      icon: <HardHat className="w-4 h-4 text-amber-500" />,
    },
    {
      label: "AVG RESPONSE",
      val: "1h 42m",
      sub: "↘ 12% faster vs. last week",
      cls: theme.accentText,
      icon: <Clock className={`w-4 h-4 ${theme.accentText}`} />,
    },
    {
      label: "RESOLVED",
      val: `${solvedCount}`,
      sub: "↗ 9% vs. last week",
      cls: "text-emerald-700 dark:text-emerald-400",
      icon: <CheckCircle2 className="w-4 h-4 text-emerald-500" />,
    },
  ];

  return (
    <div
      style={{
        backgroundColor: isDark ? "#050811" : "#f3f7fc",
        color: isDark ? "#f1f5f9" : "#0f172a",
      }}
      className="min-h-screen w-full transition-colors duration-300 relative flex flex-col justify-between pb-14"
    >
      {/* Top Scroll Progress Bar ONLY */}
      <motion.div
        style={{ scaleX }}
        className={`fixed top-0 left-0 right-0 h-[3px] origin-left bg-gradient-to-r ${theme.gradientBar} z-50`}
      />

      {/* Ambient Glows (Dark Mode) */}
      {isDark && (
        <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
          <div
            className={`absolute -top-32 left-1/4 h-[440px] w-[440px] rounded-full blur-3xl ${theme.orbOne}`}
          />
          <div
            className={`absolute top-1/3 right-1/6 h-[400px] w-[400px] rounded-full blur-3xl ${theme.orbTwo}`}
          />
        </div>
      )}

      {/* Top Header */}
      <header
        style={{
          backgroundColor: isDark
            ? "rgba(7, 11, 22, 0.9)"
            : "rgba(255, 255, 255, 0.96)",
        }}
        className={`sticky top-0 z-40 border-b backdrop-blur-2xl w-full ${
          isDark ? "border-white/10" : "border-slate-300"
        }`}
      >
        <div className="w-full px-3 sm:px-5 py-2.5 flex items-center justify-between gap-3 lg:flex-nowrap">
          <button
            type="button"
            onClick={handleLogoClick}
            title="Click 5 times to toggle Developer Mode"
            className="text-left shrink-0"
          >
            <HexNeuralLogo theme={theme} isDark={isDark} />
          </button>

          {/* Top Pill Navigation */}
          <div className="hidden lg:flex flex-1 justify-center min-w-0 px-2">
            <AnimatePresence mode="wait">
              {navStyle === "topbar" && (
                <motion.nav
                  key="top-pill-bar"
                  layout
                  initial={{ y: -20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -20, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  aria-label="Primary tabs"
                  style={{
                    backgroundColor: isDark
                      ? "rgba(255, 255, 255, 0.06)"
                      : "#e2e8f0",
                  }}
                  className={`flex items-center gap-1 px-2 py-1.5 rounded-full border shrink-0 ${
                    isDark ? "border-white/15" : "border-slate-300"
                  }`}
                >
                  {topBarTabs.map((tab) => {
                    const active = activeTab === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setActiveTab(tab.key)}
                        style={{
                          color: active
                            ? isDark
                              ? "#ffffff"
                              : "#0f172a"
                            : isDark
                            ? "#cbd5e1"
                            : "#1e293b",
                        }}
                        className="relative shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold leading-none transition-colors"
                      >
                        {active && (
                          <motion.span
                            layoutId="activeTopPill"
                            transition={{
                              type: "spring",
                              stiffness: 450,
                              damping: 32,
                            }}
                            style={{
                              backgroundColor: isDark
                                ? "rgba(56, 189, 248, 0.2)"
                                : "#ffffff",
                            }}
                            className={`absolute inset-0 rounded-full -z-0 border ${
                              isDark
                                ? theme.accentBorder
                                : "border-slate-400/60 shadow-xs"
                            }`}
                          />
                        )}
                        <span className="relative z-10 inline-flex items-center gap-1.5 whitespace-nowrap">
                          {tab.icon}
                          <span>{tab.label}</span>
                          {tab.badge && (
                            <span
                              className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold leading-none ${
                                tab.redBadge
                                  ? "bg-rose-600 text-white"
                                  : theme.badgeBg
                              }`}
                            >
                              {tab.badge}
                            </span>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </motion.nav>
              )}
            </AnimatePresence>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2 shrink-0 relative">
            <div className="relative">
              <button
                type="button"
                onClick={() => setPaletteOpen((v) => !v)}
                className={`h-9 px-2.5 rounded-full border text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap ${subCls}`}
              >
                <span className={`h-2.5 w-2.5 rounded-full ${theme.swatch}`} />
                <Palette className={`w-3.5 h-3.5 ${theme.accentText}`} />
                <span className="hidden 2xl:inline">{theme.name}</span>
              </button>

              <AnimatePresence>
                {paletteOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    className={`absolute right-0 mt-2 w-48 rounded-2xl p-2 border shadow-2xl z-[9995] space-y-1 ${cardCls}`}
                  >
                    {(Object.keys(PREMIUM_PALETTES) as PaletteKey[]).map(
                      (k) => {
                        const p = PREMIUM_PALETTES[k];
                        return (
                          <button
                            key={k}
                            type="button"
                            onClick={() => {
                              setPaletteKey(k);
                              setPaletteOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-semibold ${
                              paletteKey === k
                                ? `${p.accentBg} ${p.accentText}`
                                : "hover:bg-black/5 dark:hover:bg-white/5"
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              <span
                                className={`h-2.5 w-2.5 rounded-full ${p.swatch}`}
                              />
                              {p.name}
                            </span>
                            {paletteKey === k && <span>✓</span>}
                          </button>
                        );
                      }
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={() =>
                setNavStyle((prev) => (prev === "topbar" ? "sidebar" : "topbar"))
              }
              className={`hidden lg:inline-flex h-9 px-3 rounded-full border text-xs font-bold items-center gap-1.5 whitespace-nowrap ${subCls}`}
            >
              {navStyle === "topbar" ? (
                <>
                  <PanelLeft className={`w-3.5 h-3.5 ${theme.accentText}`} />
                  <span>Sidebar</span>
                </>
              ) : (
                <>
                  <PanelTop className={`w-3.5 h-3.5 ${theme.accentText}`} />
                  <span>Top Pill</span>
                </>
              )}
            </button>

            {todayLabel && (
              <div
                className={`hidden sm:inline-flex h-9 px-3 rounded-full border text-xs font-semibold items-center gap-1.5 whitespace-nowrap ${subCls}`}
              >
                <Calendar className={`w-3.5 h-3.5 ${theme.accentText}`} />
                <span>{todayLabel}</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => setActiveTab("report")}
              className={`h-10 px-4 rounded-xl text-xs sm:text-sm font-extrabold bg-gradient-to-r ${theme.gradientBtn} shadow-md inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 hover:brightness-105 transition`}
            >
              <Plus className="w-4 h-4" />
              <span>Report</span>
            </button>

            {/* Notification Bell (Clears badge pin once opened) */}
            <button
              type="button"
              onClick={() => {
                setNotifOpen((v) => !v);
                setNotifBadgeCleared(true);
              }}
              aria-label="Notifications"
              className={`relative h-9 w-9 rounded-full border flex items-center justify-center shrink-0 ${subCls}`}
            >
              <Bell className="w-4 h-4" />
              {!notifBadgeCleared && redZones.length > 0 && (
                <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-rose-600 text-white text-[9px] font-extrabold flex items-center justify-center">
                  {redZones.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsDark((v) => !v)}
              aria-label="Toggle light or dark theme"
              className={`h-9 w-9 rounded-full border flex items-center justify-center shrink-0 ${subCls}`}
            >
              {isDark ? (
                <Sun className={`w-4 h-4 ${theme.accentText}`} />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            {/* Sign In / Account button ONLY in Top Pill mode */}
            {navStyle === "topbar" &&
              (user ? (
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveTab("dashboard")}
                    className={`h-9 px-3 rounded-full text-xs font-bold border inline-flex items-center gap-1.5 whitespace-nowrap ${theme.accentBg} ${theme.accentBorder} ${theme.accentText}`}
                  >
                    <span className="font-extrabold">{getInitials(user.name)}</span>
                    <span>{user.name.split(" ")[0]}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUser(null);
                      if (activeTab === "gov" || activeTab === "redeem") {
                        setActiveTab("home");
                      }
                      setToast("Signed out.");
                    }}
                    aria-label="Sign out"
                    className={`h-9 w-9 rounded-full border flex items-center justify-center shrink-0 ${subCls}`}
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className={`h-9 px-3.5 rounded-full text-xs font-bold border inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${subCls}`}
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </button>
              ))}

            <AnimatePresence>
              {notifOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className={`absolute right-0 top-11 w-80 rounded-2xl p-4 border shadow-2xl z-[9995] space-y-2.5 ${cardCls}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">
                      Bengaluru Red-Zone Alerts
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="opacity-60 hover:opacity-100"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {redZones.map((rz) => (
                    <div
                      key={rz.id}
                      onClick={() => {
                        setSelectedId(rz.id);
                        setActiveTab("nearby");
                        setNotifOpen(false);
                      }}
                      className={`cursor-pointer rounded-xl p-2.5 border text-xs ${subCls}`}
                    >
                      <div className="font-bold text-rose-500 flex items-center gap-1.5">
                        {getIssueCategoryIcon(rz.category)}
                        <span>
                          RED ZONE • {rz.id} ({rz.reportCount} reports)
                        </span>
                      </div>
                      <div className="font-semibold mt-0.5">{rz.title}</div>
                      <div className={`text-[11px] ${metaCopy}`}>
                        ETA {rz.eta} • {rz.fieldAssociate}
                      </div>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Single-Line Mobile Strip */}
        <div className="flex lg:hidden items-center gap-1.5 px-4 pb-2 overflow-x-auto flex-nowrap">
          {topBarTabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${
                  active
                    ? `bg-gradient-to-r ${theme.gradientBtn} border-transparent`
                    : subCls
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Auto-Dismissing Toast (4.5s) */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="w-full px-3 sm:px-5 pt-3 relative z-30"
          >
            <div
              className={`rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold flex items-center justify-between border shadow-lg ${cardCls}`}
            >
              <span className="flex items-center gap-2">
                <Sparkles className={`w-4 h-4 ${theme.accentText} shrink-0`} />
                {toast}
              </span>
              <button
                type="button"
                onClick={() => setToast(null)}
                className="opacity-70 hover:opacity-100 ml-3"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Truly Fixed Sidebar + Main Content */}
      <div className="w-full px-3 sm:px-5 py-5 relative z-10 flex-1">
        <AnimatePresence>
          {navStyle === "sidebar" && (
            <motion.aside
              key="fixed-sidebar"
              initial={{ x: -48, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -48, opacity: 0 }}
              transition={{ type: "spring", stiffness: 340, damping: 28 }}
              className={`hidden lg:flex lg:flex-col lg:justify-between fixed top-16 left-3 w-52 h-[calc(100vh-7.5rem)] border-r pr-3 z-20 ${
                isDark ? "border-white/10" : "border-slate-300"
              }`}
            >
              <div className="space-y-4">
                {sidebarSections.map((sec) => (
                  <div key={sec.heading} className="space-y-1">
                    <div
                      className={`px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider ${metaCopy}`}
                    >
                      {sec.heading}
                    </div>
                    {sec.items.map((tab) => {
                      const active = activeTab === tab.key;
                      return (
                        <button
                          key={tab.key}
                          type="button"
                          onClick={() => setActiveTab(tab.key)}
                          style={{
                            color: active
                              ? isDark
                                ? "#ffffff"
                                : "#0f172a"
                              : isDark
                              ? "#cbd5e1"
                              : "#1e293b",
                          }}
                          className="relative w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-left transition-colors"
                        >
                          {active && (
                            <motion.span
                              layoutId="sidebarLiquidGlass"
                              transition={{
                                type: "spring",
                                stiffness: 450,
                                damping: 32,
                              }}
                              style={{
                                backgroundColor: isDark
                                  ? "rgba(56, 189, 248, 0.2)"
                                  : "#e0f2fe",
                              }}
                              className={`absolute inset-0 rounded-xl -z-0 border ${
                                isDark
                                  ? theme.accentBorder
                                  : "border-sky-300/80 shadow-2xs"
                              }`}
                            />
                          )}
                          <span className="relative z-10 flex items-center gap-2 truncate">
                            {tab.icon}
                            <span className="truncate">{tab.label}</span>
                          </span>
                          {tab.badge && (
                            <span
                              className={`relative z-10 px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                                tab.redBadge
                                  ? "bg-rose-600 text-white"
                                  : theme.badgeBg
                              }`}
                            >
                              {tab.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Main View Column (Offset when Sidebar is active so Sidebar never scrolls or collides) */}
        <main className={navStyle === "sidebar" ? "lg:pl-56 w-full" : "w-full"}>
          <AnimatePresence mode="wait">
            {/* 1. HOME */}
            {activeTab === "home" && (
              <motion.div
                key="home"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.28 }}
                className="space-y-6"
              >
                <HoloCard
                  className={`rounded-3xl p-7 sm:p-9 border space-y-5 ${cardCls}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold border ${theme.accentBg} ${theme.accentText} ${theme.accentBorder}`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      NAMMA OORU BENGALURU CIVIC DESK
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      ↘ 12% faster ward triage vs. last week
                    </span>
                  </div>

                  <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
                    Namaskara Bengaluru, en problem helu guru?
                  </h1>

                  <p
                    className={`text-sm sm:text-base max-w-2xl leading-relaxed ${bodyCopy}`}
                  >
                    A clean, focused civic desk for Bengaluru wards. Snap proof,
                    pin the spot, merge duplicate reports into{" "}
                    <span className="text-rose-600 dark:text-rose-400 font-bold">
                      Red Zones
                    </span>
                    , and follow honest field progress without ticket clutter.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setActiveTab("report")}
                      className={`px-5 py-3 rounded-2xl text-xs sm:text-sm font-extrabold bg-gradient-to-r ${theme.gradientBtn} shadow-md inline-flex items-center gap-2`}
                    >
                      <Plus className="w-4 h-4" />
                      Report an issue (+25 Karma)
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("nearby")}
                      className={`px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold border inline-flex items-center gap-2 ${subCls}`}
                    >
                      <Compass className="w-4 h-4 text-rose-500" />
                      <span>Explore Red-Zone Map</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </HoloCard>

                {/* Top 3 Places Leaderboard + Compact Right Top-Pinged Issue Card */}
                <div className="grid lg:grid-cols-2 gap-5">
                  <HoloCard
                    className={`rounded-3xl p-6 border space-y-3.5 ${cardCls}`}
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="text-base font-extrabold flex items-center gap-2">
                        <Trophy className={`w-4 h-4 ${theme.accentText}`} />
                        Top 3 Places Leaderboard
                      </h2>
                      <span className={`text-xs font-semibold ${metaCopy}`}>
                        Most Issues
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {topThreePlaces.map((place, idx) => (
                        <div
                          key={place.ward}
                          onClick={() => setActiveTab("nearby")}
                          className={`cursor-pointer rounded-2xl p-3.5 border flex items-center justify-between gap-3 transition hover:border-sky-400/40 ${subCls}`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={`h-7 w-7 rounded-full text-xs font-black flex items-center justify-center shrink-0 ${
                                idx === 0
                                  ? "bg-rose-600 text-white"
                                  : theme.badgeBg
                              }`}
                            >
                              #{idx + 1}
                            </span>
                            <div className="min-w-0">
                              <div className="text-xs sm:text-sm font-bold truncate flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5 shrink-0 opacity-70" />
                                <span className="truncate">{place.ward}</span>
                              </div>
                              <div className={`text-[11px] ${metaCopy}`}>
                                {place.count} active report
                                {place.count > 1 ? "s" : ""}
                              </div>
                            </div>
                          </div>

                          <span className="shrink-0 px-2.5 py-1 rounded-lg text-xs font-extrabold bg-rose-500/15 text-rose-600 dark:text-rose-400">
                            {place.pings} pings
                          </span>
                        </div>
                      ))}
                    </div>
                  </HoloCard>

                  <HoloCard className={`rounded-3xl p-6 border space-y-4 ${cardCls}`}>
                    {topPingedIssue && (
                      <>
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase text-rose-600 dark:text-rose-400">
                            <Flame className="w-4 h-4" />
                            Most Pinged Issue
                          </span>
                          <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-rose-600 text-white">
                            {topPingedIssue.reportCount} pings
                          </span>
                        </div>

                        <div className="flex items-start gap-2.5">
                          <div className="mt-0.5">
                            {getIssueCategoryIcon(topPingedIssue.category)}
                          </div>
                          <div>
                            <div className={`text-xs font-mono ${metaCopy}`}>
                              {topPingedIssue.id} • {topPingedIssue.ward}
                            </div>
                            <h2 className="text-lg sm:text-xl font-black mt-0.5">
                              {topPingedIssue.title}
                            </h2>
                          </div>
                        </div>

                        <p
                          className={`text-xs sm:text-sm leading-relaxed ${bodyCopy}`}
                        >
                          {topPingedIssue.description}
                        </p>

                        <div className="space-y-2">
                          <div className="flex justify-between text-xs font-semibold">
                            <span>
                              {topPingedIssue.status} •{" "}
                              {topPingedIssue.progress}% Done
                            </span>
                            <span className="inline-flex items-center gap-1 font-bold">
                              <Clock className="w-3.5 h-3.5 text-amber-500" />
                              ETA: {topPingedIssue.eta}
                            </span>
                          </div>

                          <ThresholdProgressBar
                            progress={topPingedIssue.progress}
                            isDark={isDark}
                          />
                        </div>

                        <div
                          className={`rounded-2xl p-3 text-xs border flex items-center justify-between gap-2 ${subCls}`}
                        >
                          <span>
                            <strong>{topPingedIssue.fieldAssociate}</strong> •{" "}
                            {topPingedIssue.citizenUpdate}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleUpvote(topPingedIssue.id)}
                            className={`shrink-0 px-3 py-1.5 rounded-xl font-extrabold text-xs bg-gradient-to-r ${theme.gradientBtn}`}
                          >
                            +1 Ping
                          </button>
                        </div>
                      </>
                    )}
                  </HoloCard>
                </div>

                {/* 3 Instruction Cards Below the 2 Cards */}
                <div className="grid md:grid-cols-3 gap-4">
                  <HoloCard
                    onClick={() => setActiveTab("report")}
                    className={`cursor-pointer rounded-2xl p-5 border space-y-2 transition hover:-translate-y-0.5 ${cardCls}`}
                  >
                    <div
                      className={`text-xs font-extrabold uppercase ${theme.accentText}`}
                    >
                      01 • VERIFIED CAPTURE
                    </div>
                    <h2 className="font-bold text-base">Photo + GPS Proof</h2>
                    <p className={`text-xs leading-relaxed ${bodyCopy}`}>
                      Attach a live camera photo or gallery image and drop a pin
                      directly on your Bengaluru ward.
                    </p>
                  </HoloCard>

                  <HoloCard
                    onClick={() => setActiveTab("nearby")}
                    className={`cursor-pointer rounded-2xl p-5 border space-y-2 transition hover:-translate-y-0.5 ${cardCls}`}
                  >
                    <div className="text-xs font-extrabold uppercase text-rose-600 dark:text-rose-400">
                      02 • SMART CLUSTERING
                    </div>
                    <h2 className="font-bold text-base">Red-Zone Deduplication</h2>
                    <p className={`text-xs leading-relaxed ${bodyCopy}`}>
                      Agnes AI groups overlapping reports at the same junction so
                      high-impact spots surface first.
                    </p>
                  </HoloCard>

                  <HoloCard
                    onClick={() =>
                      user ? setActiveTab("dashboard") : setAuthModalOpen(true)
                    }
                    className={`cursor-pointer rounded-2xl p-5 border space-y-2 transition hover:-translate-y-0.5 ${cardCls}`}
                  >
                    <div className="text-xs font-extrabold uppercase text-emerald-700 dark:text-emerald-400">
                      03 • LIVE ACCOUNTABILITY
                    </div>
                    <h2 className="font-bold text-base">
                      ETAs &amp; Karma Rewards
                    </h2>
                    <p className={`text-xs leading-relaxed ${bodyCopy}`}>
                      Follow assigned crews, track completion stages, and collect
                      Karma points as you report.
                    </p>
                  </HoloCard>
                </div>
              </motion.div>
            )}

            {/* 2. MY HUB */}
            {activeTab === "dashboard" && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {!user ? (
                  <HoloCard
                    className={`rounded-3xl p-8 border text-center max-w-lg mx-auto space-y-4 ${cardCls}`}
                  >
                    <h2 className="text-xl font-bold">
                      Sign In to View Your Filed &amp; Solved Hub
                    </h2>
                    <button
                      type="button"
                      onClick={() => setAuthModalOpen(true)}
                      className={`px-6 py-3 rounded-2xl bg-gradient-to-r ${theme.gradientBtn} text-sm font-extrabold`}
                    >
                      Sign In / Create Account
                    </button>
                  </HoloCard>
                ) : (
                  <>
                    <HoloCard
                      className={`rounded-3xl p-6 border flex flex-wrap items-center justify-between gap-4 ${cardCls}`}
                    >
                      <div className="flex items-center gap-3.5">
                        <div
                          className={`h-12 w-12 rounded-2xl bg-gradient-to-r ${theme.gradientBtn} text-base font-black flex items-center justify-center shrink-0`}
                        >
                          {getInitials(user.name)}
                        </div>
                        <div>
                          <div
                            className={`text-xs font-extrabold uppercase ${theme.accentText}`}
                          >
                            {user.ward}
                          </div>
                          <h1 className="text-2xl font-black mt-0.5">
                            Namaskara, {user.name}!
                          </h1>
                          <p className={`text-xs sm:text-sm ${bodyCopy}`}>
                            {myFiledIssues.length} filed •{" "}
                            {mySolvedIssues.length} solved •{" "}
                            <strong className={theme.accentText}>
                              {user.karma} Karma pts
                            </strong>
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveTab("redeem")}
                          className={`px-4 py-2.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 ${subCls}`}
                        >
                          <Gift className={`w-4 h-4 ${theme.accentText}`} />
                          Redeem ({user.karma})
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab("report")}
                          className={`px-4 py-2.5 rounded-xl bg-gradient-to-r ${theme.gradientBtn} text-xs font-extrabold inline-flex items-center gap-1.5`}
                        >
                          <Plus className="w-4 h-4" />
                          New Report
                        </button>
                      </div>
                    </HoloCard>

                    <div className="grid lg:grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <h2 className="text-base font-bold flex items-center gap-2">
                          <Activity className="w-4 h-4 text-amber-500" />
                          Your Active Tickets ({myActiveIssues.length})
                        </h2>
                        {myActiveIssues.map((item) => (
                          <HoloCard
                            key={item.id}
                            className={`rounded-2xl p-4 border space-y-2.5 ${cardCls}`}
                          >
                            <div className="flex justify-between text-xs">
                              <span
                                className={`font-mono flex items-center gap-1.5 ${metaCopy}`}
                              >
                                {getIssueCategoryIcon(item.category)}
                                <span>
                                  {item.id} • {item.category}
                                </span>
                              </span>
                              <span className="font-bold text-amber-600 dark:text-amber-400">
                                ETA {item.eta} ({item.progress}%)
                              </span>
                            </div>
                            <h3 className="font-bold text-sm">{item.title}</h3>
                            <ThresholdProgressBar
                              progress={item.progress}
                              isDark={isDark}
                            />
                            <p className={`text-xs ${bodyCopy}`}>
                              <strong>{item.fieldAssociate}</strong>:{" "}
                              {item.citizenUpdate}
                            </p>
                          </HoloCard>
                        ))}
                      </div>

                      <div className="space-y-3">
                        <h2 className="text-base font-bold flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 text-emerald-500" />
                          Solved Tickets ({mySolvedIssues.length})
                        </h2>
                        {mySolvedIssues.length === 0 ? (
                          <HoloCard
                            className={`rounded-2xl p-6 border text-xs sm:text-sm ${cardCls} ${bodyCopy}`}
                          >
                            None resolved yet — when an authorized Gov Marshal
                            marks a ticket Resolved, it shows up right here.
                          </HoloCard>
                        ) : (
                          mySolvedIssues.map((item) => (
                            <HoloCard
                              key={item.id}
                              className={`rounded-2xl p-4 border space-y-2 ${cardCls}`}
                            >
                              <div className="flex justify-between text-xs">
                                <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1.5">
                                  {getIssueCategoryIcon(item.category)}
                                  <span>{item.id} • SOLVED</span>
                                </span>
                                <span className={metaCopy}>{item.ward}</span>
                              </div>
                              <h3 className="font-bold text-sm">{item.title}</h3>
                              <ThresholdProgressBar
                                progress={100}
                                isDark={isDark}
                              />
                              <p className={`text-xs ${bodyCopy}`}>
                                Resolved by {item.fieldAssociate} —{" "}
                                {item.citizenUpdate}
                              </p>
                            </HoloCard>
                          ))
                        )}
                      </div>
                    </div>
                  </>
                )}
              </motion.div>
            )}

            {/* 3. REDEEM SECTION */}
            {activeTab === "redeem" && user && (
              <motion.div
                key="redeem"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <HoloCard
                  className={`rounded-3xl p-6 border flex flex-wrap items-center justify-between gap-4 ${cardCls}`}
                >
                  <div className="space-y-1.5 max-w-2xl">
                    <span
                      className={`text-xs font-extrabold uppercase px-3 py-1 rounded-full border inline-block ${theme.accentBg} ${theme.accentText} ${theme.accentBorder}`}
                    >
                      REWARD STORE • CURRENTLY WORKING ON IT
                    </span>
                    <h1 className="text-2xl font-black">
                      Trade Karma Points for Gifts &amp; Civic Perks
                    </h1>
                    <p className={`text-xs sm:text-sm ${bodyCopy}`}>
                      Every verified issue you report earns points. We are
                      currently working on the gift redemption catalog so you
                      can trade your points for gifts and passes soon!
                    </p>
                  </div>
                  <div
                    className={`rounded-2xl px-5 py-3.5 border text-center ${subCls}`}
                  >
                    <div className={`text-2xl font-black ${theme.accentText}`}>
                      {user.karma} pts
                    </div>
                    <div className={`text-xs ${metaCopy}`}>Available Points</div>
                  </div>
                </HoloCard>

                <div className="grid sm:grid-cols-3 gap-4">
                  {[
                    {
                      title: "Commuter Pass Voucher",
                      pts: "250 pts",
                      note: "Currently working on partner voucher checkout.",
                    },
                    {
                      title: "Eco Gift Hamper",
                      pts: "400 pts",
                      note: "Currently working on gift fulfillment.",
                    },
                    {
                      title: "Civic Champion Badge & Gift",
                      pts: "600 pts",
                      note: "Currently working on reward redemption.",
                    },
                  ].map((gift) => (
                    <HoloCard
                      key={gift.title}
                      className={`rounded-2xl p-5 border space-y-2.5 ${cardCls}`}
                    >
                      <div className="flex items-center justify-between">
                        <Gift className={`w-5 h-5 ${theme.accentText}`} />
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-400">
                          {gift.pts}
                        </span>
                      </div>
                      <h3 className="font-bold text-sm">{gift.title}</h3>
                      <p className={`text-xs ${bodyCopy}`}>{gift.note}</p>
                      <button
                        type="button"
                        disabled
                        className={`w-full py-2 rounded-xl text-xs font-bold border opacity-75 cursor-not-allowed ${subCls}`}
                      >
                        Currently working on it
                      </button>
                    </HoloCard>
                  ))}
                </div>
              </motion.div>
            )}

            {/* 4. GOVERNMENT PORTAL */}
            {activeTab === "gov" && isGovAuthorized && (
              <motion.div
                key="gov"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-5"
              >
                <HoloCard className={`rounded-3xl p-4 border space-y-3 ${cardCls}`}>
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                    <span className="text-sm font-bold">Needs Attention</span>
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-500 text-slate-950">
                      ACTION REQUIRED
                    </span>
                  </div>

                  <div className="grid md:grid-cols-3 gap-3.5">
                    <div className={`rounded-2xl p-4 border space-y-2 ${subCls}`}>
                      <div className="text-xs font-bold text-rose-600 dark:text-rose-400">
                        ▲ {redZones.length} active Red Zones — within SLA
                      </div>
                      <p className={`text-xs ${bodyCopy}`}>
                        High-volume ward hotspots clustered for rapid squad action.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          if (redZones[0]) setSelectedId(redZones[0].id);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-300 text-xs font-bold"
                      >
                        Focus hotspot
                      </button>
                    </div>

                    <div className={`rounded-2xl p-4 border space-y-2 ${subCls}`}>
                      <div className="text-xs font-bold text-amber-700 dark:text-amber-400">
                        ▲ {unassignedCount} unassigned reports
                      </div>
                      <p className={`text-xs ${bodyCopy}`}>
                        Dispatch a crew and set live ETA in the panel below.
                      </p>
                      <button
                        type="button"
                        onClick={() => setEditStatus("Crew Dispatched")}
                        className="px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold"
                      >
                        Assign crew
                      </button>
                    </div>

                    <div className={`rounded-2xl p-4 border space-y-2 ${subCls}`}>
                      <div className="text-xs font-bold">
                        1 nearing SLA window •{" "}
                        <span className="text-amber-700 dark:text-amber-400">
                          2H REMAINING
                        </span>
                      </div>
                      <p className={`text-xs ${bodyCopy}`}>
                        Verify on-ground progress on the Bengaluru map.
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveTab("nearby")}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-bold ${theme.accentText}`}
                      >
                        Open full map
                      </button>
                    </div>
                  </div>
                </HoloCard>

                <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
                  {govKpis.map((kpi) => (
                    <HoloCard
                      key={kpi.label}
                      className={`rounded-2xl p-4 border space-y-1 ${cardCls}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-[10px] font-bold ${metaCopy}`}>
                          {kpi.label}
                        </span>
                        {kpi.icon}
                      </div>
                      <div className="text-2xl font-black">{kpi.val}</div>
                      <div className={`text-xs font-semibold ${kpi.cls}`}>
                        {kpi.sub}
                      </div>
                    </HoloCard>
                  ))}
                </div>

                <div className="grid lg:grid-cols-12 gap-5">
                  <div className="lg:col-span-6 space-y-3">
                    {issues.map((item) => {
                      const isRed =
                        item.status !== "Resolved" && item.reportCount >= 5;
                      return (
                        <HoloCard
                          key={item.id}
                          onClick={() => setSelectedId(item.id)}
                          className={`cursor-pointer rounded-2xl p-4 border transition space-y-2 ${
                            selectedIssue?.id === item.id
                              ? `${theme.accentBorder} ring-1`
                              : cardCls
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                            <span className="font-bold truncate flex items-center gap-2">
                              {getIssueCategoryIcon(item.category)}
                              <span className="truncate">
                                {item.id} • {item.title}
                              </span>
                            </span>
                            <span
                              className={`font-extrabold shrink-0 ${
                                isRed
                                  ? "text-rose-600 dark:text-rose-400"
                                  : theme.accentText
                              }`}
                            >
                              {item.reportCount} Signals
                            </span>
                          </div>
                          <ThresholdProgressBar
                            progress={item.progress}
                            isDark={isDark}
                          />
                          <div
                            className={`flex items-center justify-between text-xs ${metaCopy}`}
                          >
                            <span>
                              {item.category} • {item.fieldAssociate} •{" "}
                              {item.status}
                            </span>
                            <span className="font-semibold">
                              {item.progress}% • ETA {item.eta}
                            </span>
                          </div>
                        </HoloCard>
                      );
                    })}
                  </div>

                  <div className="lg:col-span-6 space-y-5">
                    <HoloCard
                      className={`rounded-3xl p-4 border space-y-2.5 ${cardCls}`}
                    >
                      <div className="flex items-center justify-between">
                        <h2 className="text-sm font-bold">Bengaluru Live Map</h2>
                        <span className={`text-xs ${metaCopy}`}>
                          {issues.length} markers
                        </span>
                      </div>
                      <BengaluruMap
                        issues={issues}
                        selectedId={selectedIssue?.id || null}
                        onSelectIssue={(id) => setSelectedId(id)}
                        userCoords={coords}
                        isDark={isDark}
                        heightClass="h-[250px]"
                      />
                    </HoloCard>

                    <HoloCard className={`rounded-3xl p-5 border ${cardCls}`}>
                      <form onSubmit={handleFieldUpdate} className="space-y-3.5">
                        <div className="flex items-center justify-between">
                          <h3 className="font-bold text-base">
                            Dispatch Controller ({selectedIssue?.id})
                          </h3>
                          <span
                            className={`text-xs font-extrabold ${theme.accentText}`}
                          >
                            {editProgress}%
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className={`block text-xs mb-1 ${metaCopy}`}>
                              Status
                            </label>
                            <select
                              value={editStatus}
                              onChange={(e) =>
                                setEditStatus(e.target.value as IssueStatus)
                              }
                              className={`w-full rounded-xl px-3 py-2 text-xs border ${subCls}`}
                            >
                              <option value="Reported">Reported</option>
                              <option value="Crew Dispatched">
                                Crew Dispatched
                              </option>
                              <option value="In Progress">In Progress</option>
                              <option value="Resolved">Resolved</option>
                            </select>
                          </div>
                          <div>
                            <label className={`block text-xs mb-1 ${metaCopy}`}>
                              ETA
                            </label>
                            <input
                              type="text"
                              value={editEta}
                              onChange={(e) => setEditEta(e.target.value)}
                              className={`w-full rounded-xl px-3 py-2 text-xs border ${subCls}`}
                            />
                          </div>
                        </div>

                        <div>
                          <label className={`block text-xs mb-1 ${metaCopy}`}>
                            Field Associate
                          </label>
                          <input
                            type="text"
                            value={editAssociate}
                            onChange={(e) => setEditAssociate(e.target.value)}
                            className={`w-full rounded-xl px-3 py-2 text-xs border ${subCls}`}
                          />
                        </div>

                        <div>
                          <label className={`block text-xs mb-1 ${metaCopy}`}>
                            Completion: {editProgress}%
                          </label>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            step={5}
                            value={editProgress}
                            onChange={(e) =>
                              setEditProgress(Number(e.target.value))
                            }
                            className="w-full accent-sky-500"
                          />
                        </div>

                        <div>
                          <label className={`block text-xs mb-1 ${metaCopy}`}>
                            Field Update Note
                          </label>
                          <textarea
                            rows={2}
                            value={editNote}
                            onChange={(e) => setEditNote(e.target.value)}
                            className={`w-full rounded-xl px-3 py-2 text-xs border ${subCls}`}
                          />
                        </div>

                        <button
                          type="submit"
                          className={`w-full py-3 rounded-2xl bg-gradient-to-r ${theme.gradientBtn} font-extrabold text-xs sm:text-sm`}
                        >
                          Push Live Update to Citizens
                        </button>
                      </form>
                    </HoloCard>
                  </div>
                </div>

                <HoloCard className={`rounded-3xl p-5 border space-y-3 ${cardCls}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-sm font-bold mr-1">Recent reports</h2>
                      {(
                        [
                          ["all", `All ${issues.length}`],
                          ["open", `Open ${unassignedCount}`],
                          ["progress", `In progress ${inProgressCount}`],
                          ["resolved", `Resolved ${solvedCount}`],
                        ] as const
                      ).map(([k, lbl]) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => setGovFilterPill(k)}
                          className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                            govFilterPill === k
                              ? `bg-gradient-to-r ${theme.gradientBtn} border-transparent`
                              : subCls
                          }`}
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr
                          className={`border-b text-[11px] uppercase ${metaCopy} ${
                            isDark ? "border-white/10" : "border-slate-200"
                          }`}
                        >
                          <th className="py-2 pr-3">Issue</th>
                          <th className="py-2 pr-3">Ward</th>
                          <th className="py-2 pr-3">Category</th>
                          <th className="py-2 pr-3">Status</th>
                          <th className="py-2 pr-3">Updated</th>
                        </tr>
                      </thead>
                      <tbody>
                        {govRows.map((row) => (
                          <tr
                            key={row.id}
                            onClick={() => setSelectedId(row.id)}
                            className={`cursor-pointer border-b last:border-b-0 ${
                              isDark
                                ? "border-white/5 hover:bg-white/5"
                                : "border-slate-100 hover:bg-slate-50"
                            }`}
                          >
                            <td className="py-2.5 pr-3 font-bold">
                              <span className="inline-flex items-center gap-2">
                                {getIssueCategoryIcon(row.category)}
                                <span>{row.title}</span>
                              </span>
                            </td>
                            <td className={`py-2.5 pr-3 ${bodyCopy}`}>
                              {row.ward}
                            </td>
                            <td className={`py-2.5 pr-3 ${bodyCopy}`}>
                              <span className="inline-flex items-center gap-1.5">
                                {getIssueCategoryIcon(row.category)}
                                <span>{row.category}</span>
                              </span>
                            </td>
                            <td className="py-2.5 pr-3 font-semibold">
                              {row.status} ({row.progress}%)
                            </td>
                            <td className={`py-2.5 ${metaCopy}`}>
                              {row.lastUpdated}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </HoloCard>
              </motion.div>
            )}

            {/* 5. FEED */}
            {activeTab === "feed" && (
              <motion.div
                key="feed"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                <HoloCard className={`rounded-3xl p-4 border space-y-3 ${cardCls}`}>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 opacity-50 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search Bengaluru wards, issues, or field crew..."
                        className={`w-full pl-10 pr-4 py-2 rounded-xl text-xs sm:text-sm border outline-none ${subCls}`}
                      />
                    </div>
                    <div className="flex items-center gap-1.5">
                      {(
                        [
                          ["hot", "Red-Zone Hot"],
                          ["progress", "Most Fixed"],
                          ["recent", "Latest"],
                        ] as const
                      ).map(([k, lbl]) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => setSortMode(k)}
                          className={`px-3 py-2 rounded-xl text-xs font-bold border ${
                            sortMode === k
                              ? `bg-gradient-to-r ${theme.gradientBtn} border-transparent`
                              : subCls
                          }`}
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                    {["All", ...CATEGORIES].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`shrink-0 px-3 py-1 rounded-full text-xs font-semibold border ${
                          selectedCategory === cat
                            ? `bg-gradient-to-r ${theme.gradientBtn} border-transparent`
                            : subCls
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </HoloCard>

                <div className="grid md:grid-cols-2 gap-4">
                  {filteredIssues.map((issue) => {
                    const isRed =
                      issue.status !== "Resolved" && issue.reportCount >= 5;
                    return (
                      <HoloCard
                        key={issue.id}
                        className={`rounded-3xl p-5 border flex flex-col justify-between gap-4 ${cardCls}`}
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className={`text-xs font-mono ${metaCopy}`}>
                                {issue.id}
                              </span>
                              <span
                                className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border inline-flex items-center gap-1 ${subCls}`}
                              >
                                {getIssueCategoryIcon(issue.category)}
                                <span>{issue.category}</span>
                              </span>
                              {isRed && (
                                <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/35">
                                  RED ZONE
                                </span>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => handleUpvote(issue.id)}
                              className={`shrink-0 inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold border ${subCls}`}
                            >
                              <ThumbsUp className="w-3.5 h-3.5 text-rose-500" />
                              +1 ({issue.reportCount})
                            </button>
                          </div>

                          <div>
                            <h3 className="font-extrabold text-base">
                              {issue.title}
                            </h3>
                            <p className={`text-xs mt-0.5 ${metaCopy}`}>
                              {issue.ward} • {issue.reportedBy}
                            </p>
                          </div>

                          <p className={`text-xs sm:text-sm ${bodyCopy}`}>
                            {issue.description}
                          </p>
                        </div>

                        <div className="space-y-2.5">
                          <div className="flex justify-between text-xs font-semibold">
                            <span>
                              {issue.status} • {issue.progress}% Done
                            </span>
                            <span className="inline-flex items-center gap-1 font-bold">
                              <Clock className="w-3.5 h-3.5 text-amber-500" />
                              ETA: {issue.eta}
                            </span>
                          </div>

                          <ThresholdProgressBar
                            progress={issue.progress}
                            isDark={isDark}
                          />

                          <div
                            className={`rounded-2xl p-3 text-xs border ${subCls}`}
                          >
                            <div className="font-bold flex items-center gap-1.5">
                              <HardHat className="w-3.5 h-3.5 text-amber-500" />
                              {issue.fieldAssociate} —{" "}
                              <span className={`font-normal ${metaCopy}`}>
                                {issue.fieldRole}
                              </span>
                            </div>
                            <p className={`mt-1 ${bodyCopy}`}>
                              {issue.citizenUpdate}
                            </p>
                          </div>
                        </div>
                      </HoloCard>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* 6. RED-ZONE MAP */}
            {activeTab === "nearby" && (
              <motion.div
                key="nearby"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid lg:grid-cols-12 gap-5"
              >
                <div className="lg:col-span-8 isolate z-0">
                  <BengaluruMap
                    issues={issues}
                    selectedId={selectedIssue?.id || null}
                    onSelectIssue={(id) => setSelectedId(id)}
                    onPickLocation={(lat, lng) => setCoords({ lat, lng })}
                    userCoords={coords}
                    isDark={isDark}
                    heightClass="h-[460px]"
                  />
                </div>
                <HoloCard
                  className={`lg:col-span-4 rounded-3xl p-5 border space-y-3 h-fit ${cardCls}`}
                >
                  <h2 className="font-bold text-base flex items-center gap-1.5 text-rose-600 dark:text-rose-400">
                    <ShieldAlert className="w-4 h-4" />
                    Red-Zone Inspector
                  </h2>
                  {selectedIssue && (
                    <div className="space-y-3 text-xs sm:text-sm">
                      <div className="font-bold flex items-center gap-2">
                        {getIssueCategoryIcon(selectedIssue.category)}
                        <span>{selectedIssue.title}</span>
                      </div>
                      <div className={`text-xs ${metaCopy}`}>
                        {selectedIssue.ward} • {selectedIssue.category}
                      </div>
                      <div
                        className={`p-3 rounded-2xl border text-xs space-y-1 ${subCls}`}
                      >
                        <div>
                          Signals: <strong>{selectedIssue.reportCount}</strong>
                        </div>
                        <div>
                          Progress: <strong>{selectedIssue.progress}%</strong> •
                          ETA: <strong>{selectedIssue.eta}</strong>
                        </div>
                        <div>
                          Field crew:{" "}
                          <strong>{selectedIssue.fieldAssociate}</strong>
                        </div>
                      </div>
                      <ThresholdProgressBar
                        progress={selectedIssue.progress}
                        isDark={isDark}
                      />
                      <button
                        type="button"
                        onClick={() => handleUpvote(selectedIssue.id)}
                        className="w-full py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold"
                      >
                        +1 Confirm Hotspot
                      </button>
                    </div>
                  )}
                </HoloCard>
              </motion.div>
            )}

            {/* 7. ANALYTICS (EXPANDABLE CARDS WITH PROGRESS, CREW, FIRST REPORTED, PING COUNT, ETA & HELPLINE) */}
            {activeTab === "analytics" && (
              <motion.div
                key="analytics"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <HoloCard className={`rounded-3xl p-6 border ${cardCls}`}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-black">
                        Ward Signal Density &amp; Deduplication Breakdown
                      </h2>
                      <p className={`text-xs sm:text-sm mt-1 ${bodyCopy}`}>
                        {totalSignals} citizen reports consolidated into{" "}
                        {issues.length} active ward records •{" "}
                        <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                          ↘ 12% faster triage than last week
                        </span>
                      </p>
                    </div>
                    <span className={`text-xs font-semibold ${metaCopy}`}>
                      Click any card to inspect full details
                    </span>
                  </div>
                </HoloCard>

                <div className="space-y-4">
                  {issues.map((item) => {
                    const pct = Math.min(100, item.reportCount * 4);
                    const isRed =
                      item.status !== "Resolved" && item.reportCount >= 5;
                    const isExpanded = expandedAnalyticsId === item.id;
                    return (
                      <HoloCard
                        key={item.id}
                        onClick={() =>
                          setExpandedAnalyticsId(isExpanded ? null : item.id)
                        }
                        className={`cursor-pointer rounded-2xl p-5 border space-y-3 ${cardCls}`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <div className="space-y-0.5 min-w-0">
                            <div
                              className={`text-[11px] font-mono flex items-center gap-1.5 ${metaCopy}`}
                            >
                              {getIssueCategoryIcon(item.category)}
                              <span>
                                {item.id} • {item.category}
                              </span>
                            </div>
                            <div className="text-sm sm:text-base font-bold">
                              {item.ward} — {item.title}
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5 shrink-0">
                            <span
                              className={`px-3 py-1 rounded-lg border text-xs font-extrabold ${
                                isRed
                                  ? "bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400"
                                  : `${subCls} ${theme.accentText}`
                              }`}
                            >
                              {item.reportCount} signals ({pct}%)
                            </span>
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4 opacity-75" />
                            ) : (
                              <ChevronDown className="w-4 h-4 opacity-75" />
                            )}
                          </div>
                        </div>

                        <ThresholdProgressBar progress={pct} isDark={isDark} />

                        <AnimatePresence>
                          {isExpanded && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              className="overflow-hidden pt-2"
                            >
                              <div
                                className={`rounded-2xl p-4 border grid sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs ${subCls}`}
                              >
                                <div>
                                  <div className={metaCopy}>
                                    Current Progress
                                  </div>
                                  <div className="font-bold mt-0.5">
                                    {item.progress}% ({item.status})
                                  </div>
                                </div>

                                <div>
                                  <div className={metaCopy}>Working On It</div>
                                  <div className="font-bold mt-0.5">
                                    {item.fieldAssociate} ({item.fieldRole})
                                  </div>
                                </div>

                                <div>
                                  <div className={metaCopy}>First Reported</div>
                                  <div className="font-bold mt-0.5">
                                    {item.lastUpdated} • by {item.reportedBy}
                                  </div>
                                </div>

                                <div>
                                  <div className={metaCopy}>People Reported</div>
                                  <div className="font-bold mt-0.5">
                                    {item.reportCount} citizens
                                  </div>
                                </div>

                                <div>
                                  <div className={metaCopy}>
                                    Estimated Time to Finish
                                  </div>
                                  <div className="font-bold mt-0.5">
                                    {item.eta}
                                  </div>
                                </div>

                                <div>
                                  <div
                                    className={`inline-flex items-center gap-1 ${metaCopy}`}
                                  >
                                    <Phone className="w-3 h-3" />
                                    <span>Area Authority Helpline</span>
                                  </div>
                                  <div className="font-bold mt-0.5 text-amber-600 dark:text-amber-400">
                                    Not yet added
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </HoloCard>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* 8. REPORT ISSUE STUDIO */}
            {activeTab === "report" && (
              <motion.div
                key="report"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid lg:grid-cols-12 gap-6"
              >
                <HoloCard className={`lg:col-span-7 rounded-3xl p-6 border ${cardCls}`}>
                  <form onSubmit={handleCreateIssue} className="space-y-4">
                    <div>
                      <h2 className="text-xl font-black">
                        Spot It. Attach Proof. Fixed in a Jiffy!
                      </h2>
                      <p className={`text-xs sm:text-sm ${bodyCopy}`}>
                        Attach photo proof &amp; location — verified before
                        publishing as an official report.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <input
                        ref={cameraRef}
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={(e) => handlePhotoUpload(e, "Live Camera")}
                        className="hidden"
                      />
                      <input
                        ref={galleryRef}
                        type="file"
                        accept="image/*"
                        onChange={(e) => handlePhotoUpload(e, "Gallery")}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => cameraRef.current?.click()}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 ${subCls}`}
                      >
                        <Camera className={`w-4 h-4 ${theme.accentText}`} />
                        Take Live Photo
                      </button>
                      <button
                        type="button"
                        onClick={() => galleryRef.current?.click()}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 ${subCls}`}
                      >
                        <ImagePlus className={`w-4 h-4 ${theme.accentText}`} />
                        Upload From Gallery
                      </button>
                      <button
                        type="button"
                        onClick={handleUseMyLocation}
                        disabled={locating}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 ${subCls}`}
                      >
                        <LocateFixed className={`w-4 h-4 ${theme.accentText}`} />
                        {locating
                          ? "Locating..."
                          : `GPS (${coords.lat}, ${coords.lng})`}
                      </button>
                    </div>

                    {photoPreview && (
                      <div className="relative rounded-2xl overflow-hidden border max-h-44">
                        <img
                          src={photoPreview}
                          alt="Evidence preview"
                          className="w-full h-40 object-cover"
                        />
                        <span className="absolute bottom-2 left-2 px-2.5 py-1 rounded bg-black/75 text-white text-[11px]">
                          {photoSourceLabel}
                        </span>
                      </div>
                    )}

                    <div className="grid sm:grid-cols-2 gap-3">
                      <select
                        value={wardIdx}
                        onChange={(e) => {
                          const idx = Number(e.target.value);
                          setWardIdx(idx);
                          setCoords({
                            lat: BENGALURU_WARDS[idx].lat,
                            lng: BENGALURU_WARDS[idx].lng,
                          });
                        }}
                        className={`rounded-xl px-3.5 py-2.5 text-xs sm:text-sm border ${subCls}`}
                      >
                        {BENGALURU_WARDS.map((w, i) => (
                          <option key={w.name} value={i}>
                            {w.name}
                          </option>
                        ))}
                      </select>

                      <select
                        value={category}
                        onChange={(e) =>
                          setCategory(e.target.value as IssueCategory)
                        }
                        className={`rounded-xl px-3.5 py-2.5 text-xs sm:text-sm border ${subCls}`}
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Short issue headline (e.g., Waterlogged crater near Silk Board)"
                      className={`w-full rounded-xl px-3.5 py-2.5 text-xs sm:text-sm border ${subCls}`}
                    />

                    <textarea
                      rows={3}
                      required
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe ground situation for technical check..."
                      className={`w-full rounded-xl px-3.5 py-2.5 text-xs sm:text-sm border ${subCls}`}
                    />

                    {verifyNote && (
                      <div className={`text-xs font-semibold ${theme.accentText}`}>
                        {verifyNote}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className={`w-full py-3 rounded-2xl bg-gradient-to-r ${theme.gradientBtn} font-extrabold text-xs sm:text-sm`}
                    >
                      {submitting
                        ? "Verifying & Publishing..."
                        : "Verify & Push Official Report (+25 Karma)"}
                    </button>
                  </form>
                </HoloCard>

                <div className="lg:col-span-5 isolate z-0">
                  <BengaluruMap
                    issues={issues}
                    selectedId={selectedIssue?.id || null}
                    onSelectIssue={(id) => setSelectedId(id)}
                    onPickLocation={(lat, lng) => setCoords({ lat, lng })}
                    userCoords={coords}
                    isDark={isDark}
                    heightClass="h-[420px]"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* Fixed Screen-Bottom Footer: Powered by Agnes AI 1st, Namma BLR Grid 2nd on Left */}
      <footer
        style={{
          backgroundColor: isDark
            ? "rgba(7, 11, 22, 0.94)"
            : "rgba(255, 255, 255, 0.97)",
          color: isDark ? "#cbd5e1" : "#1e293b",
        }}
        className={`fixed bottom-0 inset-x-0 z-20 border-t px-4 py-2.5 pr-36 text-xs backdrop-blur-xl ${
          isDark ? "border-white/10" : "border-slate-300"
        }`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 font-bold">
            <Cpu className={`w-3.5 h-3.5 ${theme.accentText}`} />
            Powered by Agnes AI
          </span>
          <span>•</span>
          <span>Namma BLR Grid</span>
        </div>
      </footer>

      {/* Single Login / Account Card at Bottom-Left ONLY in Sidebar Mode */}
      {navStyle === "sidebar" && (
        <div
          className={`hidden lg:block fixed bottom-12 left-3 z-30 w-52 rounded-2xl p-2 border backdrop-blur-xl shadow-xl ${cardCls}`}
        >
          {renderAccountCard()}
        </div>
      )}

      {/* 5-Click Developer Mode Dim + Banner (Two Smooth Transitions < 1s) */}
      <AnimatePresence>
        {devBannerPhase !== "off" && (
          <motion.div
            key="dev-dim-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: devBannerPhase === "in" ? 0.78 : 0.12 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.42, ease: "easeInOut" }}
            className="fixed inset-0 z-[9996] bg-black backdrop-blur-xs flex items-center justify-center pointer-events-none"
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0 }}
              animate={{
                scale: devBannerPhase === "in" ? 1.04 : 0.96,
                opacity: devBannerPhase === "in" ? 1 : 0,
              }}
              transition={{ duration: 0.42, ease: "easeInOut" }}
              className="px-7 py-4 rounded-2xl bg-slate-950 border border-sky-400/60 text-sky-300 font-extrabold text-base sm:text-xl tracking-wide shadow-[0_0_45px_rgba(56,189,248,0.45)]"
            >
              DEVELOPER MODE ACTIVE
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Diagonal 60fps Glide from Center to Bottom-Left Dev Tools Drawer */}
      <AnimatePresence>
        {devToolsUnlocked && (
          <motion.div
            key="dev-tools-diagonal"
            initial={{
              position: "fixed",
              left: "50%",
              top: "50%",
              x: "-50%",
              y: "-50%",
              opacity: 0,
              scale: 0.9,
            }}
            animate={{
              position: "fixed",
              left: "16px",
              bottom: "52px",
              top: "auto",
              x: "0%",
              y: "0%",
              opacity: 1,
              scale: 1,
            }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{
              type: "spring",
              stiffness: 260,
              damping: 26,
              mass: 0.8,
            }}
            className="z-[9992] will-change-transform"
          >
            {devPanelOpen ? (
              <div className="w-72 rounded-2xl bg-[#090d16] border border-white/15 text-slate-100 shadow-2xl overflow-hidden text-xs">
                <div className="px-3.5 py-2.5 border-b border-white/10 flex items-center justify-between text-slate-300">
                  <span>Bundler</span>
                  <span className="font-semibold text-white">Turbopack</span>
                </div>
                <div className="px-3.5 py-2.5 border-b border-white/10 flex items-center justify-between text-slate-300">
                  <span>Cache Components</span>
                  <span className="font-semibold text-emerald-400">
                    Enabled
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("analytics")}
                  className="w-full px-3.5 py-2.5 border-b border-white/10 flex items-center justify-between hover:bg-white/5 text-left"
                >
                  <span className="font-semibold">Navigation Inspector</span>
                  <span>›</span>
                </button>
                <div className="px-3.5 py-2.5 border-b border-white/10 flex items-center justify-between text-slate-300">
                  <span>Active Route</span>
                  <span className="font-mono text-[11px] text-sky-400">
                    /{activeTab}
                  </span>
                </div>
                <div className="px-3 py-2 flex items-center justify-between bg-black/40">
                  <button
                    type="button"
                    onClick={() => setDevPanelOpen(false)}
                    className="h-8 w-8 rounded-full bg-white/10 hover:bg-white/15 flex items-center justify-center font-extrabold text-sm"
                    title="Minimize Dev Badge"
                  >
                    N
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDevPanelOpen(false);
                      setDevToolsUnlocked(false);
                    }}
                    className="text-[11px] text-slate-400 hover:text-white px-2 py-1"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setDevPanelOpen(true)}
                title="Open Turbopack Dev Tools"
                className="h-10 w-10 rounded-full bg-[#090d16] border border-white/20 text-white font-extrabold text-sm shadow-xl flex items-center justify-center hover:scale-105 transition"
              >
                N
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cute Little Bot Mascot + Agnes AI Chat Window */}
      <NammaMascot
        latestMessage={
          toast ||
          `Namaskara Bengaluru! ${redZones.length} Red Zones active across the city.`
        }
        isDark={isDark}
        userName={user?.name}
        redZoneCount={redZones.length}
        gridContext={gridSummary}
      />

      {/* Auth Modal */}
      <AnimatePresence>
        {authModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9990] bg-black/70 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className={`w-full max-w-md rounded-3xl p-6 border space-y-4 shadow-2xl ${cardCls}`}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold">
                  {authMode === "login"
                    ? "Sign In to TRACEBACK AI 2.0"
                    : "Create Citizen Account"}
                </h2>
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(false)}
                  className="opacity-70 hover:opacity-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => quickDemoLogin("citizen")}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border ${theme.accentBg} ${theme.accentBorder} ${theme.accentText}`}
                >
                  Demo Citizen Login
                </button>
                <button
                  type="button"
                  onClick={() => quickDemoLogin("gov_marshal")}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border ${subCls}`}
                >
                  Demo Gov Marshal
                </button>
              </div>

              {authError && (
                <div className="text-xs text-rose-500 bg-rose-500/10 border border-rose-500/30 rounded-xl p-2.5">
                  {authError}
                </div>
              )}

              <form onSubmit={handleAuthSubmit} className="space-y-3">
                {authMode === "register" && (
                  <>
                    <input
                      type="text"
                      required
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      placeholder="Full name"
                      className={`w-full rounded-xl px-3.5 py-2.5 text-xs sm:text-sm border ${subCls}`}
                    />
                    <select
                      value={authWard}
                      onChange={(e) => setAuthWard(e.target.value)}
                      className={`w-full rounded-xl px-3.5 py-2.5 text-xs sm:text-sm border ${subCls}`}
                    >
                      {BENGALURU_WARDS.map((w) => (
                        <option key={w.name} value={w.name}>
                          {w.name}
                        </option>
                      ))}
                    </select>
                  </>
                )}

                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="Email"
                  className={`w-full rounded-xl px-3.5 py-2.5 text-xs sm:text-sm border ${subCls}`}
                />
                <input
                  type="password"
                  required
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="Password"
                  className={`w-full rounded-xl px-3.5 py-2.5 text-xs sm:text-sm border ${subCls}`}
                />

                <button
                  type="submit"
                  disabled={authLoading}
                  className={`w-full py-3 rounded-xl bg-gradient-to-r ${theme.gradientBtn} font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5`}
                >
                  {authMode === "login" ? (
                    <>
                      <LogIn className="w-4 h-4" />
                      {authLoading ? "Signing In..." : "Sign In"}
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" />
                      {authLoading ? "Creating..." : "Create Account"}
                    </>
                  )}
                </button>
              </form>

              <div className={`text-center text-xs ${metaCopy}`}>
                <button
                  type="button"
                  onClick={() =>
                    setAuthMode(authMode === "login" ? "register" : "login")
                  }
                  className="underline font-semibold"
                >
                  {authMode === "login"
                    ? "New citizen? Create an account"
                    : "Already registered? Sign in"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
