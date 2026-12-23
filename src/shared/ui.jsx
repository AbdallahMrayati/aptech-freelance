import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { apiRequest, clearSession } from "../api";

const JobexContext = createContext(null);

const copy = {
  en: {
    find: "Find talent",
    browse: "Browse projects",
    how: "How it works",
    pricing: "Pricing",
    signIn: "Sign in",
    post: "Post a project",
    lang: "العربية",
    footer: "A freelance marketplace for independent professionals and the clients who hire them."
  },
  ar: {
    find: "ابحث عن مستقل",
    browse: "تصفح المشاريع",
    how: "كيف يعمل",
    pricing: "التسعير",
    signIn: "تسجيل الدخول",
    post: "انشر مشروعاً",
    lang: "English",
    footer: "سوق عمل حر للمستقلين والعملاء الذين يوظفونهم."
  }
};

export function JobexProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem("jobex-lang") || "en");
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("jobex-user") || "null"); } catch { return null; }
  });
  const [saved, setSaved] = useState(() => {
    try { return JSON.parse(localStorage.getItem("jobex-saved") || '{"people":[],"projects":[]}'); }
    catch { return { people: [], projects: [] }; }
  });

  useEffect(() => {
    if (!localStorage.getItem("jobex-token")) return;
    apiRequest("me").then(({ user: currentUser }) => setUser(currentUser)).catch(() => {
      clearSession();
      setUser(null);
    });
  }, []);
  useEffect(() => {
    if (!user || !localStorage.getItem("jobex-token")) return;
    apiRequest("saved").then(({ data }) => setSaved({
      people: data.filter((item) => item.type === "freelancer").map((item) => item.slug),
      projects: data.filter((item) => item.type === "project").map((item) => item.slug)
    })).catch(() => {});
  }, [user]);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    localStorage.setItem("jobex-lang", lang);
  }, [lang]);
  useEffect(() => { localStorage.setItem("jobex-user", JSON.stringify(user)); }, [user]);
  useEffect(() => { localStorage.setItem("jobex-saved", JSON.stringify(saved)); }, [saved]);

  const api = useMemo(() => ({
    lang,
    t: copy[lang],
    toggleLang: () => setLang((v) => (v === "en" ? "ar" : "en")),
    user,
    signIn: (next) => setUser(next),
    signOut: () => {
      void apiRequest("logout", { method: "POST" }).catch(() => {});
      clearSession();
      setUser(null);
    },
    saved,
    toggleSave: (kind, id) => {
      const alreadySaved = saved[kind].includes(id);
      setSaved((prev) => ({
        ...prev,
        [kind]: alreadySaved ? prev[kind].filter((x) => x !== id) : [...prev[kind], id]
      }));
      if (localStorage.getItem("jobex-token")) {
        const type = kind === "people" ? "freelancer" : "project";
        void apiRequest("saved", {
          method: alreadySaved ? "DELETE" : "POST",
          params: { type, slug: id },
          body: { type, slug: id }
        }).catch(() => {});
      }
    }
  }), [lang, user, saved]);

  return <JobexContext.Provider value={api}>{children}</JobexContext.Provider>;
}

export function useJobex() {
  return useContext(JobexContext);
}

export function Logo({ stacked = false }) {
  return (
    <Link to="/" className={stacked ? "logo stacked" : "logo"} aria-label="Jobex">
      <img src="/images/logo-mark.png" alt="" />
    </Link>
  );
}

export function SignOutButton({ tone = "dark", block = false, children = "Sign out" }) {
  const { signOut } = useJobex();
  return (
    <button
      className={`btn-logout btn-logout-${tone}${block ? " btn-logout-block" : ""}`}
      type="button"
      onClick={signOut}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M10 7V5a2 2 0 0 1 2-2h7v18h-7a2 2 0 0 1-2-2v-2" />
        <path d="M15 12H3" />
        <path d="m6 9-3 3 3 3" />
      </svg>
      {children}
    </button>
  );
}

export function PublicHeader() {
  const { user } = useJobex();
  return (
    <header className="site-header">
      <div className="wrap">
        <Logo />
        <nav className="nav" aria-label="Marketplace">
          <NavLink to="/talent">Find talent</NavLink>
          <NavLink to="/projects">Browse projects</NavLink>
          <NavLink to="/how-it-works">How it works</NavLink>
        </nav>
        <div className="header-actions">
          <NavLink className="header-link" to="/search">Search</NavLink>
          {user ? <NavLink className="header-link" to={user.role === "freelancer" ? "/freelancer" : "/client"}>{user.name}</NavLink> : <NavLink className="header-link" to="/sign-in">Sign in</NavLink>}
          {user ? <SignOutButton /> : null}
          <NavLink className="btn btn-primary" to="/client/post">Post a project</NavLink>
        </div>
      </div>
    </header>
  );
}

