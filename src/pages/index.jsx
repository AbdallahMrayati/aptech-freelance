import { useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { briefSteps, categories, clientProjects, freelancers, map, messages, onboardingSteps, projects } from "../data";
import { Avatar, Logo, Page, PublicShell, Stars, Workspace, useJobex } from "../shared/ui";

function categoryName(id) {
  return categories.find((c) => c.id === id)?.name || id;
}

function person(id) {
  return freelancers.find((f) => f.id === id) || freelancers[1];
}

function brief(id) {
  return projects.find((p) => p.id === id) || projects[1];
}

export function Home() {
  return (
    <PublicShell>
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <p className="kicker">Freelance marketplace</p>
            <h1>Hire freelance talent or find your next project</h1>
            <p className="lede">A clear brief, a short list of people, and payment that moves only when the work does.</p>
            <form className="hero-search" action="/search" method="get">
              <label className="skip" htmlFor="q">Search</label>
              <input id="q" name="q" placeholder="Search by skill, role, or keyword" />
              <button className="btn btn-primary" type="submit">Search</button>
            </form>
            <div className="chips" style={{ marginTop: 16 }}>
              {categories.slice(0, 4).map((c) => <Link key={c.id} className="chip" to={`/categories/${c.id}`}>{c.name}</Link>)}
            </div>
          </div>
          <aside className="open-card">
            <p className="label">Open projects</p>
            {projects.slice(0, 3).map((p) => (
              <Link key={p.id} to={`/projects/${p.id}`}>
                <strong>{p.title}</strong>
                <span>{p.budget} · {p.status}</span>
              </Link>
            ))}
            <Link className="btn btn-text" to="/projects">Browse projects</Link>
          </aside>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>Popular categories</h2>
          <p className="section-lead">Browse the services clients hire for most often.</p>
          <div className="cat-grid">
            {categories.map((c) => (
              <Link key={c.id} className="cat-card" to={`/categories/${c.id}`}>
                <span className="index">{c.index} /</span>
                <strong>{c.name}</strong>
                <span className="muted">{c.blurb}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <h2>Featured freelancers</h2>
          <p className="section-lead">Explore profiles, compare skills, and find someone who fits your brief.</p>
          <div className="talent-grid">
            {freelancers.slice(0, 3).map((f) => (
              <article key={f.id} className="person-card">
                <div className="person">
                  <Avatar name={f.name} />
                  <div>
                    <strong>{f.name}</strong>
                    <p className="muted small">{f.role}</p>
                  </div>
                </div>
                <Stars rating={f.rating} reviews={f.reviews} />
                <div className="chips">{f.skills.map((s) => <span key={s} className="chip">{s}</span>)}</div>
                <Link to={`/talent/${f.id}`}>View profile</Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <h2>How JOBEX works</h2>
          <p className="section-lead">Start with the path that fits what you want to do today.</p>
          <div className="split">
            <article className="card">
              <p className="label">For clients</p>
              <h3 style={{ fontSize: 28, margin: "8px 0 16px" }}>Hire for a project</h3>
              <p><strong>01 Write a brief</strong><br /><span className="muted">Describe the work, budget, and timing.</span></p>
              <p style={{ marginTop: 12 }}><strong>02 Compare proposals</strong><br /><span className="muted">Review profiles and choose the best fit.</span></p>
              <p style={{ marginTop: 12 }}><strong>03 Work in milestones</strong><br /><span className="muted">Review deliverables and approve payments.</span></p>
              <Link className="btn btn-primary" to="/client/post" style={{ marginTop: 20 }}>Post a project</Link>
            </article>
            <article className="card">
              <p className="label">For freelancers</p>
              <h3 style={{ fontSize: 28, margin: "8px 0 16px" }}>Find your next project</h3>
              <p><strong>01 Build your profile</strong><br /><span className="muted">Show skills, work samples, and availability.</span></p>
              <p style={{ marginTop: 12 }}><strong>02 Apply to a project</strong><br /><span className="muted">Explain your approach and pricing.</span></p>
              <p style={{ marginTop: 12 }}><strong>03 Deliver and get reviewed</strong><br /><span className="muted">Share work, close the project, and request feedback.</span></p>
              <Link className="btn btn-secondary" to="/create-account" style={{ marginTop: 20 }}>Create a freelancer profile</Link>
            </article>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <h2>Featured projects</h2>
          <p className="section-lead">Scan the scope and budget before opening a brief.</p>
          <div className="project-grid">
            {projects.slice(0, 3).map((p) => (
              <Link key={p.id} className="project-card" to={`/projects/${p.id}`}>
                <span className="small muted">{categoryName(p.category)} · {p.status}</span>
                <strong>{p.title}</strong>
                <span>{p.budget}</span>
                <span className="muted">{p.summary}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <h2>Why choose JOBEX</h2>
          <p className="section-lead">Clear scope, fair terms and visible progress.</p>
          <div className="why-grid">
            {[
              ["One brief", "Title, budget, skills, and deliverables stay in one place."],
              ["Milestones", "The first payment starts the work. The rest waits for review."],
              ["Two languages", "English and Arabic, with navigation mirrored and the logo left as drawn."],
              ["One amber action", "Each screen keeps a single primary action."]
            ].map(([title, text]) => (
              <article key={title} className="card"><h3>{title}</h3><p className="muted" style={{ marginTop: 8 }}>{text}</p></article>
            ))}
          </div>
          <div className="cta-band" style={{ marginTop: 28 }}>
            <div>
              <h2>Ready to get started?</h2>
              <p className="muted" style={{ color: "var(--mist)", marginTop: 8 }}>Post a brief or create a freelancer profile.</p>
            </div>
            <div className="row">
              <Link className="btn btn-primary" to="/client/post">Post a project</Link>
              <Link className="btn btn-secondary" to="/sign-in">Sign in</Link>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}

export function Talent() {
  const [params, setParams] = useSearchParams();
  const q = (params.get("q") || "").toLowerCase();
  const category = params.get("category") || "";
  const availability = params.get("availability") || "";
  const list = freelancers.filter((f) => {
    const hay = `${f.name} ${f.role} ${f.skills.join(" ")}`.toLowerCase();
    if (q && !hay.includes(q)) return false;
    if (category && f.category !== category) return false;
    if (availability === "now" && f.availability !== "Available now") return false;
    return true;
  });
  function update(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next);
  }
  return (
    <Page title="Find talent" lead="Filter by skill, availability, and the kind of work.">
      <div className="layout">
        <form className="filters" onSubmit={(e) => e.preventDefault()}>
          <label className="field">
            <span>Search</span>
            <input className="search" value={params.get("q") || ""} placeholder="Search by skill or name" onChange={(e) => update("q", e.target.value)} />
          </label>
          <div className="card filter-card">
            <h3>Category</h3>
            {categories.map((c) => (
              <label key={c.id} className="check"><input type="radio" name="category" checked={category === c.id} onChange={() => update("category", c.id)} />{c.name}</label>
            ))}
            <button className="btn btn-text" type="button" onClick={() => update("category", "")}>Clear</button>
          </div>
          <div className="card filter-card">
            <h3>Availability</h3>
            <label className="check"><input type="checkbox" checked={availability === "now"} onChange={(e) => update("availability", e.target.checked ? "now" : "")} />Available now</label>
          </div>
        </form>
        <div>
          <p className="muted" style={{ marginBottom: 12 }}>{list.length} freelancer{list.length === 1 ? "" : "s"}</p>
          <div className="stack">
            {list.map((f) => <PersonRow key={f.id} f={f} />)}
            {list.length === 0 ? <Empty title="No freelancers match these filters" action="/talent" actionLabel="Clear filters" /> : null}
          </div>
        </div>
      </div>
    </Page>
  );
}

function PersonRow({ f }) {
  const { saved, toggleSave } = useJobex();
  const on = saved.people.includes(f.id);
  return (
    <article className="card spread">
      <div className="person">
        <Avatar name={f.name} />
        <div>
          <strong>{f.name}</strong>
          <p className="muted">{f.role} · {f.city}</p>
          <Stars rating={f.rating} reviews={f.reviews} />
          <p className="status"><i className={`dot ${f.availability === "Available now" ? "success" : "amber"}`} />{f.availability} · ${f.rate}/hr</p>
          <div className="chips" style={{ marginTop: 8 }}>{f.skills.map((s) => <span key={s} className="chip">{s}</span>)}</div>
        </div>
      </div>
      <div className="stack">
        <Link className="btn btn-secondary" to={`/talent/${f.id}`}>View profile</Link>
        <button className="btn btn-text" type="button" onClick={() => toggleSave("people", f.id)}>{on ? "Saved" : "Save"}</button>
      </div>
    </article>
  );
}

export function Profile() {
  const { id } = useParams();
  const f = person(id);
  const { toggleSave, saved } = useJobex();
  return (
    <Page title={f.name} lead={`${f.role} · ${f.city}`}>
      <div className="split">
        <article className="card stack-lg">
          <div className="person">
            <Avatar name={f.name} />
            <div>
              <Stars rating={f.rating} reviews={f.reviews} />
              <p className="status"><i className="dot success" />{f.availability}</p>
            </div>
          </div>
          <p>{f.summary}</p>
          <div className="chips">{f.skills.map((s) => <span key={s} className="chip">{s}</span>)}</div>
          <p className="muted">${f.rate}/hr · {categoryName(f.category)}</p>
        </article>
        <aside className="card stack">
          <p className="label">Next step</p>
          <Link className="btn btn-primary" to={`/client/invite?freelancer=${f.id}`}>Invite to a project</Link>
          <button className="btn btn-secondary" type="button" onClick={() => toggleSave("people", f.id)}>{saved.people.includes(f.id) ? "Saved" : "Save freelancer"}</button>
          <Link to="/client/talent">Compare freelancers</Link>
        </aside>
      </div>
    </Page>
  );
}

export function Projects() {
  const [params, setParams] = useSearchParams();
  const category = params.get("category") || "";
  const list = projects.filter((p) => !category || p.category === category);
  return (
    <Page title="Browse projects" lead="Open briefs, with budget and timing on the card.">
      <div className="chips" style={{ marginBottom: 16 }}>
        <button className="chip" type="button" onClick={() => setParams({})}>All</button>
        {categories.map((c) => (
          <button key={c.id} className="chip" type="button" onClick={() => setParams({ category: c.id })}>{c.name}</button>
        ))}
      </div>
      <div className="project-grid">
        {list.map((p) => (
          <Link key={p.id} className="project-card" to={`/projects/${p.id}`}>
            <span className="small muted">{categoryName(p.category)} · {p.status}</span>
            <strong>{p.title}</strong>
            <span>{p.budget} · {p.timing} · {p.place}</span>
            <span className="muted">{p.summary}</span>
          </Link>
        ))}
      </div>
    </Page>
  );
}

export function ProjectDetail() {
  const { id } = useParams();
  const p = brief(id);
  const { saved, toggleSave } = useJobex();
  return (
    <Page title={p.title} lead={`${categoryName(p.category)} · ${p.client}`}>
      <div className="split">
        <article className="card stack">
          <p className="status"><i className="dot success" />{p.status}</p>
          <p>{p.summary}</p>
          <p><strong>{p.budget}</strong> · {p.timing} · {p.place}</p>
          <div className="chips">{p.skills.map((s) => <span key={s} className="chip">{s}</span>)}</div>
        </article>
        <aside className="card stack">
          <Link className="btn btn-primary" to={`/freelancer/proposals/new?project=${p.id}`}>Submit a proposal</Link>
          <button className="btn btn-secondary" type="button" onClick={() => toggleSave("projects", p.id)}>{saved.projects.includes(p.id) ? "Saved" : "Save project"}</button>
        </aside>
      </div>
    </Page>
  );
}

export function Categories() {
  return (
    <Page title="Service categories" lead="Eight services. The same order as the homepage.">
      <div className="cat-grid">
        {categories.map((c) => (
          <Link key={c.id} className="cat-card" to={`/categories/${c.id}`}>
            <span className="index">{c.index} /</span>
            <strong>{c.name}</strong>
            <span className="muted">{c.blurb}</span>
          </Link>
        ))}
      </div>
    </Page>
  );
}

export function Category() {
  const { id } = useParams();
  const c = categories.find((item) => item.id === id) || categories[1];
  const people = freelancers.filter((f) => f.category === c.id);
  const briefs = projects.filter((p) => p.category === c.id);
  return (
    <Page title={c.name} lead={c.blurb}>
      <h2 style={{ fontSize: 22, marginBottom: 12 }}>Freelancers</h2>
      <div className="stack">{people.length ? people.map((f) => <PersonRow key={f.id} f={f} />) : <p className="muted">No featured freelancers in this category yet.</p>}</div>
      <h2 style={{ fontSize: 22, margin: "28px 0 12px" }}>Open projects</h2>
      <div className="project-grid">
        {briefs.map((p) => (
          <Link key={p.id} className="project-card" to={`/projects/${p.id}`}><strong>{p.title}</strong><span>{p.budget}</span></Link>
        ))}
      </div>
    </Page>
  );
}

export function SearchPage() {
  const [params] = useSearchParams();
  const q = (params.get("q") || "").trim();
  const people = freelancers.filter((f) => `${f.name} ${f.skills.join(" ")}`.toLowerCase().includes(q.toLowerCase()));
  const briefs = projects.filter((p) => `${p.title} ${p.summary}`.toLowerCase().includes(q.toLowerCase()));
  if (!q || (people.length === 0 && briefs.length === 0)) {
    return <StateView code="empty-search" query={q} />;
  }
  return (
    <Page title={`Results for “${q}”`} lead="People and open projects.">
      <div className="stack">{people.map((f) => <PersonRow key={f.id} f={f} />)}</div>
      <div className="project-grid" style={{ marginTop: 16 }}>
        {briefs.map((p) => <Link key={p.id} className="project-card" to={`/projects/${p.id}`}><strong>{p.title}</strong><span>{p.budget}</span></Link>)}
      </div>
    </Page>
  );
}

export function Article({ title, lead, children }) {
  return <Page title={title} lead={lead}><article className="card stack" style={{ maxWidth: 760 }}>{children}</article></Page>;
}

export function How() {
  return (
    <Article title="How JOBEX works" lead="Clients hire in milestones. Freelancers apply with a clear price.">
      <p>Clients write a brief, compare proposals, and release payment after each delivery.</p>
      <p>Freelancers build a profile, apply with an approach and a price, then deliver and request a review.</p>
      <Link className="btn btn-primary" to="/client/post">Post a project</Link>
    </Article>
  );
}

export function About() {
  return <Article title="About JOBEX" lead="A freelance marketplace for independent professionals and the clients who hire them."><p>JOBEX keeps a brief, a proposal, and a milestone on one timeline. The interface uses one amber action per screen.</p></Article>;
}
export function Trust() {
  return <Article title="Trust & safety" lead="Identity, contracts, and a resolution path."><p>Payments stay with the milestone until the client reviews the work. Disputes open in the resolution center, with the contract attached.</p><Link to="/resolution">Open the resolution center</Link></Article>;
}
export function Help() {
  return (
    <Page title="Help center" lead="Short articles for the questions that come up mid-project.">
      <div className="split">
        {[["Milestones", "How the first payment starts the work.", "/help/milestones"], ["Proposals", "What a client compares.", "/client/proposals"], ["Payments", "When a release moves.", "/client/payments"], ["Account", "Password, identity, and language.", "/settings"]].map(([t, d, to]) => (
          <Link key={t} className="card" to={to}><h3>{t}</h3><p className="muted" style={{ marginTop: 8 }}>{d}</p></Link>
        ))}
      </div>
    </Page>
  );
}
export function HelpArticle() {
  return <Article title="How milestones work" lead="Fund the first milestone. Review the work. Then release the next one."><p>A $1,000 contract with a 25% first milestone asks for $250 up front. The rest stays unreleased until you review the delivery.</p></Article>;
}
export function Contact() {
  const [sent, setSent] = useState(false);
  return (
    <Page title="Contact us" lead="A note about a project, a payment, or an account.">
      {sent ? <div className="card"><h2>Message sent</h2><p className="muted">We will reply to the email you entered.</p></div> : (
        <form className="card stack" style={{ maxWidth: 560 }} onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
          <label className="field"><span>Name</span><input className="control" required /></label>
          <label className="field"><span>Email</span><input className="control" type="email" required /></label>
          <label className="field"><span>Message</span><textarea className="control" required minLength={12} /></label>
          <button className="btn btn-primary" type="submit">Send</button>
        </form>
      )}
    </Page>
  );
}
export function Terms() {
  return <Article title="Terms of service" lead="The contract between a client, a freelancer, and JOBEX."><p>A project starts when the client funds the first milestone. Work is reviewed before each later release. Accounts can be closed from settings.</p></Article>;
}
export function Privacy() {
  return <Article title="Privacy policy" lead="What the account stores, and what stays private."><p>Your name, email, and payment method stay on the account. Public profile fields are the ones you mark as public.</p><Link to="/settings/privacy">Privacy settings</Link></Article>;
}
export function Pricing() {
  return (
    <Page title="Pricing" lead="Clients pay the contract. JOBEX takes a fee when a milestone is released.">
      <div className="split">
        <article className="card"><h3>Clients</h3><p style={{ margin: "12px 0" }}>Fund milestones as the work moves. The first milestone is 25% of the contract.</p><Link className="btn btn-primary" to="/client/post">Post a project</Link></article>
        <article className="card"><h3>Freelancers</h3><p style={{ margin: "12px 0" }}>Set an hourly rate on the profile, and a fixed price on each proposal.</p><Link className="btn btn-secondary" to="/create-account">Create a profile</Link></article>
      </div>
    </Page>
  );
}

export function SignIn() {
  const nav = useNavigate();
  const { signIn } = useJobex();
  const [error, setError] = useState("");
  function submit(e) {
    e.preventDefault();
    const data = new FormData(e.target);
    const email = String(data.get("email") || "");
    const password = String(data.get("password") || "");
    if (!email.includes("@") || password.length < 6) {
      setError("Enter a valid email and a password of at least 6 characters.");
      return;
    }
    const role = email.includes("free") ? "freelancer" : "client";
    signIn({ name: email.split("@")[0], email, role });
    nav(role === "freelancer" ? "/freelancer" : "/client");
  }
  return (
    <div className="auth">
      <form className="card auth-card stack" onSubmit={submit}>
        <Logo />
        <h1>Sign in</h1>
        <p className="muted">Use your work email. Include “free” in the email to open the freelancer workspace.</p>
        <label className="field"><span>Email</span><input className={`control ${error ? "is-error" : ""}`} name="email" type="email" placeholder="you@studio.com" /></label>
        <label className="field"><span>Password</span><input className={`control ${error ? "is-error" : ""}`} name="password" type="password" /></label>
        {error ? <p className="field-error">{error}</p> : null}
        <button className="btn btn-primary" type="submit">Sign in</button>
        <div className="spread"><Link to="/forgot-password">Forgot password</Link><Link to="/create-account">Create account</Link></div>
      </form>
    </div>
  );
}

export function CreateAccount() {
  const nav = useNavigate();
  const { signIn } = useJobex();
  const [role, setRole] = useState("client");
  function submit(e) {
    e.preventDefault();
    const data = new FormData(e.target);
    signIn({ name: data.get("name"), email: data.get("email"), role });
    nav("/verify-email");
  }
  return (
    <div className="auth">
      <form className="card auth-card stack" onSubmit={submit}>
        <Logo />
        <h1>Create account</h1>
        <div className="role-switch">
          <button type="button" className={role === "client" ? "active" : ""} onClick={() => setRole("client")}>Client</button>
          <button type="button" className={role === "freelancer" ? "active" : ""} onClick={() => setRole("freelancer")}>Freelancer</button>
        </div>
        <label className="field"><span>Name</span><input className="control" name="name" required placeholder="Maya Haddad" /></label>
        <label className="field"><span>Email</span><input className="control" name="email" type="email" required /></label>
        <label className="field"><span>Password</span><input className="control" name="password" type="password" minLength={6} required /></label>
        <button className="btn btn-primary" type="submit">Create account</button>
        <Link to="/sign-in">Already have an account</Link>
      </form>
    </div>
  );
}

export function VerifyEmail() {
  return (
    <div className="auth">
      <div className="card auth-card stack">
        <Logo />
        <h1>Check your email</h1>
        <p className="muted">We sent a verification link. The account stays pending until you open it.</p>
        <Link className="btn btn-primary" to="/welcome">I verified my email</Link>
      </div>
    </div>
  );
}

export function Forgot() {
  const [sent, setSent] = useState(false);
  return (
    <div className="auth">
      <form className="card auth-card stack" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
        <Logo /><h1>Forgot password</h1>
        {sent ? <p>Reset link sent. <Link to="/reset-password">Continue</Link></p> : <>
          <label className="field"><span>Email</span><input className="control" type="email" required /></label>
          <button className="btn btn-primary" type="submit">Send reset link</button>
        </>}
      </form>
    </div>
  );
}

export function Reset() {
  const nav = useNavigate();
  return (
    <div className="auth">
      <form className="card auth-card stack" onSubmit={(e) => { e.preventDefault(); nav("/sign-in"); }}>
        <Logo /><h1>Reset password</h1>
        <label className="field"><span>New password</span><input className="control" type="password" minLength={6} required /></label>
        <label className="field"><span>Confirm password</span><input className="control" type="password" minLength={6} required /></label>
        <button className="btn btn-primary" type="submit">Update password</button>
      </form>
    </div>
  );
}

export function ClientOnboarding() {
  const nav = useNavigate();
  return (
    <div className="auth">
      <form className="card auth-card stack" onSubmit={(e) => { e.preventDefault(); nav("/welcome"); }}>
        <p className="kicker">Client onboarding</p>
        <h1>Tell us who is hiring</h1>
        <label className="field"><span>Company</span><input className="control" required placeholder="Northline" /></label>
        <label className="field"><span>What do you need first?</span>
          <select className="control" defaultValue="design">{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        </label>
        <button className="btn btn-primary" type="submit">Continue</button>
      </form>
    </div>
  );
}

export function FreelancerOnboarding() {
  const { step = "1" } = useParams();
  const index = Math.min(8, Math.max(1, Number(step) || 1));
  const nav = useNavigate();
  const title = onboardingSteps[index - 1];
  return (
    <div className="auth">
      <form className="card auth-card stack" onSubmit={(e) => { e.preventDefault(); nav(index === 8 ? "/welcome" : `/onboarding/freelancer/${index + 1}`); }}>
        <p className="kicker">Freelancer onboarding {String(index).padStart(2, "0")}</p>
        <h1>{title}</h1>
        <div className="progress" aria-hidden="true"><span style={{ width: `${index / 8 * 100}%` }} /></div>
        {index === 8 ? (
          <div className="card" style={{ background: "var(--paper)" }}>
            <strong>Maya Haddad</strong>
            <p className="muted">Product designer · Available now</p>
            <div className="chips" style={{ marginTop: 8 }}><span className="chip">Figma</span><span className="chip">Branding</span></div>
          </div>
        ) : (
          <label className="field"><span>{title}</span><input className="control" required placeholder={title} /></label>
        )}
        <button className="btn btn-primary" type="submit">{index === 8 ? "Finish" : "Continue"}</button>
      </form>
    </div>
  );
}

export function Welcome() {
  const { user } = useJobex();
  const role = user?.role || "client";
  return (
    <div className="auth">
      <div className="card auth-card stack">
        <Logo />
        <h1>Welcome</h1>
        <p className="muted">The account is ready. {role === "freelancer" ? "Your profile can take proposals." : "You can post the first brief."}</p>
        <Link className="btn btn-primary" to={role === "freelancer" ? "/freelancer" : "/client"}>{role === "freelancer" ? "Open freelancer dashboard" : "Open client dashboard"}</Link>
      </div>
    </div>
  );
}

export function ClientHome() {
  return (
    <Workspace title="Dashboard" lead="Three active projects across the workspace.">
      <div className="split">
        <article className="card-dark">
          <p className="label">Project overview</p>
          <p className="stat">03</p>
          <p>across your workspace</p>
          {clientProjects.map((p) => (
            <div key={p.name} className="list-row"><span>{p.name}</span><span className="status"><i className={`dot ${p.tone}`} />{p.status}</span></div>
          ))}
        </article>
        <article className="card stack">
          <h3>Next action</h3>
          <p className="muted">Review Maya’s proposal for the fintech identity, or post a new brief.</p>
          <Link className="btn btn-primary" to="/client/proposals/maya">Review proposal</Link>
          <Link className="btn btn-secondary" to="/client/post">Post a project</Link>
        </article>
      </div>
    </Workspace>
  );
}

export function PostProject() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ title: "Shopify storefront redesign", category: "web", description: "Refresh product pages and simplify checkout for a specialty store.", skills: "Shopify, Liquid", deliverables: "Theme, product templates, checkout notes", budget: "1000", timeline: "3 weeks" });
  const milestone = Math.round(Number(form.budget || 0) * 0.25);
  function set(key, value) { setForm((f) => ({ ...f, [key]: value })); }
  return (
    <Workspace title="Post a project" lead="Seven steps. One primary action.">
      <div className="steps">{briefSteps.map((name, i) => <span key={name} className={`step-pill ${i === step ? "active" : ""}`}>{String(i + 1).padStart(2, "0")} {name}</span>)}</div>
      <form className="card stack" style={{ maxWidth: 680 }} onSubmit={(e) => { e.preventDefault(); setStep((s) => Math.min(6, s + 1)); }}>
        {step === 0 && <>
          <label className="field"><span>Project title</span><input className="control" value={form.title} onChange={(e) => set("title", e.target.value)} /></label>
          <label className="field"><span>Project category</span>
            <select className="control" value={form.category} onChange={(e) => set("category", e.target.value)}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          </label>
        </>}
        {step === 1 && <label className="field"><span>Project brief</span><textarea className="control" value={form.description} onChange={(e) => set("description", e.target.value)} /></label>}
        {step === 2 && <label className="field"><span>Required skills</span><input className="control" value={form.skills} onChange={(e) => set("skills", e.target.value)} /></label>}
        {step === 3 && <label className="field"><span>Deliverables</span><textarea className="control" value={form.deliverables} onChange={(e) => set("deliverables", e.target.value)} /></label>}
        {step === 4 && <label className="field"><span>Budget (USD)</span><input className="control" type="number" min="100" value={form.budget} onChange={(e) => set("budget", e.target.value)} /></label>}
        {step === 5 && <label className="field"><span>Timeline</span><input className="control" value={form.timeline} onChange={(e) => set("timeline", e.target.value)} /></label>}
        {step === 6 && (
          <div className="stack">
            <h3>Review & confirm</h3>
            <p><strong>{form.title}</strong></p>
            <p className="muted">{form.description}</p>
            <p>Contract total ${Number(form.budget).toLocaleString()}</p>
            <p>First milestone ${milestone.toLocaleString()} (25%)</p>
            <p>Fund ${milestone.toLocaleString()} for the first milestone now. Review work before releasing payment.</p>
            <Link className="btn btn-primary" to="/states/published">Publish project</Link>
          </div>
        )}
        {step < 6 ? <div className="row"><button className="btn btn-primary" type="submit">Continue</button>{step > 0 ? <button className="btn btn-text" type="button" onClick={() => setStep((s) => s - 1)}>Back</button> : null}</div> : null}
      </form>
    </Workspace>
  );
}

export function MyProjects() {
  return (
    <Workspace title="My projects" lead="Briefs you published.">
      <div className="stack">
        {projects.map((p) => (
          <Link key={p.id} className="card spread" to={`/client/projects/${p.id}`}>
            <div><strong>{p.title}</strong><p className="muted">{p.status} · {p.budget}</p></div>
            <span>Manage</span>
          </Link>
        ))}
      </div>
    </Workspace>
  );
}

export function ManageProject() {
  const { id } = useParams();
  const p = brief(id);
  return (
    <Workspace title="Manage project" lead={p.title}>
      <div className="split">
        <article className="card stack">
          <p>{p.summary}</p>
          <p>{p.budget} · {p.timing}</p>
          <Link to={`/client/projects/${p.id}`}>Edit project</Link>
        </article>
        <article className="card stack">
          <h3>Proposals</h3>
          <p className="muted">2 received. Compare them before you hire.</p>
          <Link className="btn btn-primary" to="/client/compare">Compare proposals</Link>
          <Link to={`/work/${p.id}`}>Open workspace</Link>
        </article>
      </div>
    </Workspace>
  );
}

export function Proposals() {
  return (
    <Workspace title="Received proposals" lead="Review the approach, the price, and the profile together.">
      <table className="table">
        <thead><tr><th>Freelancer</th><th>Project</th><th>Price</th><th></th></tr></thead>
        <tbody>
          <tr><td>Maya Haddad</td><td>Brand identity for a fintech app</td><td>$4,200</td><td><Link to="/client/proposals/maya">View</Link></td></tr>
          <tr><td>Omar Nasser</td><td>Shopify storefront redesign</td><td>$1,000</td><td><Link to="/client/proposals/omar">View</Link></td></tr>
        </tbody>
      </table>
    </Workspace>
  );
}

export function ProposalDetail() {
  const { id } = useParams();
  const f = person(id);
  return (
    <Workspace title="Proposal details" lead={f.name}>
      <article className="card stack" style={{ maxWidth: 680 }}>
        <p>{f.summary}</p>
        <p><strong>$4,200</strong> · 2 weeks</p>
        <p className="muted">First milestone 25%. You review the work before the next release.</p>
        <div className="row">
          <Link className="btn btn-primary" to={`/client/hire?freelancer=${f.id}`}>Hire</Link>
          <Link className="btn btn-secondary" to="/client/compare">Compare</Link>
        </div>
      </article>
    </Workspace>
  );
}

export function Compare() {
  return (
    <Workspace title="Compare proposals" lead="Price, timing, and the first milestone, side by side.">
      <div className="split">
        {[{ name: "Maya Haddad", price: "$4,200", time: "2 weeks" }, { name: "Amira Haddad", price: "$4,800", time: "3 weeks" }].map((p) => (
          <article key={p.name} className="card stack">
            <h3>{p.name}</h3>
            <p>{p.price} · {p.time}</p>
            <p className="muted">Identity system, app icon, and a short usage note.</p>
            <Link className="btn btn-primary" to="/client/hire">Hire {p.name.split(" ")[0]}</Link>
          </article>
        ))}
      </div>
    </Workspace>
  );
}

export function CompareTalent() {
  const { saved } = useJobex();
  const list = freelancers.filter((f) => saved.people.includes(f.id));
  const rows = list.length ? list : freelancers.slice(0, 2);
  return (
    <Workspace title="Compare freelancers" lead="Saved people, or the two featured designers if the shortlist is empty.">
      <div className="talent-grid">
        {rows.map((f) => (
          <article key={f.id} className="card">
            <strong>{f.name}</strong>
            <p className="muted">{f.role}</p>
            <p>${f.rate}/hr · ★ {f.rating}</p>
            <div className="chips" style={{ marginTop: 8 }}>{f.skills.map((s) => <span key={s} className="chip">{s}</span>)}</div>
          </article>
        ))}
      </div>
    </Workspace>
  );
}

export function SavedTalent() {
  const { saved } = useJobex();
  const list = freelancers.filter((f) => saved.people.includes(f.id));
  return (
    <Workspace title="Saved freelancers" lead="People you marked while browsing.">
      {list.length === 0 ? <Empty title="No saved freelancers" text="Save a profile from Find talent." action="/talent" actionLabel="Find talent" /> : <div className="stack">{list.map((f) => <PersonRow key={f.id} f={f} />)}</div>}
    </Workspace>
  );
}

export function Invite() {
  const [params] = useSearchParams();
  const f = person(params.get("freelancer") || "maya");
  const [sent, setSent] = useState(false);
  return (
    <Workspace title="Invite freelancer" lead={f.name}>
      {sent ? <div className="card"><h3>Invitation sent</h3><p className="muted">They can accept it from Project invitations.</p></div> : (
        <form className="card stack" style={{ maxWidth: 640 }} onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
          <label className="field"><span>Project</span>
            <select className="control">{projects.map((p) => <option key={p.id}>{p.title}</option>)}</select>
          </label>
          <label className="field"><span>Note</span><textarea className="control" defaultValue="We would like you to look at this brief." /></label>
          <button className="btn btn-primary" type="submit">Send invitation</button>
        </form>
      )}
    </Workspace>
  );
}

export function Hire() {
  const [params] = useSearchParams();
  const f = person(params.get("freelancer") || "maya");
  return (
    <Workspace title="Hire freelancer" lead={`Offer the contract to ${f.name}.`}>
      <article className="card stack" style={{ maxWidth: 640 }}>
        <p>Contract total <strong>$1,000</strong></p>
        <p>First milestone <strong>$250</strong> (25%)</p>
        <p>Fund $250 for the first milestone now. Review work before releasing payment.</p>
        <Link className="btn btn-primary" to="/states/hired">Confirm hire</Link>
      </article>
    </Workspace>
  );
}

export function Contracts({ role = "client" }) {
  return (
    <Workspace role={role} title={role === "client" ? "Client contracts" : "My contracts"} lead="Active agreements and the milestone that is funded.">
      <table className="table">
        <thead><tr><th>Project</th><th>With</th><th>Funded</th><th></th></tr></thead>
        <tbody>
          <tr><td>Shopify storefront redesign</td><td>Omar Nasser</td><td>$250 of $1,000</td><td><Link to="/work/shopify-redesign/contract">Contract</Link></td></tr>
          <tr><td>Brand identity for a fintech app</td><td>Maya Haddad</td><td>Not funded</td><td><Link to="/client/hire">Fund</Link></td></tr>
        </tbody>
      </table>
    </Workspace>
  );
}

export function Payments() {
  return (
    <Workspace title="Client payments" lead="Releases follow a reviewed delivery.">
      <table className="table">
        <thead><tr><th>Milestone</th><th>Amount</th><th>Status</th></tr></thead>
        <tbody>
          <tr><td>Storefront — first milestone</td><td>$250</td><td>Funded</td></tr>
          <tr><td>Storefront — final</td><td>$750</td><td>Waiting for review</td></tr>
        </tbody>
      </table>
      <Link to="/client/invoices/1008">View invoice 1008</Link>
    </Workspace>
  );
}

export function Invoice() {
  return (
    <Workspace title="Invoice 1008" lead="Shopify storefront redesign · first milestone">
      <article className="card" style={{ maxWidth: 560 }}>
        <div className="spread"><span>Milestone 1</span><strong>$250</strong></div>
        <div className="list-row"><span>Status</span><span>Paid</span></div>
        <Link to="/states/paid">Receipt</Link>
      </article>
    </Workspace>
  );
}

export function FreelancerHome() {
  return (
    <Workspace role="freelancer" title="Dashboard" lead="Invitations, open proposals, and earnings this month.">
      <div className="split">
        <article className="card-dark">
          <p className="label">This month</p>
          <p className="stat">$1,250</p>
          <p>available to withdraw</p>
        </article>
        <article className="card stack">
          <h3>Recommended</h3>
          <p className="muted">Brand identity for a fintech app · proposal window open.</p>
          <Link className="btn btn-primary" to="/freelancer/proposals/new?project=fintech-identity">Submit a proposal</Link>
        </article>
      </div>
    </Workspace>
  );
}

export function EditProfile() {
  return (
    <Workspace role="freelancer" title="Edit profile" lead="The public fields clients see on your card.">
      <form className="card stack" style={{ maxWidth: 640 }} onSubmit={(e) => e.preventDefault()}>
        <label className="field"><span>Headline</span><input className="control" defaultValue="Product designer" /></label>
        <label className="field"><span>Summary</span><textarea className="control" defaultValue="Brand systems and product UI for early-stage startups, in English and Arabic." /></label>
        <label className="field"><span>Hourly rate</span><input className="control" defaultValue="65" /></label>
        <Link className="btn btn-primary" to="/states/profile-updated">Save profile</Link>
      </form>
    </Workspace>
  );
}

export function Portfolio() {
  return (
    <Workspace role="freelancer" title="Portfolio" lead="Samples attached to your profile.">
      <Link className="btn btn-primary" to="/freelancer/portfolio/new">Add portfolio project</Link>
      <article className="card" style={{ marginTop: 16 }}>
        <h3>Checkout redesign</h3>
        <p className="muted">Shopify theme, product templates, and a shorter checkout.</p>
      </article>
    </Workspace>
  );
}

export function AddPortfolio() {
  return (
    <Workspace role="freelancer" title="Add portfolio project" lead="Title, cover, and a short outcome.">
      <form className="card stack" style={{ maxWidth: 640 }} onSubmit={(e) => e.preventDefault()}>
        <label className="field"><span>Title</span><input className="control" required /></label>
        <label className="field"><span>Outcome</span><textarea className="control" /></label>
        <Link className="btn btn-primary" to="/freelancer/portfolio">Save to portfolio</Link>
      </form>
    </Workspace>
  );
}

export function Recommended() {
  return (
    <Workspace role="freelancer" title="Recommended projects" lead="Open briefs that match your skills.">
      <div className="stack">{projects.map((p) => <Link key={p.id} className="card" to={`/projects/${p.id}`}><strong>{p.title}</strong><p className="muted">{p.budget} · {p.status}</p></Link>)}</div>
    </Workspace>
  );
}

export function SubmitProposal() {
  const [params] = useSearchParams();
  const p = brief(params.get("project") || "fintech-identity");
  const [done, setDone] = useState(false);
  return (
    <Workspace role="freelancer" title="Submit proposal" lead={p.title}>
      {done ? <div className="card"><h3>Proposal submitted</h3><p className="muted">The client can compare it with the others.</p><Link to="/states/proposal-sent">View confirmation</Link></div> : (
        <form className="card stack" style={{ maxWidth: 640 }} onSubmit={(e) => { e.preventDefault(); setDone(true); }}>
          <label className="field"><span>Approach</span><textarea className="control" required defaultValue="Two directions in the first week, then the chosen system." /></label>
          <label className="field"><span>Price (USD)</span><input className="control" type="number" defaultValue="4200" /></label>
          <label className="field"><span>Timing</span><input className="control" defaultValue="2 weeks" /></label>
          <button className="btn btn-primary" type="submit">Submit proposal</button>
        </form>
      )}
    </Workspace>
  );
}

export function MyProposals() {
  return (
    <Workspace role="freelancer" title="My proposals" lead="Sent, and still open for the client to compare.">
      <article className="card spread"><div><strong>Brand identity for a fintech app</strong><p className="muted">$4,200 · sent</p></div><Link to="/freelancer/proposals/new?project=fintech-identity">Edit</Link></article>
    </Workspace>
  );
}

export function Invitations() {
  return (
    <Workspace role="freelancer" title="Project invitations" lead="Clients who asked you to look at a brief.">
      <article className="card spread">
        <div><strong>Shopify storefront redesign</strong><p className="muted">Specialty goods · $800–$1,200</p></div>
        <Link className="btn btn-primary" to="/freelancer/proposals/new?project=shopify-redesign">Apply</Link>
      </article>
    </Workspace>
  );
}

export function SavedProjects() {
  const { saved } = useJobex();
  const list = projects.filter((p) => saved.projects.includes(p.id));
  return (
    <Workspace role="freelancer" title="Saved projects" lead="Briefs you want to come back to.">
      {list.length === 0 ? <Empty title="No saved projects" action="/projects" actionLabel="Browse projects" /> : list.map((p) => <Link key={p.id} className="card" to={`/projects/${p.id}`}>{p.title}</Link>)}
    </Workspace>
  );
}

export function Earnings() {
  return (
    <Workspace role="freelancer" title="Earnings" lead="Released milestones, ready to withdraw.">
      <article className="card-dark" style={{ maxWidth: 420 }}><p className="label">Available</p><p className="stat">$1,250</p><Link className="btn btn-primary" to="/freelancer/withdraw">Withdraw</Link></article>
    </Workspace>
  );
}

export function Withdraw() {
  return (
    <Workspace role="freelancer" title="Withdraw funds" lead="Send the available balance to your bank.">
      <form className="card stack" style={{ maxWidth: 480 }} onSubmit={(e) => e.preventDefault()}>
        <label className="field"><span>Amount</span><input className="control" defaultValue="1250" /></label>
        <Link className="btn btn-primary" to="/states/withdraw-confirm">Confirm withdrawal</Link>
      </form>
    </Workspace>
  );
}

export function Performance() {
  return (
    <Workspace role="freelancer" title="Performance" lead="Reviews from closed contracts.">
      <article className="card"><p className="stat">4.9</p><p className="muted">from 34 reviews · on-time deliveries 96%</p></article>
    </Workspace>
  );
}

export function Work() {
  const { id, view = "workspace" } = useParams();
  const p = brief(id);
  const titles = {
    workspace: "Project workspace",
    timeline: "Project timeline",
    milestones: "Milestone management",
    submit: "Submit milestone",
    review: "Review milestone",
    messages: "Messages",
    files: "Shared files",
    delivery: "Project delivery",
    revisions: "Request revisions",
    complete: "Project completion",
    reviews: "Reviews & feedback",
    contract: "Contract details"
  };
  return (
    <Workspace title={titles[view] || "Project workspace"} lead={p.title}>
      <div className="chips" style={{ marginBottom: 16 }}>
        {Object.entries(titles).map(([key, label]) => (
          <Link key={key} className="chip" to={key === "workspace" ? `/work/${p.id}` : `/work/${p.id}/${key}`}>{label}</Link>
        ))}
      </div>
      {view === "messages" ? <Thread /> : null}
      {view === "milestones" ? <MilestoneList id={p.id} /> : null}
      {view === "timeline" ? <Timeline /> : null}
      {view === "files" ? <Files /> : null}
      {view === "contract" ? <ContractCard p={p} /> : null}
      {view === "submit" ? <NoteForm title="Submit the milestone" to="/states/success" /> : null}
      {view === "review" ? <NoteForm title="Review the delivery" to="/work/shopify-redesign/complete" action="Release payment" /> : null}
      {view === "delivery" ? <NoteForm title="Share the delivery" to="/work/shopify-redesign/review" /> : null}
      {view === "revisions" ? <NoteForm title="What should change?" to="/work/shopify-redesign" action="Request revision" /> : null}
      {view === "complete" ? <div className="card"><h3>Project complete</h3><p className="muted">Leave a review so the profile stays current.</p><Link to={`/work/${p.id}/reviews`}>Write a review</Link></div> : null}
      {view === "reviews" ? <NoteForm title="Review" to="/states/success" action="Publish review" /> : null}
      {view === "workspace" ? (
        <div className="split">
          <article className="card stack">
            <p className="status"><i className="dot night" />In progress</p>
            <p>{p.summary}</p>
            <p>Funded $250 of $1,000</p>
          </article>
          <article className="card stack">
            <h3>Latest</h3>
            <p className="muted">Omar uploaded the product templates.</p>
            <Link className="btn btn-primary" to={`/work/${p.id}/review`}>Review milestone</Link>
          </article>
        </div>
      ) : null}
    </Workspace>
  );
}

export function MilestoneDetail() {
  return (
    <Workspace title="Milestone details" lead="First milestone · $250 · 25%">
      <article className="card stack" style={{ maxWidth: 640 }}>
        <p>Product pages and a simpler checkout.</p>
        <p className="muted">Funded. Waiting for your review.</p>
        <Link className="btn btn-primary" to="/work/shopify-redesign/review">Review work</Link>
      </article>
    </Workspace>
  );
}

function MilestoneList({ id }) {
  return (
    <div className="stack">
      <Link className="card spread" to={`/work/${id}/milestones/1`}><span>Milestone 1 · Product pages</span><strong>$250</strong></Link>
      <article className="card spread"><span>Milestone 2 · Checkout</span><strong>$750</strong></article>
    </div>
  );
}
function Timeline() {
  return <div className="stack">{["Brief published", "Proposal accepted", "Milestone 1 funded", "Files uploaded"].map((item) => <article key={item} className="card">{item}</article>)}</div>;
}
function Files() {
  return <article className="card"><strong>product-templates.fig</strong><p className="muted">Uploaded today · 18 MB</p><Link to="/states/upload">Upload another file</Link></article>;
}
function ContractCard({ p }) {
  return <article className="card stack"><h3>{p.title}</h3><p>Total $1,000 · first milestone $250</p><p className="muted">Payment releases after review.</p></article>;
}
function Thread() {
  return <div className="thread">{messages.map((m) => <article key={m.id} className="bubble"><strong>{m.from}</strong><p>{m.text}</p><span className="small muted">{m.time}</span></article>)}</div>;
}
function NoteForm({ title, to, action = "Submit" }) {
  return (
    <form className="card stack" style={{ maxWidth: 640 }} onSubmit={(e) => e.preventDefault()}>
      <h3>{title}</h3>
      <textarea className="control" placeholder="Write a short note" />
      <Link className="btn btn-primary" to={to}>{action}</Link>
    </form>
  );
}

export function Resolution() {
  return (
    <Workspace title="Resolution center" lead="Open a case only after the contract and the delivery are both on the record.">
      <article className="card stack" style={{ maxWidth: 640 }}>
        <p>Shopify storefront redesign · milestone 1</p>
        <label className="field"><span>What happened?</span><textarea className="control" /></label>
        <Link className="btn btn-primary" to="/support/441">Open a support ticket</Link>
      </article>
    </Workspace>
  );
}

export function Support() {
  const { id } = useParams();
  return (
    <Workspace title={id ? `Support ticket ${id}` : "Support"} lead="A person reads the contract before answering.">
      <article className="card"><p>Ticket {id || "new"} · Waiting for JOBEX</p><p className="muted">We attach the milestone and the last file automatically.</p></article>
    </Workspace>
  );
}

export function Notifications() {
  return (
    <Workspace title="Notifications" lead="Proposals, deliveries, and payments.">
      <div className="stack">
        <article className="card">Maya Haddad sent a proposal.</article>
        <article className="card">Milestone 1 is ready for review.</article>
        <article className="card">$250 was funded.</article>
      </div>
    </Workspace>
  );
}

const settingsNav = [
  ["/settings", "Account"],
  ["/settings/profile", "Public profile"],
  ["/settings/security", "Security"],
  ["/settings/password", "Password"],
  ["/settings/2fa", "Two-factor"],
  ["/settings/identity", "Identity"],
  ["/settings/notifications", "Notifications"],
  ["/settings/payments", "Payment methods"],
  ["/settings/billing", "Billing"],
  ["/settings/language", "Language"],
  ["/settings/privacy", "Privacy"],
  ["/settings/deactivate", "Deactivation"]
];

export function Settings() {
  const { "*": rest } = useParams();
  const path = `/settings${rest ? `/${rest}` : ""}`;
  const current = settingsNav.find(([to]) => to === path) || settingsNav[0];
  return (
    <Workspace title={current[1]} lead="Account settings stay separate from the public profile.">
      <div className="layout">
        <nav className="card stack">
          {settingsNav.map(([to, label]) => <NavItem key={to} to={to} label={label} />)}
        </nav>
        <SettingsBody id={current[0]} />
      </div>
    </Workspace>
  );
}

function NavItem({ to, label }) {
  return <Link to={to}>{label}</Link>;
}

function SettingsBody({ id }) {
  const { lang, toggleLang } = useJobex();
  if (id === "/settings/payments") {
    return <article className="card stack"><p>Visa ···· 4242</p><Link className="btn btn-primary" to="/settings/payments/new">Add payment method</Link><Link to="/states/delete">Remove card</Link></article>;
  }
  if (id === "/settings/payments/new") {
    return <form className="card stack" onSubmit={(e) => e.preventDefault()}><label className="field"><span>Card number</span><input className="control" placeholder="4242 4242 4242 4242" /></label><Link className="btn btn-primary" to="/settings/payments">Save card</Link></form>;
  }
  if (id === "/settings/language") {
    return <article className="card stack"><p>Current language: {lang === "ar" ? "Arabic" : "English"}</p><button className="btn btn-primary" type="button" onClick={toggleLang}>Switch language</button><p className="muted">Arabic uses Tajawal. The logo does not mirror.</p></article>;
  }
  if (id === "/settings/deactivate") {
    return <article className="card stack"><h3>Deactivate account</h3><p className="muted">Open contracts must be closed first.</p><Link className="btn btn-primary" to="/states/delete">Continue</Link></article>;
  }
  if (id === "/settings/2fa") {
    return <article className="card stack"><h3>Two-factor authentication</h3><p className="muted">A code goes to your email when you sign in from a new device.</p><button className="btn btn-primary" type="button">Turn on</button></article>;
  }
  const fields = {
    "/settings": [["Name", "Maya Haddad"], ["Email", "maya@studio.com"]],
    "/settings/profile": [["Headline", "Product designer"], ["City", "Amman"]],
    "/settings/security": [["Recovery email", "maya@studio.com"]],
    "/settings/password": [["Current password", ""], ["New password", ""]],
    "/settings/identity": [["Legal name", "Maya Haddad"], ["Country", "Jordan"]],
    "/settings/notifications": [["Project updates", "On"], ["Payments", "On"]],
    "/settings/billing": [["Billing name", "Northline"], ["Address", "Dubai"]],
    "/settings/privacy": [["Public rate", "Visible"], ["Public city", "Visible"]]
  };
  return (
    <form className="card stack" onSubmit={(e) => e.preventDefault()}>
      {(fields[id] || fields["/settings"]).map(([label, value]) => (
        <label key={label} className="field"><span>{label}</span><input className="control" defaultValue={value} /></label>
      ))}
      <Link className="btn btn-primary" to="/states/success">Save</Link>
    </form>
  );
}

const states = {
  "empty-search": ["No results", "Try a skill, a role, or a shorter keyword.", "/talent", "Find talent"],
  "empty-client": ["No projects yet", "Post a brief to see it on this dashboard.", "/client/post", "Post a project"],
  "empty-freelancer": ["Nothing in progress", "Apply to a recommended project.", "/freelancer/recommended", "See projects"],
  "empty-projects": ["No projects", "Published briefs will show up here.", "/client/post", "Post a project"],
  "empty-proposals": ["No proposals", "They appear after freelancers apply.", "/projects", "Browse projects"],
  "empty-messages": ["No messages", "A conversation starts when a contract does.", "/client", "Back to dashboard"],
  "empty-notifications": ["No notifications", "Proposals and payments will land here.", "/client", "Back"],
  "empty-saved-freelancers": ["No saved freelancers", "Save a profile while you compare.", "/talent", "Find talent"],
  "empty-saved-projects": ["No saved projects", "Save a brief to apply later.", "/projects", "Browse projects"],
  "empty-portfolio": ["No portfolio pieces", "Add one sample so clients can see the work.", "/freelancer/portfolio/new", "Add a project"],
  loading: ["Loading", "Cards are on their way.", "/", "Home"],
  validation: ["Check the form", "Enter a project title to continue.", "/client/post", "Back to the brief"],
  success: ["Submitted", "The form was saved.", "/client", "Continue"],
  registered: ["Account created", "Verify the email to finish.", "/verify-email", "Verify email"],
  "profile-updated": ["Profile updated", "Clients will see the new headline.", "/freelancer", "Dashboard"],
  published: ["Project published", "Freelancers can send proposals.", "/client/projects", "My projects"],
  "proposal-sent": ["Proposal submitted", "The client can compare it now.", "/freelancer/proposals", "My proposals"],
  hired: ["Hired", "Fund the first milestone to start.", "/client/payments", "Payments"],
  paid: ["Payment successful", "The milestone is funded.", "/client/payments", "Payments"],
  "payment-failed": ["Payment failed", "The card was not charged. Try another method.", "/settings/payments", "Payment methods"],
  "withdraw-confirm": ["Confirm withdrawal", "$1,250 will be sent to your bank.", "/freelancer/earnings", "Back to earnings"],
  upload: ["Uploading", "The file is moving. You can leave this screen.", "/work/shopify-redesign/files", "Files"],
  "upload-failed": ["Upload failed", "Check the connection and try the file again.", "/work/shopify-redesign/files", "Try again"],
  delete: ["Delete this?", "This cannot be undone.", "/settings", "Keep it"],
  unsaved: ["Unsaved changes", "Leave without saving, or go back to the brief.", "/client/post", "Back to the brief"],
  session: ["Session expired", "Sign in again to continue.", "/sign-in", "Sign in"],
  "verify-pending": ["Verification pending", "We are still checking the identity document.", "/settings/identity", "Identity"],
  "verify-success": ["Verification successful", "The account can hire and withdraw.", "/client", "Continue"],
  denied: ["Access denied", "This page belongs to another account.", "/", "Home"],
  offline: ["No connection", "Check the network, then reload.", "/", "Retry"],
  error: ["Something went wrong", "The last action did not finish.", "/", "Home"],
  "not-found": ["Page not found", "That screen is not in this workspace.", "/map", "All screens"],
  maintenance: ["JOBEX is briefly down", "We are updating the marketplace. Your contracts are unchanged.", "/", "Try again"]
};

export function StateView({ code, query }) {
  const item = states[code] || states["not-found"];
  const [title, text, to, action] = item;
  const body = code === "empty-search" && query ? `No matches for “${query}”.` : text;
  return (
    <PublicShell>
      <div className="state-screen">
        <div className="card stack">
          {code === "loading" ? <div className="stack"><div className="skel" /><div className="skel" style={{ width: "70%" }} /><div className="skel" style={{ width: "40%" }} /></div> : null}
          <h1 style={{ fontSize: 32 }}>{title}</h1>
          <p className="muted">{body}</p>
          <Link className="btn btn-primary" to={to}>{action}</Link>
        </div>
      </div>
    </PublicShell>
  );
}

export function StateRoute() {
  const { code } = useParams();
  return <StateView code={code} />;
}

function Empty({ title, text, action, actionLabel }) {
  return (
    <div className="card stack">
      <h3>{title}</h3>
      {text ? <p className="muted">{text}</p> : null}
      {action ? <Link className="btn btn-primary" to={action}>{actionLabel}</Link> : null}
    </div>
  );
}

export function DesignSystem() {
  const colors = [
    ["Night", "#101010", "Primary dark ground"],
    ["Charcoal", "#1B1C1E", "Raised dark surface"],
    ["Graphite", "#2E3136", "Dark borders and panels"],
    ["Slate", "#5E636C", "Secondary ink on light"],
    ["Stone", "#C9CCD1", "Quiet borders on light"],
    ["Mist", "#E6E8EB", "Light text on dark"],
    ["Sand", "#E4DDD0", "Warm neutral surface"],
    ["Logo Amber", "#F2A21A", "Primary action"],
    ["Ember", "#B8650F", "Large accents on light"],
    ["Success", "#3FA979", "Positive status"],
    ["Error", "#E0584A", "Validation and failure"]
  ];
  return (
    <PublicShell>
      <section className="hero">
        <div className="wrap">
          <p className="kicker">Design system</p>
          <h1>Design system</h1>
          <p className="lede">A reusable interface toolkit for the JOBEX freelance marketplace. Built around clarity, trust and visible progress.</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap stack-lg">
          <div>
            <p className="kicker">01 / Foundations</p>
            <h2>Color system</h2>
            <p className="section-lead">Reserve amber for one focal action per surface.</p>
            <div className="swatches" style={{ marginTop: 16, gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))" }}>
              {colors.map(([name, hex, use]) => (
                <article key={name} className="swatch"><i style={{ background: hex }} /><div><strong>{name}</strong><span>{hex}</span><span>{use}</span></div></article>
              ))}
            </div>
          </div>
          <div>
            <p className="kicker">02 / Foundations</p>
            <h2>Typography</h2>
            <div className="type-grid" style={{ marginTop: 16 }}>
              <article className="type-panel">
                <p className="kicker">EN / English</p>
                <p className="small">Montserrat headings · Inter body</p>
                <h3 style={{ marginTop: 16 }}>Move work forward.</h3>
                <p style={{ marginTop: 16, fontSize: 22 }}>Find the right freelancer.</p>
              </article>
              <article className="type-panel" dir="rtl">
                <p className="kicker">AR / العربية</p>
                <p className="small">Tajawal</p>
                <h3 style={{ marginTop: 16, fontFamily: "Tajawal, sans-serif" }}>العمل يتقدّم</h3>
                <p style={{ marginTop: 16, fontSize: 22, fontFamily: "Tajawal, sans-serif" }}>اعثر على المستقل المناسب</p>
              </article>
            </div>
          </div>
          <div>
            <p className="kicker">05 / Components</p>
            <h2>Buttons</h2>
            <p className="section-lead">48px height · 10px radius · 2px amber focus ring, offset 2px.</p>
            <div className="card-dark" style={{ marginTop: 16, display: "flex", gap: 12, flexWrap: "wrap" }}>
              <button className="btn btn-primary" type="button">Post a project</button>
              <button className="btn btn-secondary" type="button">View profile</button>
              <button className="btn btn-text" type="button">Save for later</button>
              <button className="btn btn-primary" type="button" disabled>Post a project</button>
            </div>
          </div>
          <div>
            <p className="kicker">06 / Components</p>
            <h2>Forms</h2>
            <p className="section-lead">52px controls · 8px radius · Default, focus, error, disabled.</p>
            <div className="split">
              <label className="field"><span>Project title</span><input className="control" placeholder="Enter a project title" /></label>
              <label className="field"><span>Project title</span><input className="control is-error" defaultValue="Enter a project title" /><span className="field-error">Enter a project title to continue.</span></label>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}

export function ScreenMap() {
  const groups = useMemo(() => map, []);
  return (
    <Page title="Desktop UI" lead="Every screen in sections A through G.">
      <div className="map-grid">
        {groups.map((group) => (
          <section key={group.id} className="card">
            <p className="kicker">{group.id}</p>
            <h2 style={{ fontSize: 22, margin: "6px 0 12px" }}>{group.name}</h2>
            {group.items.map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}
          </section>
        ))}
      </div>
    </Page>
  );
}
