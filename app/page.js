"use client";

import { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "messKhujiStateV1";

const ROLES = [
  { id: "owner", label: "মেস মালিক/দায়িত্বপ্রাপ্ত", desc: "বর্ডার পোস্ট ও যোগ, সিট এবং মাসিক ভাড়া/টাকার হিসাব সামলানো" },
  { id: "manager", label: "মেস ম্যানেজার", desc: "মিল, বাজার, খরচ ও মেসের অভ্যন্তরীণ যাবতীয় হিসাব সামলানো" },
  { id: "member", label: "মেসের সদস্য/বর্ডার", desc: "নিজের হিসাব ও মেসের তথ্য দেখা" },
  { id: "seeker", label: "মেস খোঁজা সদস্য", desc: "মেস না পাওয়া পর্যন্ত সিট খোঁজা; মেস পেলে অটো বর্ডার হওয়া" },
  { id: "admin", label: "সুপার অ্যাডমিন", desc: "সবকিছু ম্যানেজ করা" }
];

const USERS_KEY = "messKhujiUsersV1";
const SESSION_KEY = "messKhujiSessionV1";
const SAVED_KEY = "messKhujiSavedV1";

const WA_TEMPLATES = {
  memberJoin: (name, link) => `মেস খুঁজি: ${name} মেসে যোগ দিয়েছেন। WhatsApp গ্রুপে যোগ দিন: ${link || "(গ্রুপ লিংক সেটিংসে দিন)"}`,
  memberLeave: (name) => `মেস খুঁজি: ${name} মেস ছেড়েছেন।`,
  mealOn: (name, count, date) => `মেস খুঁজি: ${name} ${date} তারিখে ${count} মিল যোগ করেছেন।`,
  mealOff: (name, date, meal) => `মেস খুঁজি: ${name} ${date} তারিখে ${meal} মিল অফ করেছেন।`,
  bazaar: (item, price, by) => `মেস খুঁজি বাজার: ${item} — ৳${price} (${by})।`,
  bill: (name, amount) => `মেস খুঁজি বিল: ${name} ৳${amount} যোগ হয়েছে।`,
  duty: (task, person, day) => `মেস খুঁজি ডিউটি: ${day} ${task} — ${person}।`,
  deposit: (name, amount, note) => `মেস খুঁজি: ${name} ৳${amount} জমা দিয়েছেন (${note})।`,
  payment: (title, amount) => `মেস খুঁজি পেমেন্ট: ${title}${amount ? ` — ৳${amount}` : ""}।`,
  paymentRequest: (name, amount) => `মেস খুঁজি: ${name} ৳${amount} পেমেন্ট করেছেন বলে জানিয়েছেন। ম্যানেজার নিশ্চিত করুন।`,
  paymentConfirmed: (name, amount) => `মেস খুঁজি: ${name}-এর ৳${amount} পেমেন্ট নিশ্চিত হয়েছে। রসিদ তৈরি হয়েছে।`,
  notice: (title) => `মেস খুঁজি নোটিস: ${title}`,
  complaint: (title) => `মেস খুঁজি অভিযোগ: ${title}`,
  reportReady: () => "মেস খুঁজি: মাস শেষের রিপোর্ট প্রস্তুত হয়েছে। হিসাব দেখে নিন।"
};

const WA_EVENT_LABELS = {
  member_join: "সদস্য যোগ",
  member_leave: "সদস্য ছাড়া",
  meal_on: "মিল যোগ",
  meal_off: "মিল অফ",
  bazaar: "বাজার",
  bill: "বিল",
  duty: "ডিউটি",
  deposit: "জামানত/অগ্রিম",
  payment: "পেমেন্ট নিশ্চিত",
  payment_request: "পেমেন্ট অনুরোধ",
  notice: "নোটিস",
  complaint: "অভিযোগ",
  report_ready: "রিপোর্ট প্রস্তুত"
};

const SEO_LINKS = [
  { href: "/rangpur-mess", label: "রংপুরে মেস" },
  { href: "/rangpur-mess-seat", label: "রংপুরে মেস সিট খালি" },
  { href: "/student-mess-rangpur", label: "রংপুরে ছাত্র মেস" },
  { href: "/girls-mess-rangpur", label: "রংপুরে ছাত্রীনিবাস" },
  { href: "/mess-near-begum-rokeya-university", label: "বেগম রোকেয়া বিশ্ববিদ্যালয়ের কাছে মেস" },
  { href: "/mess-near-carmichael-college", label: "কারমাইকেল কলেজের কাছে মেস" },
  { href: "/mess-near-rangpur-medical-college", label: "রংপুর মেডিকেল কলেজের কাছে মেস" },
  { href: "/rangpur-hostel", label: "রংপুরে ছাত্র হোস্টেল" }
];

const seedListings = [
  {
    id: "l1",
    title: "লালবাগ ছাত্র মেস",
    area: "লালবাগ, রংপুর",
    rent: 3200,
    meal: 3600,
    bills: 650,
    vacant: 2,
    totalSeats: 8,
    distance: "বেগম রোকেয়া বিশ্ববিদ্যালয় থেকে ১.২ কিমি",
    verified: true,
    owner: "মো. রফিকুল ইসলাম",
    phone: "01700000001",
    prefs: "ধূমপানমুক্ত, রাত ১১টার পর শান্ত, পড়াশোনার পরিবেশ",
    facilities: "WiFi, ফিল্টার পানি, পড়ার টেবিল, খালা",
    whatsappGroup: "",
    reviews: [{ name: "আরিফ", text: "খাবার ও হিসাব পরিষ্কার।", rating: 5 }]
  },
  {
    id: "l2",
    title: "ধাপ ব্যাচেলর মেস",
    area: "ধাপ, রংপুর",
    rent: 2800,
    meal: 3300,
    bills: 550,
    vacant: 1,
    totalSeats: 6,
    distance: "রংপুর মেডিকেল কলেজ থেকে ৮০০ মিটার",
    verified: true,
    owner: "সুমন চন্দ্র",
    phone: "01700000002",
    prefs: "চাকরিজীবী ও ছাত্র, অতিথি নিয়ম মেনে",
    facilities: "গ্যাস, WiFi, সিসি ক্যামেরা, বারান্দা",
    whatsappGroup: "",
    reviews: [{ name: "নাঈম", text: "মালিক দ্রুত সাড়া দেন।", rating: 4 }]
  },
  {
    id: "l3",
    title: "শাপলা চত্বর ছাত্র মেস",
    area: "শাপলা চত্বর, রংপুর",
    rent: 4200,
    meal: 4200,
    bills: 900,
    vacant: 3,
    totalSeats: 10,
    distance: "কারমাইকেল কলেজ থেকে ১ কিমি",
    verified: false,
    owner: "হাসান মাহমুদ",
    phone: "01700000003",
    prefs: "শান্ত পরিবেশ, রান্নাঘর ভাগাভাগি",
    facilities: "লিফট, জেনারেটর, WiFi, খাবার ব্যবস্থা",
    whatsappGroup: "",
    reviews: []
  }
];

const seedState = {
  listings: seedListings,
  members: ["জুবায়ার", "আরিফ", "নাঈম", "সাকিব"],
  meals: [
    { id: "m1", member: "জুবায়ার", date: "2026-11-29", count: 3 },
    { id: "m2", member: "আরিফ", date: "2026-11-29", count: 2 },
    { id: "m3", member: "নাঈম", date: "2026-11-29", count: 3 }
  ],
  bazaar: [
    { id: "b1", item: "চাল ২৫ কেজি", price: 1650, by: "আরিফ", date: "2026-11-28" },
    { id: "b2", item: "ডাল, তেল ও মসলা", price: 940, by: "জুবায়ার", date: "2026-11-29" }
  ],
  bills: [
    { id: "bill1", name: "বিদ্যুৎ", amount: 1200 },
    { id: "bill2", name: "WiFi", amount: 800 },
    { id: "bill3", name: "খালা", amount: 2000 }
  ],
  duties: [
    { id: "d1", task: "বাজার", person: "আরিফ", day: "সোমবার" },
    { id: "d2", task: "রান্নাঘর পরিষ্কার", person: "নাঈম", day: "মঙ্গলবার" },
    { id: "d3", task: "বাথরুম পরিষ্কার", person: "সাকিব", day: "বুধবার" }
  ],
  deposits: [
    { id: "dep1", member: "জুবায়ার", amount: 5000, note: "জামানত" },
    { id: "dep2", member: "আরিফ", amount: 3000, note: "অগ্রিম" }
  ],
  records: [
    { id: "r1", title: "ভাড়া রসিদ", detail: "নভেম্বর মাসের সিট ভাড়া পরিশোধ", amount: 3200 },
    { id: "r2", title: "চুক্তির রেকর্ড", detail: "সিট ছাড়ার আগে ১৫ দিনের নোটিস", amount: 0 }
  ],
  notices: [{ id: "n1", title: "পানি বন্ধ থাকবে", detail: "আগামীকাল সকাল ৯টা থেকে ১১টা পানি বন্ধ থাকবে।" }],
  complaints: [{ id: "c1", title: "WiFi ধীর", detail: "রাতে WiFi ধীর হয়ে যাচ্ছে।", status: "খোলা" }],
  contacts: [
    { id: "e1", name: "মেস মালিক", phone: "01700000001" },
    { id: "e2", name: "নিকটস্থ হাসপাতাল", phone: "16247" },
    { id: "e3", name: "জরুরি সেবা", phone: "999" }
  ],
  messages: [],
  invites: [],
  whatsapp: { groupLink: "", managerPhone: "", notifyAll: true },
  notifications: [],
  waQueue: [],
  mealOffs: [],
  payments: [{ id: "pay1", member: "আরিফ", amount: 1500, method: "ক্যাশ", note: "মাসের খরচ", status: "নিশ্চিত", by: "manager" }]
};

const money = (value) => `৳${Number(value || 0).toLocaleString("bn-BD")}`;
const uid = () => Math.random().toString(36).slice(2, 10);
const sha256 = async (text) => {
  const buffer = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, "0")).join("");
};