export function PublicFooter() {
  const { lang, toggleLang } = useJobex();
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div>
          <Logo stacked />
          <p style={{ marginTop: 16, maxWidth: 280 }}>A freelance marketplace for independent professionals and the clients who hire them.</p>
        </div>
        <div>
          <h3>Marketplace</h3>
          <Link to="/talent">Find talent</Link>
          <Link to="/projects">Browse projects</Link>
          <Link to="/categories">Popular categories</Link>
        </div>
        <div>
          <h3>About JOBEX</h3>
          <Link to="/about">About JOBEX</Link>
          <Link to="/how-it-works">How it works</Link>
          <Link to="/trust">Trust & safety</Link>
        </div>
        <div>
          <h3>Support</h3>
          <Link to="/help">Help center</Link>
          <Link to="/contact">Contact support</Link>
          <Link to="/terms">Terms of service</Link>
          <Link to="/privacy">Privacy policy</Link>
        </div>
        <div>
          <h3>Social</h3>
          <a href="https://www.linkedin.com" target="_blank" rel="noreferrer">LinkedIn</a>
          <a href="https://www.instagram.com" target="_blank" rel="noreferrer">Instagram</a>
          <a href="https://x.com" target="_blank" rel="noreferrer">X</a>
        </div>
      </div>
      <div className="wrap legal">
        <span>© JOBEX</span>
        <span>Language {lang === "ar" ? "Arabic" : "English"}</span>
        <button className="lang" type="button" onClick={toggleLang}>{lang === "ar" ? "English" : "العربية"}</button>
      </div>
    </footer>
  );
}

export function PublicShell({ children }) {
  return (
    <>
      <PublicHeader />
      <main>{children}</main>
      <PublicFooter />
    </>
  );
}

export function Page({ title, lead, children }) {
  return (
    <PublicShell>
      <div className="wrap page-head">
        <h1>{title}</h1>
        {lead ? <p className="section-lead">{lead}</p> : null}
      </div>
      <div className="wrap section" style={{ paddingTop: 24 }}>{children}</div>
    </PublicShell>
  );
}

const clientNav = [
  ["/client", "Dashboard"],
  ["/client/projects", "My projects"],
  ["/client/post", "Post a project"],
  ["/client/proposals", "Proposals"],
  ["/client/saved", "Saved freelancers"],
  ["/client/contracts", "Contracts"],
  ["/client/payments", "Payments"],
  ["/notifications", "Notifications"],
  ["/settings", "Settings"]
];

const freelancerNav = [
  ["/freelancer", "Dashboard"],
  ["/freelancer/recommended", "Recommended"],
  ["/freelancer/proposals", "Proposals"],
  ["/freelancer/invitations", "Invitations"],
  ["/freelancer/saved", "Saved projects"],
  ["/freelancer/portfolio", "Portfolio"],
  ["/freelancer/contracts", "Contracts"],
  ["/freelancer/earnings", "Earnings"],
  ["/notifications", "Notifications"],
  ["/settings", "Settings"]
];

export function Workspace({ role = "client", title, lead, children }) {
  const { user } = useJobex();
  const items = role === "freelancer" ? freelancerNav : clientNav;
  return (
    <div className="app-shell">
      <aside className="side">
        <Logo />
        <nav>
          {items.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === "/client" || to === "/freelancer"}>{label}</NavLink>
          ))}
        </nav>
        <div style={{ marginTop: "auto" }} className="stack">
          <span className="small">{user ? user.name : "Guest workspace"}</span>
          {user ? <SignOutButton tone="dark" block /> : <Link to="/sign-in">Sign in</Link>}
        </div>
      </aside>
      <div className="app-main">
        <p className="kicker">{role === "freelancer" ? "Freelancer workspace" : "Client workspace"}</p>
        <h1 style={{ fontSize: 36, margin: "8px 0" }}>{title}</h1>
        {lead ? <p className="muted" style={{ marginBottom: 24 }}>{lead}</p> : <div style={{ height: 16 }} />}
        {children}
      </div>
    </div>
  );
}

export function Avatar({ name }) {
  const initials = name.split(" ").map((p) => p[0]).slice(0, 2).join("");
  return <span className="avatar" aria-hidden="true">{initials}</span>;
}

export function Stars({ rating, reviews }) {
  return <p className="stars">★ {rating} · {reviews} reviews</p>;
}