export default function Home() {
  const [tab, setTab] = useState("find");
  const [lang, setLang] = useState("bn");
  const [session, setSession] = useState(null);
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({ name: "", phone: "", password: "", role: "seeker", invite: "" });
  const [adminForm, setAdminForm] = useState({ username: "", password: "" });
  const [authMsg, setAuthMsg] = useState("");
  const [savedIds, setSavedIds] = useState([]);
  const [memberForm, setMemberForm] = useState("");
  const [mealOffForm, setMealOffForm] = useState({ member: "জুবায়ার", date: "2026-11-29", meal: "দুপুর" });
  const [mealOffMsg, setMealOffMsg] = useState("");
  const [cashForm, setCashForm] = useState({ member: "জুবায়ার", amount: "", note: "" });
  const [payReqForm, setPayReqForm] = useState({ amount: "", note: "" });
  const [payMsg, setPayMsg] = useState("");
  const [state, setState] = useState(seedState);
  const [loaded, setLoaded] = useState(false);
  const [query, setQuery] = useState("");
  const [maxCost, setMaxCost] = useState(10000);
  const [onlyVacant, setOnlyVacant] = useState(true);
  const [onlyVerified, setOnlyVerified] = useState(false);
  const [selected, setSelected] = useState(seedListings[0]);
  const [contactText, setContactText] = useState("");
  const [listingForm, setListingForm] = useState({ title: "", area: "", rent: "", meal: "", bills: "", vacant: "", totalSeats: "", distance: "", owner: "", phone: "", prefs: "", facilities: "", whatsappGroup: "" });
  const [mealForm, setMealForm] = useState({ member: "জুবায়ার", date: "2026-11-29", count: 3 });
  const [bazaarForm, setBazaarForm] = useState({ item: "", price: "", by: "জুবায়ার", date: "2026-11-29" });
  const [billForm, setBillForm] = useState({ name: "", amount: "" });
  const [dutyForm, setDutyForm] = useState({ task: "", person: "জুবায়ার", day: "সোমবার" });
  const [depositForm, setDepositForm] = useState({ member: "জুবায়ার", amount: "", note: "জামানত" });
  const [recordForm, setRecordForm] = useState({ title: "", detail: "", amount: "" });
  const [noticeForm, setNoticeForm] = useState({ title: "", detail: "" });
  const [complaintForm, setComplaintForm] = useState({ title: "", detail: "" });
  const [reviewForm, setReviewForm] = useState({ name: "", text: "", rating: 5 });

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try { const parsed = JSON.parse(saved); setState({ ...seedState, ...(parsed && typeof parsed === "object" ? parsed : {}) }); } catch { setState(seedState); }
    }
    const savedSession = window.localStorage.getItem(SESSION_KEY);
    if (savedSession) { try { setSession(JSON.parse(savedSession)); } catch { setSession(null); } }
    fetch("/api/admin/session").then((r) => (r.ok ? r.json() : null)).then((d) => { if (d && d.ok) setSession({ userId: "admin", name: "সুপার অ্যাডমিন", role: "admin" }); }).catch(() => {});
    setLoaded(true);
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);

  useEffect(() => {
    if (loaded) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, loaded]);

  useEffect(() => {
    if (session && session.userId) {
      try { const map = JSON.parse(window.localStorage.getItem(SAVED_KEY) || "{}"); setSavedIds(map[session.userId] || []); } catch { setSavedIds([]); }
    } else setSavedIds([]);
  }, [session]);

  const role = session ? session.role : "visitor";
  const isAdmin = role === "admin";
  const isSuperAdmin = isAdmin;
  const isOwner = role === "owner";
  const isManager = role === "manager";
  const isMember = role === "member";
  const isSeeker = role === "seeker";
  const canUseAccounts = isOwner || isManager || isMember || isSuperAdmin;
  const canManageListings = isOwner || isSuperAdmin;
  const canManageInternal = isManager || isSuperAdmin;
  const canManageMembers = isOwner || isSuperAdmin;
  const canManageOwnerMoney = isOwner || isSuperAdmin;
  const activeRole = ROLES.find((r) => r.id === role) || { label: "ভিজিটর", desc: "লগইন ছাড়াই সিট দেখা যাবে; সেভ ও বার্তার জন্য অ্যাকাউন্ট লাগবে" };

  useEffect(() => {
    if ((tab === "list" && role !== "owner" && role !== "admin") || (tab === "accounts" && role !== "owner" && role !== "manager" && role !== "member" && role !== "admin") || (tab === "admin" && role !== "admin")) setTab("find");
  }, [role, tab]);

  const listings = useMemo(() => state.listings.map((item) => ({ ...item, total: Number(item.rent) + Number(item.meal) + Number(item.bills) })), [state.listings]);
  const filtered = listings.filter((item) => {
    const haystack = `${item.title} ${item.area} ${item.distance} ${item.prefs} ${item.facilities}`.toLowerCase();
    return haystack.includes(query.toLowerCase()) && item.total <= maxCost && (!onlyVacant || item.vacant > 0) && (!onlyVerified || item.verified);
  });

  const totalMeals = state.meals.reduce((sum, item) => sum + Number(item.count), 0);
  const bazaarTotal = state.bazaar.reduce((sum, item) => sum + Number(item.price), 0);
  const billTotal = state.bills.reduce((sum, item) => sum + Number(item.amount), 0);
  const mealRate = totalMeals ? bazaarTotal / totalMeals : 0;
  const billShare = state.members.length ? billTotal / state.members.length : 0;
  const memberRows = state.members.map((member) => {
    const meals = state.meals.filter((item) => item.member === member).reduce((sum, item) => sum + Number(item.count), 0);
    const deposit = state.deposits.filter((item) => item.member === member).reduce((sum, item) => sum + Number(item.amount), 0) + (state.payments || []).filter((item) => item.member === member && item.status === "নিশ্চিত").reduce((sum, item) => sum + Number(item.amount), 0);
    const due = meals * mealRate + billShare;
    return { member, meals, deposit, due, balance: deposit - due };
  });

  const addManagerNotification = (title, body) => {
    setState((prev) => ({ ...prev, notifications: [{ id: uid(), title, body, read: false, at: new Date().toISOString() }, ...(prev.notifications || [])] }));
  };

  const queueWhatsApp = (type, message) => {
    setState((prev) => {
      const raw = ((prev.whatsapp && prev.whatsapp.managerPhone) || "").replace(/\D/g, "");
      const intl = raw ? (raw.startsWith("88") ? raw : `88${raw}`) : "";
      const waOn = !prev.whatsapp || prev.whatsapp.notifyAll !== false;
      const link = waOn && intl ? `https://wa.me/${intl}?text=${encodeURIComponent(message)}` : "";
      const status = !waOn ? "WhatsApp বার্তা বন্ধ আছে" : link ? "পাঠানোর জন্য প্রস্তুত" : "ম্যানেজারের WhatsApp নম্বর নেই";
      return { ...prev, waQueue: [{ id: uid(), type, message, link, status, at: new Date().toISOString() }, ...(prev.waQueue || [])] };
    });
  };

  const emitMessEvent = (type, title, body) => {
    addManagerNotification(title, body);
    queueWhatsApp(type, body);
  };

  const markWaSent = (id) => {
    if (!canManageInternal) return;
    setState((prev) => ({ ...prev, waQueue: (prev.waQueue || []).map((item) => item.id === id ? { ...item, status: "পাঠানো হয়েছে" } : item) }));
  };

  const markNotificationRead = (id) => {
    if (!canManageInternal) return;
    setState((prev) => ({ ...prev, notifications: (prev.notifications || []).map((item) => item.id === id ? { ...item, read: true } : item) }));
  };

  const submitMealOff = (event) => {
    event.preventDefault();
    if (!isMember && !canManageInternal) return;
    const name = isMember && session ? session.name : mealOffForm.member;
    setState((prev) => ({ ...prev, mealOffs: [{ id: uid(), member: name, date: mealOffForm.date, meal: mealOffForm.meal }, ...(prev.mealOffs || [])] }));
    emitMessEvent("meal_off", "মিল অফ", WA_TEMPLATES.mealOff(name, mealOffForm.date, mealOffForm.meal));
    setMealOffMsg("মিল অফ রাখা হয়েছে। ম্যানেজারকে নোটিফিকেশন ও WhatsApp বার্তা তৈরি হয়েছে।");
  };

  const updateListingWhatsApp = (id, value) => {
    if (!canManageListings) return;
    setState((prev) => ({ ...prev, listings: prev.listings.map((item) => item.id === id ? { ...item, whatsappGroup: value } : item) }));
  };

  const saveSession = (next) => {
    setSession(next);
    if (next) window.localStorage.setItem(SESSION_KEY, JSON.stringify(next));
    else window.localStorage.removeItem(SESSION_KEY);
  };

  const signup = async (event) => {
    event.preventDefault();
    const users = JSON.parse(window.localStorage.getItem(USERS_KEY) || "[]");
    if (users.some((u) => u.phone === authForm.phone)) { setAuthMsg("এই মোবাইল নম্বরে আগেই অ্যাকাউন্ট আছে। লগইন করুন।"); return; }
    const salt = uid();
    const hash = await sha256(salt + authForm.password);
    const user = { id: uid(), name: authForm.name.trim(), phone: authForm.phone.trim(), role: authForm.role, salt, hash };
    if ((user.role === "seeker" || user.role === "member") && authForm.invite.trim()) {
      const code = authForm.invite.trim().toUpperCase();
      const inviteValid = (state.invites || []).some((i) => i.code === code && !i.usedBy);
      if (inviteValid) {
        user.role = "member";
        setState((prev) => ({ ...prev, invites: prev.invites.map((i) => i.code === code ? { ...i, usedBy: user.name } : i), members: prev.members.includes(user.name) ? prev.members : [...prev.members, user.name] }));
        emitMessEvent("member_join", "নতুন বর্ডার যোগ দিয়েছেন", WA_TEMPLATES.memberJoin(user.name, state.whatsapp && state.whatsapp.groupLink));
      }
    }
    users.push(user);
    window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
    saveSession({ userId: user.id, name: user.name, phone: user.phone, role: user.role });
    setAuthMsg("");
    setAuthForm({ name: "", phone: "", password: "", role: "seeker", invite: "" });
  };

  const login = async (event) => {
    event.preventDefault();
    const users = JSON.parse(window.localStorage.getItem(USERS_KEY) || "[]");
    const user = users.find((u) => u.phone === authForm.phone.trim());
    if (!user) { setAuthMsg("এই নম্বরে অ্যাকাউন্ট নেই। আগে সাইন আপ করুন।"); return; }
    const hash = await sha256(user.salt + authForm.password);
    if (hash !== user.hash) { setAuthMsg("পাসওয়ার্ড মিলছে না। আবার চেষ্টা করুন।"); return; }
    saveSession({ userId: user.id, name: user.name, phone: user.phone, role: user.role });
    setAuthMsg("");
  };

  const adminLogin = async (event) => {
    event.preventDefault();
    try {
      const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(adminForm) });
      if (res.ok) { saveSession({ userId: "admin", name: "সুপার অ্যাডমিন", role: "admin" }); setAuthMsg(""); setAdminForm({ username: "", password: "" }); return; }
      if (res.status === 503) { setAuthMsg("সুপার অ্যাডমিন লগইন এখনো সক্রিয় হয়নি — সিকিউর সেটিং বাকি আছে।"); return; }
      setAuthMsg("সুপার অ্যাডমিন তথ্য মিলছে না।");
    } catch { setAuthMsg("সুপার অ্যাডমিন লগইনে সমস্যা হয়েছে। আবার চেষ্টা করুন।"); }
  };

  const logout = async () => {
    if (isAdmin) { try { await fetch("/api/admin/logout", { method: "POST" }); } catch {} }
    saveSession(null);
    setTab("find");
  };

  const toggleSave = (id) => {
    if (!session) { setAuthMsg("সেভ করতে আগে লগইন করুন।"); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    const next = savedIds.includes(id) ? savedIds.filter((x) => x !== id) : [...savedIds, id];
    setSavedIds(next);
    try { const map = JSON.parse(window.localStorage.getItem(SAVED_KEY) || "{}"); map[session.userId] = next; window.localStorage.setItem(SAVED_KEY, JSON.stringify(map)); } catch {}
  };

  const generateInvite = () => {
    if (!canManageMembers) return;
    const code = Math.random().toString(36).slice(2, 8).toUpperCase();
    setState((prev) => ({ ...prev, invites: [{ code, usedBy: "" }, ...(prev.invites || [])] }));
  };

  const addListing = (event) => {
    event.preventDefault();
    if (!canManageListings) return;
    const item = { ...listingForm, id: uid(), rent: Number(listingForm.rent), meal: Number(listingForm.meal), bills: Number(listingForm.bills), vacant: Number(listingForm.vacant), totalSeats: Number(listingForm.totalSeats), verified: false, reviews: [] };
    setState((prev) => ({ ...prev, listings: [item, ...prev.listings] }));
    setListingForm({ title: "", area: "", rent: "", meal: "", bills: "", vacant: "", totalSeats: "", distance: "", owner: "", phone: "", prefs: "", facilities: "", whatsappGroup: "" });
    setTab("list");
  };

  const sendContact = (event) => {
    event.preventDefault();
    if (!session) { setAuthMsg("যোগাযোগের বার্তা পাঠাতে আগে লগইন করুন।"); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    if (!selected || !contactText.trim()) return;
    setState((prev) => ({ ...prev, messages: [{ id: uid(), listing: selected.title, text: contactText, phone: selected.phone, from: session.name, fromPhone: session.phone || "" }, ...prev.messages] }));
    setContactText("");
  };

  const addReview = (event) => {
    event.preventDefault();
    if (!session) { setAuthMsg("রিভিউ দিতে আগে লগইন করুন।"); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    if (!selected) return;
    setState((prev) => ({ ...prev, listings: prev.listings.map((item) => item.id === selected.id ? { ...item, reviews: [{ ...reviewForm, rating: Number(reviewForm.rating) }, ...(item.reviews || [])] } : item) }));
    setReviewForm({ name: "", text: "", rating: 5 });
  };

  const updateVacant = (id, delta) => {
    if (!canManageListings) return;
    setState((prev) => ({ ...prev, listings: prev.listings.map((item) => item.id === id ? { ...item, vacant: Math.max(0, Math.min(Number(item.totalSeats), Number(item.vacant) + delta)) } : item) }));
  };

  const setAccountRoleByNameOrPhone = (nameOrPhone, nextRole) => {
    try {
      const users = JSON.parse(window.localStorage.getItem(USERS_KEY) || "[]");
      let matchedName = "";
      const nextUsers = users.map((u) => {
        if (u.name === nameOrPhone || u.phone === nameOrPhone) { matchedName = u.name; return { ...u, role: nextRole }; }
        return u;
      });
      if (matchedName) window.localStorage.setItem(USERS_KEY, JSON.stringify(nextUsers));
      return matchedName;
    } catch { return ""; }
  };

  const addMember = (event) => {
    event.preventDefault();
    if (!canManageMembers || !memberForm.trim()) return;
    const typed = memberForm.trim();
    const newName = setAccountRoleByNameOrPhone(typed, "member") || typed;
    setState((prev) => ({ ...prev, members: prev.members.includes(newName) ? prev.members : [...prev.members, newName] }));
    emitMessEvent("member_join", "নতুন বর্ডার যোগ করা হয়েছে", WA_TEMPLATES.memberJoin(newName, state.whatsapp && state.whatsapp.groupLink));
    setMemberForm("");
  };

  const removeMember = (name) => {
    if (!canManageMembers) return;
    setAccountRoleByNameOrPhone(name, "seeker");
    setState((prev) => ({ ...prev, members: prev.members.filter((m) => m !== name) }));
    emitMessEvent("member_leave", "বর্ডার ছেড়েছেন", WA_TEMPLATES.memberLeave(name));
  };

  const addReceipt = (member, amount, method) => {
    setState((prev) => ({ ...prev, records: [{ id: uid(), title: "পেমেন্ট রসিদ", detail: `${member} ${money(amount)} (${method})`, amount: Number(amount) }, ...prev.records] }));
  };

  const recordCashPayment = (event) => {
    event.preventDefault();
    if (!canManageInternal) return;
    const payment = { id: uid(), member: cashForm.member, amount: Number(cashForm.amount), method: "ক্যাশ", note: cashForm.note, status: "নিশ্চিত", by: "manager" };
    setState((prev) => ({ ...prev, payments: [payment, ...(prev.payments || [])] }));
    addReceipt(payment.member, payment.amount, "ক্যাশ");
    emitMessEvent("payment", "পেমেন্ট নিশ্চিত", WA_TEMPLATES.paymentConfirmed(payment.member, payment.amount));
    setCashForm({ ...cashForm, amount: "", note: "" });
    setPayMsg("ক্যাশ পেমেন্ট রেকর্ড ও রসিদ তৈরি হয়েছে।");
  };

  const requestPayment = (event) => {
    event.preventDefault();
    if (!isMember || !session) return;
    const payment = { id: uid(), member: session.name, amount: Number(payReqForm.amount), method: "সদস্য জানিয়েছেন", note: payReqForm.note, status: "অপেক্ষমাণ", by: "member" };
    setState((prev) => ({ ...prev, payments: [payment, ...(prev.payments || [])] }));
    emitMessEvent("payment_request", "পেমেন্ট অনুরোধ", WA_TEMPLATES.paymentRequest(payment.member, payment.amount));
    setPayReqForm({ amount: "", note: "" });
    setPayMsg("পেমেন্টের অনুরোধ পাঠানো হয়েছে। ম্যানেজার নিশ্চিত করলে ব্যালান্সে যোগ হবে।");
  };

  const confirmPayment = (id) => {
    if (!canManageInternal) return;
    const payment = (state.payments || []).find((item) => item.id === id);
    if (!payment) return;
    setState((prev) => ({ ...prev, payments: (prev.payments || []).map((item) => item.id === id ? { ...item, status: "নিশ্চিত" } : item) }));
    addReceipt(payment.member, payment.amount, payment.method);
    emitMessEvent("payment", "পেমেন্ট নিশ্চিত", WA_TEMPLATES.paymentConfirmed(payment.member, payment.amount));
  };

  const rejectPayment = (id) => {
    if (!canManageInternal) return;
    setState((prev) => ({ ...prev, payments: (prev.payments || []).map((item) => item.id === id ? { ...item, status: "বাতিল" } : item) }));
  };

  const downloadCsv = () => {
    const rows = [["সদস্য", "মিল", "জমা", "পাওনা হিসাব", "ব্যালান্স"], ...memberRows.map((row) => [row.member, row.meals, row.deposit, Math.round(row.due), Math.round(row.balance)])];
    const csv = rows.map((row) => row.join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "mess-khuji-month-report.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const homeJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", name: "মেস খুঁজি | Mess Khuji", url: "https://messkhujii.vercel.app/", inLanguage: "bn-BD", description: "রংপুরে মেসের খালি সিট খোঁজা, মেস লিস্টিং ও মেসের হিসাবের প্ল্যাটফর্ম।" },
      { "@type": "Organization", name: "মেস খুঁজি", alternateName: "Mess Khuji", url: "https://messkhujii.vercel.app/", logo: "https://messkhujii.vercel.app/logo.png", areaServed: "Rangpur, Bangladesh" },
      { "@type": "FAQPage", mainEntity: [
        { "@type": "Question", name: "রংপুরে মেসের খালি সিট কীভাবে খুঁজবো?", acceptedAnswer: { "@type": "Answer", text: "মেস খুঁজিতে এলাকা লিখে খুঁজুন, সর্বোচ্চ মাসিক খরচ ঠিক করুন এবং শুধু খালি সিট অপশন চালু রাখুন। প্রতিটি লিস্টিংয়ে ভাড়া, খাবার ও বিল মিলিয়ে মোট খরচ দেখা যায়।" } },
        { "@type": "Question", name: "মেসের মোট মাসিক খরচে কী কী থাকে?", acceptedAnswer: { "@type": "Answer", text: "সিট ভাড়া, খাবার বা মিলের খরচ এবং বিদ্যুৎ, গ্যাস, WiFi ও খালার বিলের ভাগ — এই তিনটি মিলিয়ে মোট মাসিক খরচ হয়।" } },
        { "@type": "Question", name: "মেস মালিক কীভাবে লিস্টিং দেবেন?", acceptedAnswer: { "@type": "Answer", text: "মেস মালিক/দায়িত্বপ্রাপ্ত হিসেবে সাইন আপ করে মেস লিস্টিং ফর্মে এলাকা, ভাড়া, খালি সিট ও যোগাযোগের নম্বর দিয়ে লিস্টিং জমা দিলেই হবে। সুপার অ্যাডমিন যাচাইয়ের পর যাচাই ব্যাজ পাওয়া যাবে।" } }
      ] }
    ]
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd) }} />
      <header className="topbar">
        <div className="brand"><img src="/logo.png" alt={lang === "bn" ? "মেস খুঁজি লোগো" : "Mess Khuji logo"} /><strong className={`brandText ${lang}`}>{lang === "bn" ? "মেস খুঁজি" : "Mess Khuji"}</strong></div>
        <nav>
          {["find", ...(canManageListings ? ["list"] : []), ...(canUseAccounts ? ["accounts"] : []), ...(isAdmin ? ["admin"] : [])].map((key) => <button key={key} className={tab === key ? "active" : ""} onClick={() => setTab(key)}>{key === "find" ? "সিট খুঁজুন" : key === "list" ? "মেস লিস্টিং" : key === "accounts" ? "মেস হিসাব" : "সুপার অ্যাডমিন"}</button>)}
          <button className="langToggle" onClick={() => setLang(lang === "bn" ? "en" : "bn")}>{lang === "bn" ? "EN" : "বাংলা"}</button>
        </nav>
      </header>

      <section className="roleBar authBar" aria-label="অ্যাকাউন্ট">
        {session ? <>
          <strong>{session.name}</strong>
          <span className="roleDesc">{activeRole.label} — {activeRole.desc}।</span>
          <button type="button" onClick={logout}>লগআউট</button>
        </> : <>
          <div className="authIntro"><strong>ভিজিটর হিসেবে সিট দেখতে পারবেন।</strong><span> সেভ ও যোগাযোগের বার্তার জন্য মেস খোঁজা সদস্য অ্যাকাউন্টে লগইন করুন। মেস মালিক/দায়িত্বপ্রাপ্ত, মেস ম্যানেজার ও বর্ডারদের নিজ নিজ অ্যাকাউন্ট আছে।</span></div>
          <div className="roleBtns">
            <button type="button" className={authMode === "login" ? "roleBtn active" : "roleBtn"} onClick={() => setAuthMode("login")}>লগইন</button>
            <button type="button" className={authMode === "signup" ? "roleBtn active" : "roleBtn"} onClick={() => setAuthMode("signup")}>সাইন আপ</button>
            <button type="button" className={authMode === "admin" ? "roleBtn active" : "roleBtn"} onClick={() => setAuthMode("admin")}>সুপার অ্যাডমিন লগইন</button>
          </div>
          {authMode === "login" && <form className="form authForm" onSubmit={login}>
            <input required value={authForm.phone} onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })} placeholder="মোবাইল নম্বর" />
            <input required type="password" value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} placeholder="পাসওয়ার্ড" />
            <button>লগইন করুন</button>
          </form>}
          {authMode === "signup" && <form className="form authForm" onSubmit={signup}>
            <input required value={authForm.name} onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })} placeholder="আপনার নাম" />
            <input required value={authForm.phone} onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })} placeholder="মোবাইল নম্বর" />
            <input required type="password" value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} placeholder="পাসওয়ার্ড" />
            <select value={authForm.role} onChange={(e) => setAuthForm({ ...authForm, role: e.target.value })}>
              <option value="seeker">মেস খোঁজা সদস্য</option>
              <option value="owner">মেস মালিক/দায়িত্বপ্রাপ্ত</option>
              <option value="manager">মেস ম্যানেজার</option>
              <option value="member">মেসের সদস্য/বর্ডার</option>
            </select>
            {(authForm.role === "member" || authForm.role === "seeker") && <input value={authForm.invite} onChange={(e) => setAuthForm({ ...authForm, invite: e.target.value })} placeholder="মেসের ইনভাইট কোড থাকলে দিন — মেস পেলে অটো বর্ডার হবেন" />}
            <button>অ্যাকাউন্ট খুলুন</button>
          </form>}
          {authMode === "admin" && <form className="form authForm" onSubmit={adminLogin}>
            <input required value={adminForm.username} onChange={(e) => setAdminForm({ ...adminForm, username: e.target.value })} placeholder="সুপার অ্যাডমিন ইউজারনেম" />
            <input required type="password" value={adminForm.password} onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })} placeholder="সুপার অ্যাডমিন পাসওয়ার্ড" />
            <button>সুপার অ্যাডমিন লগইন</button>
          </form>}
          {authMsg && <p className="note">{authMsg}</p>}
        </>}
      </section>

      <section className="hero">
        <div>
          <p className="eyebrow">রংপুরে মেস সিট খালি · ছাত্র মেস · মেস হিসাব</p>
          <h1>রংপুরে মেসের সিট, খরচ আর হিসাব এক জায়গায়</h1>
          <p>লালবাগ, ধাপ, শাপলা চত্বর, মেডিকেল মোড়সহ রংপুরের সব এলাকায় মেসের খালি সিট খুঁজুন — ভাড়া, খাবার ও বিল মিলিয়ে মোট মাসিক খরচ একসাথে দেখে। মেসে ওঠার পর মিল, বাজার, বিল, ডিউটি আর মাসের হিসাবও এখানেই রাখুন।</p>
          <div className="heroStats"><span>{listings.length}টি লিস্টিং</span><span>{listings.reduce((sum, item) => sum + item.vacant, 0)}টি খালি সিট</span><span>{state.members.length} জন সদস্য</span></div>
        </div>
        <img className="heroLogo" src="/logo.png" alt="মেস খুঁজি" />
      </section>

      {tab === "find" && (
        <section className="layout">
          <div className="panel">
            <h2>সিট খুঁজুন</h2>
            <div className="filters">
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="এলাকা, বিশ্ববিদ্যালয় বা সুবিধা লিখুন" />
              <label>সর্বোচ্চ মাসিক খরচ: {money(maxCost)}<input type="range" min="5000" max="15000" step="500" value={maxCost} onChange={(e) => setMaxCost(Number(e.target.value))} /></label>
              <label className="check"><input type="checkbox" checked={onlyVacant} onChange={(e) => setOnlyVacant(e.target.checked)} /> শুধু খালি সিট</label>
              <label className="check"><input type="checkbox" checked={onlyVerified} onChange={(e) => setOnlyVerified(e.target.checked)} /> শুধু যাচাই করা</label>
            </div>
            <div className="cards">
              {filtered.map((item) => (
                <article key={item.id} className="card" onClick={() => setSelected(item)}>
                  <div className="cardTop"><h3>{item.title}</h3>{item.verified && <span className="badge">যাচাই করা</span>}</div>
                  <p>{item.area} · {item.distance}</p>
                  <strong className="price">{money(item.total)} / মাস</strong>
                  <p>ভাড়া {money(item.rent)} · খাবার {money(item.meal)} · বিল {money(item.bills)}</p>
                  <p>খালি সিট: {item.vacant}/{item.totalSeats}</p>
                  <p>{item.prefs}</p>
                </article>
              ))}
              {!filtered.length && <p>এই শর্তে কোনো সিট পাওয়া যায়নি।</p>}
            </div>
            {session && savedIds.length > 0 && <div className="savedBox"><h3>আমার সেভ করা মেস</h3>{listings.filter((item) => savedIds.includes(item.id)).map((item) => <p key={item.id}><button type="button" className="linkBtn" onClick={() => setSelected(item)}>{item.title}</button> — {money(item.total)}/মাস · খালি {item.vacant}</p>)}</div>}
            <div className="cards" style={{ display: "none" }}>
            </div>
          </div>

          <aside className="panel detail">
            {selected ? <>
              <h2>{selected.title}</h2>
              <p>{selected.area}</p>
              <p><strong>মোট খরচ:</strong> {money(Number(selected.rent) + Number(selected.meal) + Number(selected.bills))}</p>
              <p><strong>দূরত্ব:</strong> {selected.distance}</p>
              <p><strong>সুবিধা:</strong> {selected.facilities}</p>
              <p><strong>রুমমেট পছন্দ:</strong> {selected.prefs}</p>
              <p><strong>মালিক:</strong> {selected.owner}</p>
              <div className="actions"><a href={`tel:${selected.phone}`}>কল করুন</a><a href={`https://wa.me/88${selected.phone}`} target="_blank" rel="noreferrer">WhatsApp</a><button type="button" onClick={() => toggleSave(selected.id)}>{savedIds.includes(selected.id) ? "সেভ করা হয়েছে ✓" : "সেভ করুন"}</button>{selected.whatsappGroup && <a href={selected.whatsappGroup} target="_blank" rel="noreferrer">WhatsApp গ্রুপে যোগ দিন</a>}</div>
              {!session && <p className="note">যোগাযোগের বার্তা পাঠাতে ও সেভ করতে লগইন করুন। কল ও WhatsApp সরাসরি করা যাবে।</p>}
              <form onSubmit={sendContact} className="form">
                <h3>যোগাযোগের বার্তা</h3>
                <textarea value={contactText} onChange={(e) => setContactText(e.target.value)} placeholder="আপনার নাম ও কবে দেখতে চান লিখুন" required />
                <button>বার্তা পাঠান</button>
              </form>
              <div className="reviews"><h3>রিভিউ</h3>{(selected.reviews || []).map((review, index) => <p key={index}><strong>{review.name}</strong> ({review.rating}/৫): {review.text}</p>)}</div>
              <form onSubmit={addReview} className="form">
                <input value={reviewForm.name} onChange={(e) => setReviewForm({ ...reviewForm, name: e.target.value })} placeholder="আপনার নাম" required />
                <input value={reviewForm.text} onChange={(e) => setReviewForm({ ...reviewForm, text: e.target.value })} placeholder="রিভিউ লিখুন" required />
                <button>রিভিউ দিন</button>
              </form>
            </> : <p>একটি লিস্টিং বেছে নিন।</p>}
          </aside>
        </section>
      )}

      {tab === "list" && canManageListings && (
        <section className="layout single">
          <form className="panel form" onSubmit={addListing}>
            <h2>নতুন মেস লিস্টিং</h2>
            <div className="grid2">
              <input required value={listingForm.title} onChange={(e) => setListingForm({ ...listingForm, title: e.target.value })} placeholder="মেসের নাম" />
              <input required value={listingForm.area} onChange={(e) => setListingForm({ ...listingForm, area: e.target.value })} placeholder="এলাকা" />
              <input required type="number" value={listingForm.rent} onChange={(e) => setListingForm({ ...listingForm, rent: e.target.value })} placeholder="সিট ভাড়া" />
              <input required type="number" value={listingForm.meal} onChange={(e) => setListingForm({ ...listingForm, meal: e.target.value })} placeholder="খাবার খরচ" />
              <input required type="number" value={listingForm.bills} onChange={(e) => setListingForm({ ...listingForm, bills: e.target.value })} placeholder="বিলের ভাগ" />
              <input required type="number" value={listingForm.vacant} onChange={(e) => setListingForm({ ...listingForm, vacant: e.target.value })} placeholder="খালি সিট" />
              <input required type="number" value={listingForm.totalSeats} onChange={(e) => setListingForm({ ...listingForm, totalSeats: e.target.value })} placeholder="মোট সিট" />
              <input required value={listingForm.distance} onChange={(e) => setListingForm({ ...listingForm, distance: e.target.value })} placeholder="বিশ্ববিদ্যালয়/কলেজ থেকে দূরত্ব" />
              <input required value={listingForm.owner} onChange={(e) => setListingForm({ ...listingForm, owner: e.target.value })} placeholder="মালিকের নাম" />
              <input required value={listingForm.phone} onChange={(e) => setListingForm({ ...listingForm, phone: e.target.value })} placeholder="মোবাইল নম্বর" />
            </div>
            <input value={listingForm.prefs} onChange={(e) => setListingForm({ ...listingForm, prefs: e.target.value })} placeholder="রুমমেট পছন্দ: ঘুম, ধূমপান, পড়াশোনা" />
            <input value={listingForm.facilities} onChange={(e) => setListingForm({ ...listingForm, facilities: e.target.value })} placeholder="সুবিধা: WiFi, পানি, খালা ইত্যাদি" />
            <input value={listingForm.whatsappGroup} onChange={(e) => setListingForm({ ...listingForm, whatsappGroup: e.target.value })} placeholder="WhatsApp গ্রুপ ইনভাইট লিংক (থাকলে)" />
            <button>লিস্টিং জমা দিন</button>
            <p className="note">নতুন লিস্টিং সুপার অ্যাডমিন যাচাইয়ের পর যাচাই ব্যাজ পাবে।</p>
          </form>
          <div className="panel"><h2>আমার লিস্টিং অবস্থা</h2>{listings.map((item) => <div key={item.id} className="adminRow"><span>{item.title} — {item.verified ? "যাচাই করা" : "যাচাই বাকি"} · খালি সিট {item.vacant}/{item.totalSeats}</span><span className="seatBtns"><button type="button" onClick={() => updateVacant(item.id, -1)}>সিট কমান</button><button type="button" onClick={() => updateVacant(item.id, 1)}>সিট বাড়ান</button></span></div>)}
            {listings.map((item) => <p key={`wa-${item.id}`}>{item.title} — WhatsApp গ্রুপ লিংক: <input value={item.whatsappGroup || ""} onChange={(e) => updateListingWhatsApp(item.id, e.target.value)} placeholder="https://chat.whatsapp.com/..." /></p>)}</div>
        </section>
      )}

      {tab === "accounts" && canUseAccounts && (
        <section className="accounts">
          <div className="summary">
            <div><span>মোট মিল</span><strong>{totalMeals}</strong></div>
            <div><span>বাজার খরচ</span><strong>{money(bazaarTotal)}</strong></div>
            <div><span>মিল রেট</span><strong>{money(Math.round(mealRate))}</strong></div>
            <div><span>বিলের ভাগ</span><strong>{money(Math.round(billShare))}</strong></div>
          </div>

          <div className="panel">
            <h2>সদস্য তালিকা</h2>
            {state.members.map((member) => <div key={member} className="adminRow"><span>{member}</span>{canManageMembers && <button type="button" onClick={() => removeMember(member)}>সরান</button>}</div>)}
            {canManageMembers && <div className="inviteBox"><button type="button" onClick={generateInvite}>বর্ডার ইনভাইট কোড তৈরি করুন</button>{(state.invites || []).map((invite) => <p key={invite.code}>কোড: <strong>{invite.code}</strong>{invite.usedBy ? ` — ব্যবহার করেছেন ${invite.usedBy}` : " — এখনো ব্যবহার হয়নি"}</p>)}</div>}
            {canManageMembers ? <form className="form" onSubmit={addMember}><input required value={memberForm} onChange={(e) => setMemberForm(e.target.value)} placeholder="নতুন বর্ডারের নাম বা মোবাইল নম্বর" /><button>বর্ডার যোগ করুন</button><p className="note">মেস খোঁজা সদস্যের নাম/নম্বর দিলে তিনি অটো বর্ডার হয়ে যাবেন।</p></form> : <p className="note">বর্ডার যোগ বা সরানো মেস মালিক/দায়িত্বপ্রাপ্ত করেন।</p>}
          </div>

          <div className="panel">
            <h2>WhatsApp সংযোগ</h2>
            {state.whatsapp && state.whatsapp.groupLink ? <p><strong>মেসের WhatsApp গ্রুপ:</strong> <a href={state.whatsapp.groupLink} target="_blank" rel="noreferrer">গ্রুপে যোগ দিন</a>{isMember ? " — মেসে যোগ দেওয়ার পর এই লিংকে গ্রুপে যোগ দিন।" : ""}</p> : <p className="note">মেসের WhatsApp গ্রুপ লিংক এখনো দেওয়া হয়নি। মেস ম্যানেজার সেটিংসে লিংক দিলে এখানে যোগ দেওয়ার বোতাম দেখাবে।</p>}
            {canManageInternal && <div className="form">
              <label>WhatsApp গ্রুপ ইনভাইট লিংক<input value={(state.whatsapp && state.whatsapp.groupLink) || ""} onChange={(e) => setState((prev) => ({ ...prev, whatsapp: { ...(prev.whatsapp || {}), groupLink: e.target.value } }))} placeholder="https://chat.whatsapp.com/..." /></label>
              <label>ম্যানেজারের WhatsApp নম্বর<input value={(state.whatsapp && state.whatsapp.managerPhone) || ""} onChange={(e) => setState((prev) => ({ ...prev, whatsapp: { ...(prev.whatsapp || {}), managerPhone: e.target.value } }))} placeholder="01XXXXXXXXX" /></label>
              <label className="check"><input type="checkbox" checked={!state.whatsapp || state.whatsapp.notifyAll !== false} onChange={(e) => setState((prev) => ({ ...prev, whatsapp: { ...(prev.whatsapp || {}), notifyAll: e.target.checked } }))} /> সব মেস আপডেটে WhatsApp বার্তা তৈরি হবে</label>
            </div>}
            {(isMember || canManageInternal) && <form className="form" onSubmit={submitMealOff}>
              <h3>মিল অফ</h3>
              {canManageInternal && <select value={mealOffForm.member} onChange={(e) => setMealOffForm({ ...mealOffForm, member: e.target.value })}>{state.members.map((member) => <option key={member}>{member}</option>)}</select>}
              <input type="date" value={mealOffForm.date} onChange={(e) => setMealOffForm({ ...mealOffForm, date: e.target.value })} />
              <select value={mealOffForm.meal} onChange={(e) => setMealOffForm({ ...mealOffForm, meal: e.target.value })}><option>সকাল</option><option>দুপুর</option><option>রাত</option></select>
              <button>মিল অফ করুন</button>
              {mealOffMsg && <p className="note">{mealOffMsg}</p>}
              {(state.mealOffs || []).slice(0, 5).map((item) => <p key={item.id}>{item.member}: {item.date} {item.meal} মিল অফ</p>)}
            </form>}
            {canManageInternal && <>
              <h3>ম্যানেজার নোটিফিকেশন</h3>
              {(state.notifications || []).length ? (state.notifications || []).map((item) => <div key={item.id} className="adminRow"><span>{item.read ? "" : "🔔 "}<strong>{item.title}:</strong> {item.body}</span>{!item.read && <button type="button" onClick={() => markNotificationRead(item.id)}>পড়া হয়েছে</button>}</div>) : <p className="note">এখনো কোনো নোটিফিকেশন নেই।</p>}
              <h3>WhatsApp বার্তার তালিকা</h3>
              {(state.waQueue || []).length ? (state.waQueue || []).map((item) => <div key={item.id} className="queueRow"><p><strong>{WA_EVENT_LABELS[item.type] || item.type}:</strong> {item.message}</p><p className="note">অবস্থা: {item.status}</p>{item.link && item.status !== "পাঠানো হয়েছে" && <span className="seatBtns"><a href={item.link} target="_blank" rel="noreferrer">WhatsApp-এ পাঠান</a><button type="button" onClick={() => markWaSent(item.id)}>পাঠানো হয়েছে</button></span>}</div>) : <p className="note">এখনো কোনো WhatsApp বার্তা তৈরি হয়নি।</p>}
            </>}
            <p className="note">যেসব আপডেটে ম্যানেজার নোটিফিকেশন ও WhatsApp বার্তা তৈরি হয়: সদস্য যোগ/ছাড়া, মিল অন/অফ, বাজার, বিল/পেমেন্ট, ডিউটি, জামানত/অগ্রিম, নোটিস, অভিযোগ ও মাস শেষের রিপোর্ট প্রস্তুত।</p>
            <p className="note">সীমাবদ্ধতা: WhatsApp গ্রুপে কাউকে অটোমেটিক যোগ করা বা গ্রুপে অটো বার্তা পোস্ট করা সাধারণ WhatsApp দিয়ে সম্ভব নয় — এজন্য WhatsApp Business API ও অ্যাডমিন সেটআপ লাগে। এখানে প্রতিটি আপডেটের তৈরি বার্তা তালিকায় থাকে; ম্যানেজার এক ট্যাপে WhatsApp খুলে বার্তাটি গ্রুপে পাঠাতে পারবেন।</p>
          </div>

          <div className="panel">
            <h2>পেমেন্ট</h2>
            {isMember && session && (() => { const row = memberRows.find((r) => r.member === session.name); return row ? <p><strong>আমার হিসাব:</strong> মিল {row.meals} · জমা {money(row.deposit)} · হিসাব {money(Math.round(row.due))} · ব্যালান্স {money(Math.round(row.balance))}</p> : <p className="note">আপনার নাম সদস্য তালিকায় নেই। ম্যানেজারের কাছ থেকে ইনভাইট কোড নিয়ে যোগ দিন।</p>; })()}
            {canManageInternal && <form className="form" onSubmit={recordCashPayment}>
              <h3>ক্যাশ পেমেন্ট রেকর্ড (ম্যানেজার)</h3>
              <select value={cashForm.member} onChange={(e) => setCashForm({ ...cashForm, member: e.target.value })}>{state.members.map((member) => <option key={member}>{member}</option>)}</select>
              <input required type="number" value={cashForm.amount} onChange={(e) => setCashForm({ ...cashForm, amount: e.target.value })} placeholder="কত টাকা" />
              <input value={cashForm.note} onChange={(e) => setCashForm({ ...cashForm, note: e.target.value })} placeholder="নোট" />
              <button>ক্যাশ রেকর্ড করুন</button>
            </form>}
            {isMember && <form className="form" onSubmit={requestPayment}>
              <h3>পেমেন্ট জানান</h3>
              <input required type="number" value={payReqForm.amount} onChange={(e) => setPayReqForm({ ...payReqForm, amount: e.target.value })} placeholder="কত টাকা দিয়েছেন" />
              <input value={payReqForm.note} onChange={(e) => setPayReqForm({ ...payReqForm, note: e.target.value })} placeholder="নোট" />
              <button>পেমেন্টের অনুরোধ পাঠান</button>
            </form>}
            {payMsg && <p className="note">{payMsg}</p>}
            {canManageInternal && <>
              <h3>নিশ্চিতকরণের অপেক্ষায়</h3>
              {(state.payments || []).filter((item) => item.status === "অপেক্ষমাণ").length ? (state.payments || []).filter((item) => item.status === "অপেক্ষমাণ").map((item) => <div key={item.id} className="adminRow"><span>{item.member}: {money(item.amount)}{item.note ? ` (${item.note})` : ""}</span><span className="seatBtns"><button type="button" onClick={() => confirmPayment(item.id)}>নিশ্চিত করুন</button><button type="button" onClick={() => rejectPayment(item.id)}>বাতিল</button></span></div>) : <p className="note">অপেক্ষমাণ পেমেন্ট নেই।</p>}
            </>}
            {(isOwner || canManageInternal) && <>
              <h3>সব পেমেন্ট</h3>
              {(state.payments || []).map((item) => <p key={item.id}>{item.member}: {money(item.amount)} — {item.status} ({item.method})</p>)}
            </>}
            {isMember && session && <>
              <h3>আমার পেমেন্ট</h3>
              {(state.payments || []).filter((item) => item.member === session.name).length ? (state.payments || []).filter((item) => item.member === session.name).map((item) => <p key={item.id}>{money(item.amount)} — {item.status}{item.note ? ` (${item.note})` : ""}</p>) : <p className="note">এখনো কোনো পেমেন্ট নেই।</p>}
            </>}
            <p className="note">নিশ্চিত পেমেন্ট ব্যালান্সে যোগ হয়, রসিদ তৈরি হয় এবং WhatsApp ও ম্যানেজার নোটিফিকেশন যায়।</p>
          </div>

          <div className="layout">
            <form className="panel form" onSubmit={(e) => { e.preventDefault(); if (!canManageInternal) return; setState((p) => ({ ...p, meals: [{ ...mealForm, id: uid(), count: Number(mealForm.count) }, ...p.meals] })); emitMessEvent("meal_on", "মিল যোগ", WA_TEMPLATES.mealOn(mealForm.member, mealForm.count, mealForm.date)); }}>
              <h2>মিল যোগ করুন</h2>{!canManageInternal && <p className="note">মিলের হিসাব মেস ম্যানেজার রাখেন।</p>}
              <select value={mealForm.member} onChange={(e) => setMealForm({ ...mealForm, member: e.target.value })}>{state.members.map((member) => <option key={member}>{member}</option>)}</select>
              <input type="date" value={mealForm.date} onChange={(e) => setMealForm({ ...mealForm, date: e.target.value })} />
              <input type="number" min="0" step="0.5" value={mealForm.count} onChange={(e) => setMealForm({ ...mealForm, count: e.target.value })} />
              <button disabled={!canManageInternal}>মিল রাখুন</button>
              {state.meals.slice(0, 5).map((item) => <p key={item.id}>{item.member}: {item.count} মিল ({item.date})</p>)}
            </form>

            <form className="panel form" onSubmit={(e) => { e.preventDefault(); if (!canManageInternal) return; setState((p) => ({ ...p, bazaar: [{ ...bazaarForm, id: uid(), price: Number(bazaarForm.price) }, ...p.bazaar] })); emitMessEvent("bazaar", "বাজার", WA_TEMPLATES.bazaar(bazaarForm.item, bazaarForm.price, bazaarForm.by)); setBazaarForm({ ...bazaarForm, item: "", price: "" }); }}>
              <h2>বাজারের তালিকা</h2>{!canManageInternal && <p className="note">বাজারের হিসাব মেস ম্যানেজার রাখেন।</p>}
              <input required value={bazaarForm.item} onChange={(e) => setBazaarForm({ ...bazaarForm, item: e.target.value })} placeholder="কী বাজার করা হলো" />
              <input required type="number" value={bazaarForm.price} onChange={(e) => setBazaarForm({ ...bazaarForm, price: e.target.value })} placeholder="কত টাকা" />
              <select value={bazaarForm.by} onChange={(e) => setBazaarForm({ ...bazaarForm, by: e.target.value })}>{state.members.map((member) => <option key={member}>{member}</option>)}</select>
              <button disabled={!canManageInternal}>বাজার রাখুন</button>
              {state.bazaar.map((item) => <p key={item.id}>{item.item} — {money(item.price)} ({item.by})</p>)}
            </form>
          </div>

          <div className="layout">
            <form className="panel form" onSubmit={(e) => { e.preventDefault(); if (!canManageInternal) return; setState((p) => ({ ...p, bills: [{ ...billForm, id: uid(), amount: Number(billForm.amount) }, ...p.bills] })); emitMessEvent("bill", "বিল", WA_TEMPLATES.bill(billForm.name, billForm.amount)); setBillForm({ name: "", amount: "" }); }}>
              <h2>বিল ভাগ</h2>{!canManageInternal && <p className="note">বিলের হিসাব মেস ম্যানেজার রাখেন।</p>}
              <input required value={billForm.name} onChange={(e) => setBillForm({ ...billForm, name: e.target.value })} placeholder="বিলের নাম" />
              <input required type="number" value={billForm.amount} onChange={(e) => setBillForm({ ...billForm, amount: e.target.value })} placeholder="টাকা" />
              <button disabled={!canManageInternal}>বিল রাখুন</button>
              {state.bills.map((item) => <p key={item.id}>{item.name}: {money(item.amount)} · জনপ্রতি {money(Math.round(item.amount / state.members.length))}</p>)}
            </form>

            <form className="panel form" onSubmit={(e) => { e.preventDefault(); if (!canManageInternal) return; setState((p) => ({ ...p, duties: [{ ...dutyForm, id: uid() }, ...p.duties] })); emitMessEvent("duty", "ডিউটি", WA_TEMPLATES.duty(dutyForm.task, dutyForm.person, dutyForm.day)); setDutyForm({ ...dutyForm, task: "" }); }}>
              <h2>ডিউটি রোস্টার</h2>{!canManageInternal && <p className="note">ডিউটির হিসাব মেস ম্যানেজার রাখেন।</p>}
              <input required value={dutyForm.task} onChange={(e) => setDutyForm({ ...dutyForm, task: e.target.value })} placeholder="কাজের নাম" />
              <select value={dutyForm.person} onChange={(e) => setDutyForm({ ...dutyForm, person: e.target.value })}>{state.members.map((member) => <option key={member}>{member}</option>)}</select>
              <input value={dutyForm.day} onChange={(e) => setDutyForm({ ...dutyForm, day: e.target.value })} placeholder="দিন" />
              <button disabled={!canManageInternal}>ডিউটি রাখুন</button>
              {state.duties.map((item) => <p key={item.id}>{item.day}: {item.task} — {item.person}</p>)}
            </form>
          </div>

          <div className="layout">
            <form className="panel form" onSubmit={(e) => { e.preventDefault(); if (!canManageOwnerMoney) return; setState((p) => ({ ...p, deposits: [{ ...depositForm, id: uid(), amount: Number(depositForm.amount) }, ...p.deposits] })); emitMessEvent("deposit", "জামানত/অগ্রিম", WA_TEMPLATES.deposit(depositForm.member, depositForm.amount, depositForm.note)); setDepositForm({ ...depositForm, amount: "" }); }}>
              <h2>জামানত / অগ্রিম</h2>{!canManageOwnerMoney && <p className="note">জামানত ও অগ্রিমের রেকর্ড মেস মালিক/দায়িত্বপ্রাপ্ত রাখেন।</p>}
              <select value={depositForm.member} onChange={(e) => setDepositForm({ ...depositForm, member: e.target.value })}>{state.members.map((member) => <option key={member}>{member}</option>)}</select>
              <input required type="number" value={depositForm.amount} onChange={(e) => setDepositForm({ ...depositForm, amount: e.target.value })} placeholder="টাকা" />
              <input value={depositForm.note} onChange={(e) => setDepositForm({ ...depositForm, note: e.target.value })} placeholder="নোট" />
              <button disabled={!canManageOwnerMoney}>রেকর্ড রাখুন</button>
              {state.deposits.map((item) => <p key={item.id}>{item.member}: {money(item.amount)} ({item.note})</p>)}
            </form>

            <form className="panel form" onSubmit={(e) => { e.preventDefault(); if (!canManageOwnerMoney) return; setState((p) => ({ ...p, records: [{ ...recordForm, id: uid(), amount: Number(recordForm.amount || 0) }, ...p.records] })); emitMessEvent("payment", "পেমেন্ট/রসিদ", WA_TEMPLATES.payment(recordForm.title, recordForm.amount)); setRecordForm({ title: "", detail: "", amount: "" }); }}>
              <h2>রসিদ / চুক্তির রেকর্ড</h2>{!canManageOwnerMoney && <p className="note">রসিদ ও চুক্তির রেকর্ড মেস মালিক/দায়িত্বপ্রাপ্ত রাখেন।</p>}
              <input required value={recordForm.title} onChange={(e) => setRecordForm({ ...recordForm, title: e.target.value })} placeholder="শিরোনাম" />
              <input required value={recordForm.detail} onChange={(e) => setRecordForm({ ...recordForm, detail: e.target.value })} placeholder="বিবরণ" />
              <input type="number" value={recordForm.amount} onChange={(e) => setRecordForm({ ...recordForm, amount: e.target.value })} placeholder="টাকা থাকলে" />
              <button disabled={!canManageOwnerMoney}>রেকর্ড রাখুন</button>
              {state.records.map((item) => <p key={item.id}><strong>{item.title}:</strong> {item.detail} {item.amount ? `· ${money(item.amount)}` : ""}</p>)}
            </form>
          </div>

          <div className="layout">
            <form className="panel form" onSubmit={(e) => { e.preventDefault(); if (!canManageInternal) return; setState((p) => ({ ...p, notices: [{ ...noticeForm, id: uid() }, ...p.notices] })); emitMessEvent("notice", "নোটিস", WA_TEMPLATES.notice(noticeForm.title)); setNoticeForm({ title: "", detail: "" }); }}>
              <h2>নোটিস বোর্ড</h2>{!canManageInternal && <p className="note">নোটিস মেস ম্যানেজার দেন।</p>}
              <input required value={noticeForm.title} onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })} placeholder="নোটিসের শিরোনাম" />
              <input required value={noticeForm.detail} onChange={(e) => setNoticeForm({ ...noticeForm, detail: e.target.value })} placeholder="বিবরণ" />
              <button disabled={!canManageInternal}>নোটিস দিন</button>
              {state.notices.map((item) => <p key={item.id}><strong>{item.title}:</strong> {item.detail}</p>)}
            </form>

            <form className="panel form" onSubmit={(e) => { e.preventDefault(); if (!canUseAccounts) return; setState((p) => ({ ...p, complaints: [{ ...complaintForm, id: uid(), status: "খোলা" }, ...p.complaints] })); emitMessEvent("complaint", "অভিযোগ", WA_TEMPLATES.complaint(complaintForm.title)); setComplaintForm({ title: "", detail: "" }); }}>
              <h2>অভিযোগ</h2>
              <input required value={complaintForm.title} onChange={(e) => setComplaintForm({ ...complaintForm, title: e.target.value })} placeholder="সমস্যার শিরোনাম" />
              <input required value={complaintForm.detail} onChange={(e) => setComplaintForm({ ...complaintForm, detail: e.target.value })} placeholder="বিবরণ" />
              <button>অভিযোগ পাঠান</button>
              {state.complaints.map((item) => <p key={item.id}>{item.title} — {item.status}</p>)}
            </form>
          </div>

          <div className="panel report">
            <h2>মাস শেষের রিপোর্ট</h2>
            <table><thead><tr><th>সদস্য</th><th>মিল</th><th>জমা</th><th>হিসাব</th><th>ব্যালান্স</th></tr></thead><tbody>{memberRows.map((row) => <tr key={row.member}><td>{row.member}</td><td>{row.meals}</td><td>{money(row.deposit)}</td><td>{money(Math.round(row.due))}</td><td>{money(Math.round(row.balance))}</td></tr>)}</tbody></table>
            <div className="actions"><button onClick={() => window.print()}>PDF / প্রিন্ট রিপোর্ট</button><button onClick={downloadCsv}>CSV ডাউনলোড</button>{canManageInternal && <button type="button" onClick={() => emitMessEvent("report_ready", "মাস শেষের রিপোর্ট", WA_TEMPLATES.reportReady())}>রিপোর্ট প্রস্তুত জানান</button>}</div>
          </div>

          <div className="panel"><h2>জরুরি যোগাযোগ</h2>{state.contacts.map((item) => <p key={item.id}>{item.name}: <a href={`tel:${item.phone}`}>{item.phone}</a></p>)}</div>
        </section>
      )}

      {tab === "admin" && isAdmin && (
        <section className="layout">
          <div className="panel"><h2>লিস্টিং যাচাই</h2>{state.listings.map((item) => <div key={item.id} className="adminRow"><span>{item.title} — {item.verified ? "যাচাই করা" : "যাচাই বাকি"}</span><button onClick={() => setState((p) => ({ ...p, listings: p.listings.map((x) => x.id === item.id ? { ...x, verified: !x.verified } : x) }))}>{item.verified ? "ব্যাজ সরান" : "যাচাই করুন"}</button></div>)}</div>
          <div className="panel"><h2>অভিযোগ সামলানো</h2>{state.complaints.map((item) => <div key={item.id} className="adminRow"><span>{item.title} — {item.status}</span><button onClick={() => setState((p) => ({ ...p, complaints: p.complaints.map((x) => x.id === item.id ? { ...x, status: x.status === "খোলা" ? "সমাধান হয়েছে" : "খোলা" } : x) }))}>অবস্থা বদলান</button></div>)}<h2>যোগাযোগের বার্তা</h2>{state.messages.map((item) => <p key={item.id}>{item.listing}: {item.text}{item.from ? ` — ${item.from}${item.fromPhone ? ` (${item.fromPhone})` : ""}` : ""}</p>)}</div>
        </section>
      )}

      <section className="seoSection">
        <h2>রংপুরে মেসের সিট খুঁজুন — মেস খুঁজি</h2>
        <p>মেস খুঁজি রংপুরের ছাত্র ও চাকরিজীবীদের জন্য মেস খোঁজার প্ল্যাটফর্ম। লালবাগ, ধাপ, মেডিকেল মোড়, শাপলা চত্বর, জাহাজ কোম্পানি মোড়, মাহিগঞ্জ, পার্কের মোড়, খামার মোড়, সরদার পাড়া ও রাধাবল্লভ এলাকায় ছাত্র মেস, ছাত্রীনিবাস, ছাত্রাবাস ও সিঙ্গেল রুমের খালি সিট খুঁজুন। প্রতিটি লিস্টিংয়ে সিট ভাড়া, মিল বা খাবারের খরচ ও বিলের ভাগ মিলিয়ে মোট মাসিক খরচ, বিশ্ববিদ্যালয় বা কলেজ থেকে দূরত্ব, যাচাই ব্যাজ, রিভিউ ও রুমমেট পছন্দ দেখা যায়।</p>
        <p>বেগম রোকেয়া বিশ্ববিদ্যালয় (বেরোবি), কারমাইকেল কলেজ ও রংপুর মেডিকেল কলেজের কাছাকাছি মেস খুঁজতে এলাকার নাম লিখে সার্চ করুন। মেসে ওঠার পর মিলের হিসাব, বাজারের তালিকা, বিল ভাগ, ডিউটি রোস্টার, জামানতের রেকর্ড ও মাস শেষের রিপোর্টও মেস খুঁজিতেই রাখা যায়। Rangpur mess, mess seat, student hostel বা sit khali লিখে খুঁজলেও এই পেজেই পৌঁছাবেন।</p>
        <h2>এলাকা ও ধরন অনুযায়ী মেস</h2>
        <nav className="seoLinks">{SEO_LINKS.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}</nav>
        <h2>সাধারণ প্রশ্ন</h2>
        <details><summary>রংপুরে মেসের খালি সিট কীভাবে খুঁজবো?</summary><p>এলাকার নাম লিখে খুঁজুন, সর্বোচ্চ মাসিক খরচ ঠিক করুন এবং “শুধু খালি সিট” চালু রাখুন। পছন্দের মেসে কল বা WhatsApp করে সরাসরি মালিকের সাথে কথা বলুন।</p></details>
        <details><summary>মেসের মোট মাসিক খরচে কী কী থাকে?</summary><p>সিট ভাড়া, খাবার বা মিলের খরচ এবং বিদ্যুৎ, গ্যাস, WiFi ও খালার বিলের ভাগ মিলিয়ে মোট খরচ হয়। মেস খুঁজির প্রতিটি লিস্টিংয়ে এই তিনটি আলাদা করে দেখানো হয়।</p></details>
        <details><summary>মেস মালিক কীভাবে লিস্টিং দেবেন?</summary><p>মেস মালিক/দায়িত্বপ্রাপ্ত হিসেবে সাইন আপ করে লিস্টিং ফর্ম পূরণ করুন। সুপার অ্যাডমিন যাচাইয়ের পর লিস্টিংয়ে যাচাই ব্যাজ দেখাবে।</p></details>
      </section>

      <footer>
        <nav className="seoLinks">{SEO_LINKS.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}<a href="/sitemap.xml">সাইটম্যাপ</a></nav>
        <p>মেস খুঁজি — সিট, লিস্টিং আর হিসাব একসাথে।</p>
      </footer>
    </main>
  );
}
