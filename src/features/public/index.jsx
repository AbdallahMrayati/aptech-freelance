import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiRequest } from "../../api";
import { PublicShell, useJobex } from "../../shared/ui";

function categoryName(id, categories = []) {
  return categories.find((c) => c.id === id)?.name || id;
}

function SearchBox({ value, onChange, placeholder, onSubmit, light }) {
  return (
    <form className={light ? "search-field" : "search-field"} onSubmit={(e) => { e.preventDefault(); onSubmit?.(); }} style={light ? undefined : { maxWidth: 760 }}>
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5" fill="none" stroke="#5E636C" strokeWidth="1.4" /><path d="M10.5 10.5 L14 14" stroke="#5E636C" strokeWidth="1.4" /></svg>
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
      <button className="btn btn-primary" type="submit">Search</button>
    </form>
  );
}

function ProjectRow({ project }) {
  const { saved, toggleSave } = useJobex();
  const projectKey = project.slug || project.id;
  const on = saved.projects.includes(projectKey);
  return (
    <article className="brief-row">
      <span className="small muted">{categoryName(project.category)} · {project.status}</span>
      <strong>{project.title}</strong>
      <span className="muted">{project.summary}</span>
      <div className="row-actions">
        <span><span className="muted small">Budget estimate</span><br />{project.budget}</span>
        <span className="row">
          <Link to={`/projects/${projectKey}`}>View project</Link>
          <button className="btn btn-secondary" type="button" style={{ height: 40 }} onClick={() => toggleSave("projects", projectKey)}>{on ? "Saved" : "Save project"}</button>
        </span>
      </div>
    </article>
  );
}

function Pager() {
  const [page, setPage] = useState(1);
  return (
    <div className="pager">
      <button type="button" onClick={() => setPage(Math.max(1, page - 1))}>Previous</button>
      {[1, 2, 3].map((n) => <button key={n} type="button" className={page === n ? "on" : ""} onClick={() => setPage(n)}>{n}</button>)}
      <button type="button" onClick={() => setPage(Math.min(3, page + 1))}>Next</button>
    </div>
  );
}

export function Home() {
  const [q, setQ] = useState("");
  const [categories, setCategories] = useState([]);
  const [people, setPeople] = useState([]);
  const [featuredProjects, setFeaturedProjects] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([apiRequest("categories"), apiRequest("freelancers"), apiRequest("projects")])
      .then(([categoryResponse, freelancerResponse, projectResponse]) => {
        setCategories(categoryResponse.data); setPeople(freelancerResponse.data); setFeaturedProjects(projectResponse.data.slice(0, 3));
      })
      .catch((requestError) => setError(requestError.message));
  }, []);
  return (
    <PublicShell>
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <p className="eyebrow">Freelance marketplace</p>
            <h1>Hire freelance talent or find your next project</h1>
            <p className="lede">Find independent professionals for your next brief, or put your skills to work on projects that fit.</p>
            <p className="small" style={{ marginTop: 22 }}>Search JOBEX</p>
            <SearchBox light value={q} onChange={setQ} placeholder='Try "UX designer" or "website redesign"' onSubmit={() => { window.location.href = `/search?q=${encodeURIComponent(q)}`; }} />
            <p className="popular-line">
              Popular: <Link to="/categories/design">Brand identity</Link>
              {" · "}
              <Link to="/categories/web">Web development</Link>
              {" · "}
              <Link to="/categories/writing">Arabic translation</Link>
            </p>
            <div className="hero-actions">
              <Link className="btn btn-primary" to="/talent">For clients: Find talent</Link>
              <Link className="btn btn-dark" to="/projects">For freelancers: Find work</Link>
            </div>
          </div>
          <aside>
            <img className="hero-photo" src="/images/team.png" alt="Three people reviewing a laptop together" />
            <div className="live-card">
              <p className="eyebrow">Live briefs</p>
              <h2 style={{ fontSize: 28, margin: "6px 0 4px" }}>Open projects</h2>
              <p className="small" style={{ color: "#cfcfcf" }}>Start with a live brief.</p>
              {featuredProjects.slice(0, 2).map((p) => (
                <Link className="brief" key={p.id} to={`/projects/${p.slug}`}>
                  <strong>{p.title}</strong>
                  <span>{p.categoryName || categoryName(p.category)} · {p.budget}</span>
                </Link>
              ))}
              {featuredProjects.length === 0 ? <p className="small">No open projects are currently listed.</p> : null}
              <Link className="btn btn-text" to="/projects">Browse projects</Link>
            </div>
          </aside>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Popular categories</h2>
          <p className="section-lead">Browse the services clients hire for most often.</p>
          <div className="cat-grid">
            {categories.map((c, index) => (
              <Link key={c.id} className="cat-card" to={`/categories/${c.id}`}>
                <span className="index">{String(index + 1).padStart(2, "0")} /</span>
                <strong>{c.name}</strong>
                <span className="muted">{c.blurb}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="band alt">
        <div className="wrap">
          <h2>Featured freelancers</h2>
          <p className="section-lead">Explore profiles, compare skills, and find someone who fits your brief.</p>
          <div className="talent-grid">
            {people.slice(0, 3).map((f) => (
              <article key={f.id} className="person-card">
                <div className="person">
                  <img className="portrait" src={f.photo || "/images/avatar-omar.png"} alt="" />
                  <div>
                    <strong>{f.name}</strong>
                    <p className="muted small">{f.role}</p>
                  </div>
                </div>
                <p className="stars">★ ★ ★ ★ ★ <span className="muted">· {f.reviews} reviews</span></p>
                <div className="chips">{f.skills.map((s) => <span key={s} className="chip">{s}</span>)}</div>
                <Link to={`/talent/${f.id}`}>View profile</Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>How JOBEX works</h2>
          <p className="section-lead">Start with the path that fits what you want to do today.</p>
          <div className="split">
            <article className="card step">
              <p className="eyebrow">For clients</p>
              <h3 style={{ fontSize: 26, margin: "8px 0 16px" }}>Hire for a project</h3>
              <p><strong>01 Write a brief</strong><span className="muted">Describe the work, budget, and timing.</span></p>
              <p><strong>02 Compare proposals</strong><span className="muted">Review profiles and choose the best fit.</span></p>
              <p><strong>03 Work in milestones</strong><span className="muted">Review deliverables and approve payments.</span></p>
              <Link className="btn btn-primary" to="/client/post">Post a project</Link>
            </article>
            <article className="card step">
              <p className="eyebrow">For freelancers</p>
              <h3 style={{ fontSize: 26, margin: "8px 0 16px" }}>Find your next project</h3>
              <p><strong>01 Build your profile</strong><span className="muted">Show skills, work samples, and availability.</span></p>
              <p><strong>02 Apply to a project</strong><span className="muted">Explain your approach and pricing.</span></p>
              <p><strong>03 Deliver and get reviewed</strong><span className="muted">Share work, close the project, and request feedback.</span></p>
              <Link className="btn btn-secondary" to="/create-account">Create a freelancer profile</Link>
            </article>
          </div>
        </div>
      </section>

      <section className="band alt">
        <div className="wrap">
          <h2>Featured projects</h2>
          <p className="section-lead">Scan the scope and budget before opening a brief.</p>
          <div className="project-grid">
            {featuredProjects.map((p) => (
              <article key={p.id} className="project-card">
                <span className="small muted">{p.categoryName || categoryName(p.category)} · {p.status}</span>
                <strong>{p.title}</strong>
                <span className="muted">{p.summary}</span>
                <div className="meta-row">
                  <span><span className="muted small">Budget estimate</span><br />{p.budget}</span>
                  <Link to={`/projects/${p.slug}`}>View project</Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      {error ? <div className="wrap"><p className="field-error" role="alert">Marketplace data unavailable: {error}</p></div> : null}

      <section className="band">
        <div className="wrap">
          <h2>Why choose JOBEX</h2>
          <p className="section-lead">Know who you’re working with, what you’re agreeing to, and what comes next.</p>
          <div className="why-grid">
            {[
              ["Hire with confidence", "Review portfolios, skills, and client feedback."],
              ["Find work that fits", "Discover briefs that match your skills and goals."],
              ["Set clear expectations", "Agree scope, budget, milestones, and delivery dates."],
              ["Keep work organized", "Keep messages, progress, and feedback together."]
            ].map(([title, text]) => (
              <article key={title} className="card"><h3 style={{ fontSize: 18 }}>{title}</h3><p className="muted" style={{ marginTop: 8 }}>{text}</p></article>
            ))}
          </div>
          <div className="cta-band" style={{ marginTop: 28 }}>
            <div>
              <h2>Ready to get started?</h2>
              <p style={{ color: "#cfcfcf", marginTop: 8 }}>Join JOBEX as a freelancer or post your first project as a client.</p>
            </div>
            <div className="row">
              <Link className="btn btn-primary" to="/client/post">Post a project</Link>
              <Link className="btn btn-text" to="/create-account">Join JOBEX</Link>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}

export function Talent() {
  const { saved, toggleSave } = useJobex();
  const [liveFreelancers, setLiveFreelancers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({ category: "", skill: "", minimum: "", maximum: "", availability: "", rating: "" });
  const [applied, setApplied] = useState(filters);
  const [sort, setSort] = useState("rating");
  useEffect(() => {
    Promise.all([apiRequest("freelancers"), apiRequest("categories")]).then(([talent, categoryResponse]) => {
      setLiveFreelancers(talent.data); setCategories(categoryResponse.data);
    }).catch((requestError) => setError(requestError.message));
  }, []);
  const [query, setQuery] = useState("");
  const talentList = liveFreelancers.filter((person) => {
    const text = `${person.name} ${person.role} ${(person.skills || []).join(" ")}`.toLowerCase();
    return (!query || text.includes(query.toLowerCase())) && (!applied.category || person.skills?.some((skill) => skill.toLowerCase().includes(applied.category.toLowerCase()))) && (!applied.skill || person.skills?.some((skill) => skill.toLowerCase().includes(applied.skill.toLowerCase()))) && (!applied.minimum || Number(person.rate) >= Number(applied.minimum)) && (!applied.maximum || Number(person.rate) <= Number(applied.maximum)) && (!applied.availability || (applied.availability === "now" ? person.availability === "Available now" : true)) && (!applied.rating || Number(person.rating) >= Number(applied.rating));
  }).sort((a, b) => sort === "rate" ? Number(a.rate) - Number(b.rate) : Number(b.rating) - Number(a.rating));
  return (
    <PublicShell>
      <div className="wrap page-intro">
        <h1>Find talent</h1>
        <p className="lede-soft">Find independent professionals by service, skills, and availability.</p>
        <div style={{ marginTop: 18, maxWidth: 720 }}>
          <SearchBox value={query} onChange={setQuery} placeholder="Search by service, skill, or availability" />
        </div>
      </div>
      <div className="wrap page-body talent-layout">
        <aside className="filters">
          <h2>Filters</h2>
          <label className="field"><span>Skill category</span><select className="control" value={filters.category} onChange={(event) => setFilters({ ...filters, category: event.target.value })}><option value="">All skills</option>{categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}</select></label>
          <label className="field"><span>Skill</span><input className="control" value={filters.skill} onChange={(event) => setFilters({ ...filters, skill: event.target.value })} /></label>
          <label className="field"><span>Hourly rate</span><div className="row"><input className="control" type="number" placeholder="Min" value={filters.minimum} onChange={(event) => setFilters({ ...filters, minimum: event.target.value })} aria-label="Minimum rate" /><input className="control" type="number" placeholder="Max" value={filters.maximum} onChange={(event) => setFilters({ ...filters, maximum: event.target.value })} aria-label="Maximum rate" /></div></label>
          <label className="field"><span>Availability</span><select className="control" value={filters.availability} onChange={(event) => setFilters({ ...filters, availability: event.target.value })}><option value="">Any</option><option value="now">Available now</option></select></label>
          <label className="field"><span>Rating</span><select className="control" value={filters.rating} onChange={(event) => setFilters({ ...filters, rating: event.target.value })}><option value="">Any rating</option><option value="4">4+</option><option value="4.5">4.5+</option></select></label>
          <div className="row"><button className="btn btn-primary" type="button" onClick={() => setApplied(filters)}>Apply filters</button><button className="btn btn-text" type="button" onClick={() => { const clear = { category: "", skill: "", minimum: "", maximum: "", availability: "", rating: "" }; setFilters(clear); setApplied(clear); setQuery(""); }}>Clear</button></div>
        </aside>
        <div className="stack">
          <div className="shortlist-banner">
            <div>
              <h3>Talent shortlist</h3>
              <p className="small" style={{ color: "#d5d5d5", marginTop: 6 }}>Save freelancers to your account shortlist and compare them later.</p>
            </div>
            <div className="row">
              <Link className="btn btn-primary" to="/client/talent">Compare selected ({saved.people.length})</Link>
              <Link className="btn btn-secondary" to="/client/saved">View shortlist</Link>
            </div>
          </div>
          <div className="spread">
            <div><strong>{talentList.length} professionals</strong><p className="small muted">Sort: {sort === "rating" ? "Highest rating" : "Lowest rate"}</p></div>
            <select className="control" aria-label="Sort talent" value={sort} onChange={(event) => setSort(event.target.value)}><option value="rating">Highest rating</option><option value="rate">Lowest rate</option></select>
          </div>
          {error ? <p className="field-error" role="alert">{error}</p> : null}
          {talentList.map((f) => {
            const picked = saved.people.includes(f.id);
            return (
              <article key={f.id} className="person-row">
                <div className="person">
                  <img className="portrait" src={f.photo} alt="" />
                  <div>
                    <strong>{f.name}</strong>
                    <p className="muted">{f.role}</p>
                    <p>★ {f.rating} ({f.reviews} reviews) · ${f.rate}/hr · {f.availability}</p>
                  </div>
                </div>
                <div className="chips">{f.skills.map((s) => <span key={s} className="chip">{s}</span>)}</div>
                <div className="row">
                  <Link to={`/talent/${f.id}`}>View profile</Link>
                  <button className="btn btn-secondary" type="button" style={{ height: 36 }} onClick={() => toggleSave("people", f.id)}>{picked ? "Shortlisted" : "Shortlist"}</button>
                </div>
              </article>
            );
          })}
          {talentList.length === 0 ? <p className="panel">No freelancers match the applied filters.</p> : null}
        </div>
      </div>
    </PublicShell>
  );
}

export function Profile() {
  const { id } = useParams();
  const [liveFreelancer, setLiveFreelancer] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    apiRequest("freelancers", { params: { slug: id } }).then(({ data }) => setLiveFreelancer(data[0] || null)).catch((requestError) => setError(requestError.message));
  }, [id]);
  const f = liveFreelancer;
  const { saved, toggleSave } = useJobex();
  if (!f) return <PublicShell><div className="wrap page-body"><p className={error ? "field-error" : "hint"}>{error || "Loading profile or freelancer not found."}</p><Link to="/talent">Back to talent directory</Link></div></PublicShell>;
  return (
    <PublicShell>
      <div className="wrap page-intro">
        <p className="eyebrow">Find talent / Profile</p>
        <h1>{f.name}</h1>
        <p className="lede-soft">{f.role} · {(f.skills || []).join(", ")}</p>
        <div className="spread" style={{ marginTop: 16 }}>
          <div className="person">
            <img className="portrait" src={f.photo || "/images/avatar-omar.png"} alt="" />
            <span>★ {f.rating} ({f.reviews} reviews) · ${f.rate}/hr · {f.availability}</span>
          </div>
          <div className="row">
            <Link className="btn btn-ghost" style={{ color: "var(--night)", border: "1px solid var(--stone)" }} to={`/contact?about=${f.id}`}>Contact {f.name.split(" ")[0]}</Link>
            <Link className="btn btn-secondary" to={`/client/hire?freelancer=${f.id}`}>Hire {f.name.split(" ")[0]}</Link>
          </div>
        </div>
      </div>
      <div className="wrap page-body profile-grid">
        <div className="stack">
          <article className="card">
            <h2 style={{ fontSize: 22 }}>About {f.name.split(" ")[0]}</h2>
            <p style={{ marginTop: 8 }}>{f.summary || "No biography provided."}</p>
            <div className="chips" style={{ marginTop: 12 }}>{(f.skills || []).map((s) => <span key={s} className="chip">{s}</span>)}</div>
          </article>
          <article className="card"><h2 style={{ fontSize: 22 }}>Portfolio</h2>{(f.portfolio || []).length ? (f.portfolio || []).map((item) => <div key={item.id} style={{ marginTop: 10 }}><strong>{item.title}</strong><p className="muted">{item.description || "No description saved."}</p></div>) : <p className="muted" style={{ marginTop: 8 }}>No public portfolio entries are saved for this profile.</p>}</article>
          <article className="card">
            <h2 style={{ fontSize: 22 }}>Professional experience</h2>
            <p style={{ marginTop: 10 }}>{f.city || "Location not provided"} · {f.role}</p>
          </article>
          <article className="card">
            <h2 style={{ fontSize: 22 }}>Client reviews</h2>
            <p style={{ marginTop: 8 }}>★ {f.rating} · {f.reviews} review(s)</p>
            {(f.reviewItems || []).map((review) => <p key={`${review.reviewerName}-${review.createdAt}`} style={{ marginTop: 8 }}><strong>{review.reviewerName}</strong> · {review.rating}/5<br />{review.comment}</p>)}
          </article>
        </div>
        <aside className="card stack">
          <h2 style={{ fontSize: 22 }}>Services & pricing</h2>
          <p><strong>{f.role}</strong><br /><span className="muted">${f.rate}/hr · {f.availability}</span></p>
          <Link className="btn btn-secondary" to={`/client/invite?freelancer=${f.id}`}>Invite to project</Link>
          <button className="btn btn-ghost" style={{ color: "var(--night)", border: "1px solid var(--stone)" }} type="button" onClick={() => toggleSave("people", f.id)}>{saved.people.includes(f.id) ? "Saved profile" : "Save profile"}</button>
        </aside>
      </div>
    </PublicShell>
  );
}

export function Projects() {
  const [q, setQ] = useState("");
  const [liveProjects, setLiveProjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState("all");
  const [appliedCategory, setAppliedCategory] = useState("all");
  const [sort, setSort] = useState("recent");
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([apiRequest("projects"), apiRequest("categories")]).then(([projectResponse, categoryResponse]) => {
      setLiveProjects(projectResponse.data); setCategories(categoryResponse.data);
    }).catch((requestError) => setError(requestError.message));
  }, []);
  const list = liveProjects.filter((p) => (!q || `${p.title} ${p.summary} ${p.categoryName || p.category}`.toLowerCase().includes(q.toLowerCase())) && (appliedCategory === "all" || p.category === appliedCategory)).sort((a, b) => sort === "budget" ? Number(b.maxBudget) - Number(a.maxBudget) : new Date(b.createdAt) - new Date(a.createdAt));
  return (
    <PublicShell>
      <div className="wrap page-intro">
        <p className="eyebrow">Marketplace / Projects</p>
        <h1>Browse projects</h1>
        <p className="lede-soft">Find briefs with a clear scope, budget, and delivery timeline.</p>
        <div style={{ marginTop: 16 }}><SearchBox value={q} onChange={setQ} placeholder='Try "Shopify", "localization", or "sales dashboard"' /></div>
      </div>
      <div className="wrap page-body two">
        <aside className="filters">
          <h2>Filters</h2>
          <label className="field"><span>Category</span><select className="control" value={category} onChange={(event) => setCategory(event.target.value)}><option value="all">All categories</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          <label className="field"><span>Budget type</span><select className="control"><option>Fixed price or hourly</option><option>Fixed price</option><option>Hourly</option></select></label>
          <label className="field"><span>Budget range</span><select className="control"><option>$250 to $1,200</option><option>Any budget</option></select></label>
          <label className="field"><span>Experience level</span><select className="control"><option>Intermediate or expert</option><option>Any experience</option></select></label>
          <label className="field"><span>Duration</span><select className="control"><option>Under 1 month</option><option>Any duration</option></select></label>
          <div className="row"><button className="btn btn-primary" type="button" onClick={() => setAppliedCategory(category)}>Apply filters</button><button className="btn btn-text" type="button" onClick={() => { setQ(""); setCategory("all"); setAppliedCategory("all"); }}>Clear</button></div>
        </aside>
        <div className="stack">
          <div className="spread">
            <div><strong>{list.length} matching projects</strong><p className="small muted">Sort by: {sort === "recent" ? "Most recent" : "Highest budget"}</p></div>
            <select className="control" aria-label="Sort projects" value={sort} onChange={(event) => setSort(event.target.value)}><option value="recent">Most recent</option><option value="budget">Highest budget</option></select>
          </div>
          {error ? <p className="field-error" role="alert">{error}</p> : null}
          {list.map((p) => <ProjectRow key={p.slug || p.id} project={p} />)}
          {!error && list.length === 0 ? <p className="panel">No open projects match your search.</p> : null}
          <Link to="/freelancer/saved">View saved projects</Link>
          <Pager />
        </div>
      </div>
    </PublicShell>
  );
}

export function ProjectDetail() {
  const { id } = useParams();
  const [liveProject, setLiveProject] = useState(null);
  const [error, setError] = useState("");
  const [relatedProjects, setRelatedProjects] = useState([]);
  useEffect(() => {
    Promise.all([apiRequest("projects", { params: { slug: id } }), apiRequest("projects")]).then(([result, allProjects]) => {
      setLiveProject(result.data[0] || null); setRelatedProjects(allProjects.data.filter((item) => item.slug !== id).slice(0, 3));
      if (!result.data[0]) setError("Project not found or no longer open.");
    }).catch((requestError) => setError(requestError.message));
  }, [id]);
  const { saved, toggleSave } = useJobex();
  const p = liveProject;
  if (!p) return <PublicShell><div className="wrap page-body"><p className={error ? "field-error" : "hint"}>{error || "Loading project…"}</p><Link to="/projects">Back to projects</Link></div></PublicShell>;
  const projectSlug = p.slug;
  return (
    <PublicShell>
      <div className="wrap page-intro">
        <p className="eyebrow">Browse projects / {p.categoryName || categoryName(p.category)}</p>
        <h1>{p.title}</h1>
        <p className="lede-soft">{p.status} · {p.client} · Posted {p.createdAt}</p>
      </div>
      <div className="wrap page-body profile-grid">
        <div className="stack">
          <article className="card">
            <h2 style={{ fontSize: 22 }}>Project overview</h2>
            <p style={{ marginTop: 8 }}>{p.summary}</p>
            <h3 style={{ fontSize: 18, marginTop: 16 }}>Required skills</h3>
            <div className="chips" style={{ marginTop: 8 }}>{(p.skills || []).map((s) => <span key={s} className="chip">{s}</span>)}</div>
            <h3 style={{ fontSize: 18, marginTop: 16 }}>Timeline</h3><p>{p.timing || `${p.durationDays} days`} · {p.place || "Remote"}</p>
          </article>
          <div>
            <h2 style={{ fontSize: 28 }}>Related projects</h2>
            <p className="muted">Continue exploring open briefs.</p>
            <div className="project-grid">{relatedProjects.map((item) => (
              <article key={item.id} className="project-card">
                <span className="small muted">{item.categoryName || categoryName(item.category)} · {item.status}</span>
                <strong>{item.title}</strong>
                <span className="muted">{item.summary}</span>
                <div className="meta-row"><span>{item.budget}</span><Link to={`/projects/${item.slug || item.id}`}>View project</Link></div>
              </article>
              ))}{relatedProjects.length === 0 ? <p className="hint">No related open projects.</p> : null}</div>
          </div>
        </div>
        <aside className="stack">
          <article className="card stack">
            <h2 style={{ fontSize: 28 }}>{p.budget}</h2>
            <p className="muted">{p.timing || `${p.durationDays || "—"} days`} · {p.place || "Remote"}</p>
            <Link className="btn btn-primary" to={`/freelancer/proposals/new?project=${projectSlug}`}>Submit proposal</Link>
            <button className="btn btn-secondary" type="button" onClick={() => toggleSave("projects", projectSlug)}>{saved.projects.includes(projectSlug) ? "Saved" : "Save project"}</button>
          </article>
          <article className="card"><h2 style={{ fontSize: 18 }}>About the client</h2><p style={{ marginTop: 8 }}><strong>{p.client}</strong><br />Client account</p></article>
        </aside>
      </div>
    </PublicShell>
  );
}

export function Categories() {
  const [q, setQ] = useState("");
  const [liveCategories, setLiveCategories] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => { apiRequest("categories").then(({ data }) => setLiveCategories(data)).catch((requestError) => setError(requestError.message)); }, []);
  const list = liveCategories.filter((c) => !q || `${c.name} ${c.blurb}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <PublicShell>
      <div className="wrap page-intro">
        <p className="eyebrow">Marketplace / Directory</p>
        <h1>Service categories</h1>
        <p className="lede-soft">Discover the kinds of work clients and freelancers do on JOBEX.</p>
        <div style={{ marginTop: 16 }}><SearchBox value={q} onChange={setQ} placeholder="Search categories or example services" /></div>
      </div>
      <div className="wrap page-body">
        <h2>Explore professional services</h2>
        <p className="section-lead">Browse a category to find specialists, related work, and skills.</p>
        <div className="cat-grid">
          {list.map((c) => (
            <article key={c.id} className="cat-card">
              <strong>{c.name}</strong>
              <span className="muted">{c.blurb}</span>
              <Link to={`/categories/${c.id}`}>Explore category</Link>
            </article>
          ))}
          {list.length === 0 ? <p className="hint">{error || "No categories match your search."}</p> : null}
        </div>
        <h2 style={{ marginTop: 36 }}>Popular services</h2>
        <p className="muted">Start with a specific need.</p>
        <div className="chips" style={{ marginTop: 12 }}>
          <Link className="chip" to="/search?q=Shopify%20storefronts">Shopify storefronts</Link>
          <Link className="chip" to="/search?q=Product%20design">Product design</Link>
          <Link className="chip" to="/search?q=Arabic%20localization">Arabic localization</Link>
          <Link className="chip" to="/search?q=Sales%20dashboards">Sales dashboards</Link>
          <Link className="chip" to="/search?q=SEO%20audits">SEO audits</Link>
        </div>
        <div className="row" style={{ marginTop: 16 }}>
          <Link className="btn btn-secondary" to="/talent">Find talent</Link>
          <Link className="btn btn-ghost" style={{ color: "var(--night)", border: "1px solid var(--stone)" }} to="/projects">Browse projects</Link>
        </div>
      </div>
    </PublicShell>
  );
}

export function Category() {
  const { id } = useParams();
  const [liveData, setLiveData] = useState({ categories: [], people: [], projects: [] });
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  useEffect(() => { Promise.all([apiRequest("categories"), apiRequest("freelancers", { params: { category: id } }), apiRequest("projects")]).then(([cats, talent, briefs]) => setLiveData({ categories: cats.data, people: talent.data, projects: briefs.data })).catch((requestError) => setError(requestError.message)); }, [id]);
  const c = liveData.categories.find((item) => item.id === id);
  const people = liveData.people.filter((person) => !q || `${person.name} ${person.role} ${(person.skills || []).join(" ")}`.toLowerCase().includes(q.toLowerCase()));
  const briefs = liveData.projects.filter((project) => project.category === id && (!q || `${project.title} ${project.summary} ${(project.skills || []).join(" ")}`.toLowerCase().includes(q.toLowerCase())));
  if (!c) return <PublicShell><div className="wrap page-body"><p className={error ? "field-error" : "hint"}>{error || "Loading category or category not found."}</p><Link to="/categories">All categories</Link></div></PublicShell>;
  return (
    <PublicShell>
      <div className="wrap page-intro">
        <p className="eyebrow">Service categories / {c.name}</p>
        <h1>{c.name}</h1>
        <p className="lede-soft">{c.blurb}</p>
        <div style={{ marginTop: 16 }}><SearchBox value={q} onChange={setQ} placeholder={`Search within ${c.name.toLowerCase()}`} /></div>
      </div>
      <div className="wrap page-body two">
        <div className="stack">
          <div>
            <strong>Related skills</strong>
            <div className="chips" style={{ marginTop: 8 }}>{[...new Set(people.flatMap((person) => person.skills || []))].map((s) => <span key={s} className="chip">{s}</span>)}</div>
          </div>
          <h2 style={{ fontSize: 24 }}>Specialized freelancers</h2>
          {people.map((f) => (
            <article key={f.id} className="person-row">
              <div className="person">
                {f.photo ? <img className="portrait" src={f.photo} alt="" /> : null}
                <div>
                  <strong>{f.name}</strong>
                  <p className="muted">{f.role}</p>
                  <p>★ {f.rating} ({f.reviews} reviews) · ${f.rate}/hr · {f.availability}</p>
                </div>
              </div>
              <div className="chips">{f.skills.map((s) => <span key={s} className="chip">{s}</span>)}</div>
              <div className="row">
                <Link to={`/talent/${f.id}`}>View profile</Link>
                <span className="btn btn-secondary" style={{ height: 36 }}>{f.id === "omar" ? "Shortlisted" : "Shortlist"}</span>
              </div>
            </article>
          ))}
          {error ? <p className="field-error" role="alert">{error}</p> : null}{people.length === 0 ? <p className="hint">No freelancers match this category and search.</p> : null}
          <h2 style={{ fontSize: 24 }}>Relevant projects</h2>
          {briefs.map((p) => <ProjectRow key={p.id} project={p} />)}
          {briefs.length === 0 ? <p className="hint">No open projects match this category and search.</p> : null}
          <div className="row">
            <Link className="btn btn-ghost" style={{ color: "var(--night)", border: "1px solid var(--stone)" }} to={`/projects?category=${c.id}`}>Browse projects in {c.name}</Link>
            <Link className="btn btn-ghost" style={{ color: "var(--night)", border: "1px solid var(--stone)" }} to={`/talent?category=${c.id}`}>Find more developers</Link>
          </div>
        </div>
      </div>
    </PublicShell>
  );
}

export function SearchPage() {
  const params = new URLSearchParams(window.location.search);
  const initial = params.get("q") || "Shopify";
  const [q, setQ] = useState(initial);
  const [tab, setTab] = useState("all");
  const needle = q.trim().toLowerCase();
  const [liveResults, setLiveResults] = useState({ people: [], projects: [], categories: [] });
  const [error, setError] = useState("");
  useEffect(() => { Promise.all([apiRequest("freelancers"), apiRequest("projects"), apiRequest("categories")]).then(([peopleResponse, projectResponse, categoryResponse]) => setLiveResults({ people: peopleResponse.data, projects: projectResponse.data, categories: categoryResponse.data })).catch((requestError) => setError(requestError.message)); }, []);
  const sourcePeople = liveResults.people;
  const sourceProjects = liveResults.projects;
  const people = sourcePeople.filter((f) => !needle || `${f.name} ${f.role} ${f.skills.join(" ")}`.toLowerCase().includes(needle));
  const briefs = sourceProjects.filter((p) => !needle || `${p.title} ${p.summary} ${p.categoryName || p.category}`.toLowerCase().includes(needle));
  const shownPeople = people;
  const shownBriefs = briefs;
  const matchedCategories = liveResults.categories.filter((category) => !needle || `${category.name} ${category.blurb}`.toLowerCase().includes(needle));
  return (
    <PublicShell>
      <div className="wrap page-intro">
        <p className="eyebrow">Marketplace / Search</p>
        <h1>Search results</h1>
        <p className="lede-soft">Unified results for “{q || "Shopify"}” across the marketplace.</p>
        <div style={{ marginTop: 16 }}><SearchBox value={q} onChange={setQ} placeholder="Search JOBEX" /></div>
      </div>
      <div className="wrap page-body two">
        <div className="stack">
          <div className="chips">
            {[ ["all", "All results"], ["people", `Freelancers ${people.length}`], ["projects", `Projects ${briefs.length}`], ["categories", `Categories ${matchedCategories.length}`]].map(([id, label]) => (
              <button key={id} className="chip" type="button" onClick={() => setTab(id)} style={tab === id ? { background: "var(--night)", color: "white" } : undefined}>{label}</button>
            ))}
          </div>
          {tab !== "projects" && tab !== "categories" ? (
            <div>
              <div className="spread"><strong>Freelancers</strong><span className="muted">{shownPeople.length} matches</span></div>
              {shownPeople.map((f) => (
                <article key={f.id} className="person-row" style={{ marginTop: 10 }}>
                  <div className="person">
                    <img className="portrait" src={f.photo || "/images/avatar-omar.png"} alt="" />
                    <div><strong>{f.name}</strong><p className="muted">{f.role}</p><p>★ {f.rating} ({f.reviews} reviews) · ${f.rate}/hr · {f.availability}</p></div>
                  </div>
                  <div className="chips">{f.skills.map((s) => <span key={s} className="chip">{s}</span>)}</div>
                  <div className="row"><Link to={`/talent/${f.id}`}>View profile</Link></div>
                </article>
              ))}
            </div>
          ) : null}
          {tab !== "people" && tab !== "categories" ? (
            <div>
              <div className="spread"><strong>Projects</strong><span className="muted">{shownBriefs.length} matches</span></div>
              <div className="stack" style={{ marginTop: 10 }}>{shownBriefs.map((p) => <ProjectRow key={p.id} project={p} />)}</div>
            </div>
          ) : null}
          {tab === "categories" ? (
            <div className="stack">
              {matchedCategories.map((category) => <Link className="card" key={category.id} to={`/categories/${category.id}`}><strong>{category.name}</strong><p className="muted">{category.blurb}</p></Link>)}
            </div>
          ) : null}
        </div>
        <aside className="card">
          <h2 style={{ fontSize: 20 }}>Service categories</h2>
          {matchedCategories.slice(0, 5).map((category) => <p key={category.id} style={{ marginTop: 12 }}><Link to={`/categories/${category.id}`}><strong>{category.name}</strong></Link><br /><span className="muted">{category.blurb}</span></p>)}
          <Link to="/categories">View categories</Link>
          {error ? <p className="field-error" role="alert">{error}</p> : null}
        </aside>
      </div>
    </PublicShell>
  );
}

export function How() {
  return (
    <PublicShell>
      <div className="wrap page-intro">
        <p className="eyebrow">Marketplace guide</p>
        <h1>How JOBEX works</h1>
        <p className="lede-soft">One project, two clear journeys. Here’s what happens before, during, and after the work.</p>
      </div>
      <div className="wrap page-body">
        <div className="split">
          <article className="card step">
            <p className="eyebrow">For clients</p>
            <h2 style={{ fontSize: 26, margin: "8px 0 14px" }}>Hire an independent professional</h2>
            <p><strong>01 Post a clear brief</strong><span className="muted">Describe scope, deliverables, budget, and deadline.</span></p>
            <p><strong>02 Compare proposals</strong><span className="muted">Use pricing, milestones, work samples, and scope to compare.</span></p>
            <p><strong>03 Hire a professional</strong><span className="muted">Confirm terms and fund the first milestone.</span></p>
            <p><strong>04 Collaborate in the workspace</strong><span className="muted">Share files, messages, deadlines, and next steps.</span></p>
            <p><strong>05 Approve work</strong><span className="muted">Review the deliverables or request specific revisions.</span></p>
            <p><strong>06 Complete payment</strong><span className="muted">Release payment after approval and leave feedback.</span></p>
            <Link className="btn btn-primary" to="/client/post">Post a project</Link>
          </article>
          <article className="card step">
            <p className="eyebrow">For freelancers</p>
            <h2 style={{ fontSize: 26, margin: "8px 0 14px" }}>Find work that fits</h2>
            <p><strong>01 Create your profile</strong><span className="muted">Share your skills, rate, availability, and work samples.</span></p>
            <p><strong>02 Discover matching projects</strong><span className="muted">Filter by fit, scope, and schedule.</span></p>
            <p><strong>03 Submit a proposal</strong><span className="muted">Explain your approach, price, and timing.</span></p>
            <p><strong>04 Collaborate on the project</strong><span className="muted">Use the workspace to communicate and share progress.</span></p>
            <p><strong>05 Deliver your work</strong><span className="muted">Submit files and notes against the agreed milestone.</span></p>
            <p><strong>06 Receive payment</strong><span className="muted">Track approved payments and withdraw your balance.</span></p>
            <Link className="btn btn-secondary" to="/create-account">Create a freelancer profile</Link>
          </article>
        </div>
        <h2 style={{ marginTop: 36 }}>Frequently asked questions</h2>
        <div className="stack" style={{ marginTop: 12 }}>
          <article className="card"><strong>Can a client edit a project brief?</strong><p className="muted">Yes. Keep changes clear, and confirm any contract scope changes with the freelancer.</p></article>
          <article className="card"><strong>What happens if I request revisions?</strong><p className="muted">Include the affected deliverable, the original agreement, and the changes you need.</p></article>
          <article className="card"><strong>When does a freelancer get paid?</strong><p className="muted">Milestone funds are released when the client approves the work.</p></article>
        </div>
      </div>
    </PublicShell>
  );
}

export function About() {
  return (
    <PublicShell>
      <div className="wrap page-intro">
        <p className="eyebrow">About the marketplace</p>
        <h1>Independent work, with a clearer process</h1>
        <p className="lede-soft">JOBEX connects teams with independent professionals and gives both sides one place to agree, collaborate, and deliver.</p>
      </div>
      <div className="wrap page-body">
        <div className="project-grid">
          <article className="card"><h2 style={{ fontSize: 22 }}>Our mission</h2><p className="muted" style={{ marginTop: 8 }}>Make it easier to find the right expertise and agree on the work before it begins.</p></article>
          <article className="card"><h2 style={{ fontSize: 22 }}>Our vision</h2><p className="muted" style={{ marginTop: 8 }}>A marketplace where independent work can be planned, tracked, and completed with confidence.</p></article>
          <article className="card"><h2 style={{ fontSize: 22 }}>What makes JOBEX useful</h2><p className="muted" style={{ marginTop: 8 }}>Compare scope side by side and manage milestones, files, and conversations together.</p></article>
        </div>
        <h2 style={{ marginTop: 32 }}>How we operate</h2>
        <p className="muted">Product decisions should make work easier to understand, not add administration.</p>
        <div className="stack" style={{ marginTop: 12 }}>
          <article className="card"><strong>Clarity before commitment</strong><p className="muted">Make prices, deliverables, responsibilities, and deadlines visible.</p></article>
          <article className="card"><strong>Useful evidence over guesswork</strong><p className="muted">Show relevant portfolio work, skills, and reviews.</p></article>
          <article className="card"><strong>Accountability on both sides</strong><p className="muted">Document decisions and keep payments and approvals connected to milestones.</p></article>
        </div>
        <div className="cta-band" style={{ marginTop: 24 }}>
          <div>
            <h2 style={{ fontSize: 28 }}>Get started on JOBEX</h2>
            <p style={{ color: "#cfcfcf", marginTop: 8 }}>Find help for a project or build a profile that shows what you do.</p>
          </div>
          <div className="row">
            <Link className="btn btn-secondary" to="/talent">Find talent</Link>
            <Link className="btn btn-primary" to="/create-account">Join as a freelancer</Link>
          </div>
        </div>
      </div>
    </PublicShell>
  );
}

export function Trust() {
  return (
    <PublicShell>
      <div className="wrap page-intro">
        <p className="eyebrow">Marketplace guidelines</p>
        <h1>Trust & safety</h1>
        <p className="lede-soft">Plan work responsibly, protect your account, and know where to get help.</p>
      </div>
      <div className="wrap page-body">
        <div className="project-grid">
          <article className="card"><h2 style={{ fontSize: 20 }}>Account verification</h2><p className="muted" style={{ margin: "8px 0" }}>Confirm your email. In some cases, JOBEX may request identity documents before enabling account features.</p><Link className="chip" to="/help/milestones">Verification guidance</Link></article>
          <article className="card"><h2 style={{ fontSize: 20 }}>Payment protection</h2><p className="muted" style={{ margin: "8px 0" }}>For milestone projects, confirm that a milestone is funded before starting. Release funds after reviewing the submitted work.</p><Link className="chip" to="/how-it-works">Learn about milestones</Link></article>
          <article className="card"><h2 style={{ fontSize: 20 }}>Dispute support</h2><p className="muted" style={{ margin: "8px 0" }}>Keep your project agreement, messages, and attachments together so support can understand the issue.</p><Link className="chip" to="/resolution">Open resolution center</Link></article>
        </div>
        <article className="card" style={{ marginTop: 16 }}>
          <h2 style={{ fontSize: 22 }}>Responsible marketplace guidelines</h2>
          <p style={{ marginTop: 12 }}><strong>Keep agreements on JOBEX</strong><br /><span className="muted">Confirm scope changes in the project workspace and keep payment activity tied to milestones.</span></p>
          <p style={{ marginTop: 12 }}><strong>Protect personal information</strong><br /><span className="muted">Never share passwords, government IDs, or bank details in public profiles or conversations.</span></p>
          <p style={{ marginTop: 12 }}><strong>Report suspicious activity</strong><br /><span className="muted">Identify the profile, message, or project and include useful context without exposing private details.</span></p>
          <Link className="btn btn-secondary" to="/contact" style={{ marginTop: 12 }}>Report an issue</Link>
        </article>
        <div className="cta-band" style={{ marginTop: 20 }}>
          <div>
            <h2 style={{ fontSize: 26 }}>Need help with a project?</h2>
            <p style={{ color: "#cfcfcf", marginTop: 8 }}>Start with the related project or message so you can reference it in your report.</p>
          </div>
          <div className="row">
            <Link className="btn btn-secondary" to="/contact">Contact support</Link>
            <Link className="btn btn-primary" to="/help">Visit help center</Link>
          </div>
        </div>
      </div>
    </PublicShell>
  );
}

export function Help() {
  const [q, setQ] = useState("");
  const topics = [
    ["Hiring & projects", "Post a brief, compare proposals, and work in milestones.", "Explore hiring", "/help/milestones"],
    ["Freelancing", "Set up your profile, submit proposals, and deliver work.", "Explore freelancing", "/how-it-works"],
    ["Payments & billing", "Understand funding, invoices, and withdrawal timing.", "Explore payments", "/help/milestones"],
    ["Account & safety", "Manage sign-in, identity verification, and reporting.", "Explore account", "/trust"]
  ];
  const articles = [
    ["Fund and approve a milestone", "Payments · 4 min read", "/help/milestones"],
    ["Compare proposals using the same scope", "Hiring · 3 min read", "/how-it-works"],
    ["Set up your freelancer profile", "Freelancing · 5 min read", "/create-account"]
  ];
  return (
    <PublicShell>
      <div className="wrap page-intro">
        <p className="eyebrow">JOBEX support</p>
        <h1>Help center</h1>
        <p className="lede-soft">Search guides on hiring, finding work, payments, and keeping your account secure.</p>
        <div style={{ marginTop: 16 }}><SearchBox value={q} onChange={setQ} placeholder='Try "fund a milestone" or "update my profile"' /></div>
      </div>
      <div className="wrap page-body">
        <h2>Browse by topic</h2>
        <p className="muted">Find a starting point based on what you’re doing.</p>
        <div className="cat-grid">
          {topics.map(([title, text, action, to]) => (
            <article key={title} className="card"><h3 style={{ fontSize: 18 }}>{title}</h3><p className="muted" style={{ margin: "8px 0" }}>{text}</p><Link className="chip" to={to}>{action}</Link></article>
          ))}
        </div>
        <div className="split" style={{ marginTop: 20 }}>
          <article className="card">
            <h2 style={{ fontSize: 22 }}>Popular articles</h2>
            {articles.map(([title, meta, to]) => (
              <div key={title} className="spread" style={{ padding: "12px 0", borderTop: "1px solid var(--mist)" }}>
                <span><strong>{title}</strong><br /><span className="muted small">{meta}</span></span>
                <Link to={to}>Read guide</Link>
              </div>
            ))}
          </article>
          <article className="card">
            <h2 style={{ fontSize: 22 }}>Still need help?</h2>
            <p className="muted" style={{ margin: "8px 0 16px" }}>Tell support what you were trying to do and include the project name if relevant.</p>
            <Link className="btn btn-secondary" to="/contact">Contact support</Link>
          </article>
        </div>
        <h2 style={{ marginTop: 28 }}>Frequently asked questions</h2>
        <article className="card" style={{ marginTop: 12 }}><strong>Can I save a project before applying?</strong><p className="muted">Yes. Choose Save project to revisit the brief later.</p></article>
        <article className="card" style={{ marginTop: 10 }}><strong>Where are my invoices?</strong><p className="muted">Open Client Payments and select an invoice in the transaction history.</p></article>
      </div>
    </PublicShell>
  );
}

export function HelpArticle() {
  const [vote, setVote] = useState("");
  return (
    <PublicShell>
      <div className="wrap page-intro">
        <p className="eyebrow">Help center / Payments</p>
        <h1>Fund and approve a milestone</h1>
        <p className="lede-soft">4 min read · Updated Jun 14 · Applies to fixed-price contracts</p>
      </div>
      <div className="wrap page-body two">
        <aside className="card toc">
          <strong>On this page</strong>
          <a href="#before">Before funding</a>
          <a href="#fund">Fund the milestone</a>
          <a href="#review">Review submitted work</a>
          <a href="#approve">Approve and release payment</a>
          <Link className="chip" to="/help">Back to help center</Link>
        </aside>
        <div className="stack">
          <article className="card" id="before"><h2 style={{ fontSize: 22 }}>Before funding</h2><p style={{ marginTop: 8 }}>Check that the deliverable, deadline, and amount match your contract. Open the active project workspace and confirm the next milestone before recording a payment.</p></article>
          <article className="card" id="fund"><h2 style={{ fontSize: 22 }}>Fund the milestone</h2><p style={{ marginTop: 8 }}>Open Milestones in the project workspace, select the milestone, and review the payment amount. The milestone shows Funded once payment is confirmed.</p></article>
          <article className="card" id="review"><h2 style={{ fontSize: 22 }}>Review submitted work</h2><p style={{ marginTop: 8 }}>Check the files and notes against the agreed scope. If a change is needed, specify the affected deliverable and what needs to be revised.</p></article>
          <article className="card" id="approve"><h2 style={{ fontSize: 22 }}>Approve and release payment</h2><p style={{ marginTop: 8 }}>Approve only after reviewing the work. JOBEX marks the milestone approved and releases the payment. Open Client Payments for the transaction and invoice.</p></article>
          <article className="card">
            <h2 style={{ fontSize: 22 }}>Was this article helpful?</h2>
            <div className="row" style={{ marginTop: 10 }}>
              <button className="chip" type="button" onClick={() => setVote("yes")}>Yes, it helped{vote === "yes" ? " ✓" : ""}</button>
              <button className="chip" type="button" onClick={() => setVote("no")}>No, I need more help{vote === "no" ? " ✓" : ""}</button>
            </div>
          </article>
          <article className="card">
            <h2 style={{ fontSize: 22 }}>Related articles</h2>
            <div className="spread" style={{ marginTop: 10 }}><span><strong>Request a milestone revision</strong><br /><span className="muted">Review and delivery</span></span><Link to="/how-it-works">Read guide</Link></div>
            <div className="spread" style={{ marginTop: 10 }}><span><strong>Find a project invoice</strong><br /><span className="muted">Payments and billing</span></span><Link to="/client/payments">Read guide</Link></div>
          </article>
        </div>
      </div>
    </PublicShell>
  );
}

export function Contact() {
  const { user } = useJobex();
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    try {
      const result = await apiRequest("contact", { method: "POST", body: {
        name: form.get("name"),
        email: form.get("email"),
        category: form.get("category"),
        subject: form.get("subject"),
        message: form.get("message")
      } });
      setReference(String(result.id));
      setSent(true);
    } catch (requestError) { setError(requestError.message); }
  }
  return (
    <PublicShell>
      <div className="wrap page-intro">
        <p className="eyebrow">Help center / Contact</p>
        <h1>Contact us</h1>
        <p className="lede-soft">Send a question to JOBEX Support. Include your project name if you have one.</p>
      </div>
      <div className="wrap page-body profile-grid">
        {sent ? (
          <article className="card">
            <p className="eyebrow">Saved inquiry</p>
            <h2>Inquiry received</h2>
            <p className="muted" style={{ marginTop: 8 }}>Your message was stored in the database. Reference #{reference}.</p>
            <Link to="/help">Return to help center</Link>
          </article>
        ) : (
          <form className="card stack" onSubmit={submit}>
            <h2 style={{ fontSize: 22 }}>Send a support inquiry</h2>
            <div className="split">
              <label className="field"><span>Name</span><input className="control" name="name" defaultValue={user?.name || ""} required /></label>
              <label className="field"><span>Email</span><input className="control" name="email" type="email" defaultValue={user?.email || ""} required /></label>
            </div>
            <label className="field"><span>Inquiry category</span>
              <select className="control" name="category" defaultValue="project"><option value="project">Project or milestone support</option><option value="account">Account</option><option value="payments">Payments</option></select>
            </label>
            <label className="field"><span>Subject</span><input className="control" name="subject" required /></label>
            <label className="field"><span>Message</span><textarea className="control" name="message" required /></label>
            {error ? <p className="field-error" role="alert">{error}</p> : null}
            <button className="btn btn-primary" type="submit">Send inquiry</button>
          </form>
        )}
        <aside className="stack">
          <article className="card">
            <h2 style={{ fontSize: 20 }}>Support options</h2>
            <p style={{ marginTop: 8 }}><strong>Email</strong><br />support@jobex.example</p>
            <p style={{ marginTop: 8 }}><strong>Support hours</strong><br />Mon–Fri · 09:00–17:00 UTC</p>
            <p style={{ marginTop: 8 }}><strong>Project disputes</strong><br />Use the Resolution Center for work already in progress. <Link to="/resolution">Open</Link></p>
          </article>
        </aside>
      </div>
    </PublicShell>
  );
}

const terms = [
  ["1. Using JOBEX", "Explain eligibility, account registration, and responsibilities when using the marketplace."],
  ["2. Client and freelancer roles", "Describe the responsibilities of people posting projects, submitting proposals, and working under a contract."],
  ["3. Projects and milestones", "Set out how project terms, deliverables, changes, approvals, and project closure are recorded."],
  ["4. Payments and fees", "Describe milestone funding, payment release, marketplace fees, refunds, and invoices."],
  ["5. Responsible use", "Summarize prohibited conduct, misuse of the platform, and reporting options."],
  ["6. Disputes and account changes", "Outline what happens when a dispute is raised or an account is restricted, closed, or deactivated."]
];

const privacy = [
  ["1. Information we collect", "Describe profile, contact, identity verification, project, and transaction information."],
  ["2. How information is used", "Explain account access, marketplace discovery, contract collaboration, support, and security."],
  ["3. What other users can see", "Distinguish public profile details from private contact information, documents, messages, and payment data."],
  ["4. Sharing and retention", "Outline service providers, permitted disclosures, and how long different categories of data are retained."],
  ["5. Your choices and rights", "Describe privacy controls, notification preferences, data export requests, corrections, and account deletion."],
  ["6. Contact and updates", "Explain how to ask privacy questions and how material policy updates are shared."]
];

function Legal({ kicker, title, lead, sections }) {
  return (
    <PublicShell>
      <div className="wrap page-intro">
        <p className="eyebrow">{kicker}</p>
        <h1>{title}</h1>
        <p className="lede-soft">{lead}</p>
      </div>
      <div className="wrap page-body two">
        <aside className="card toc">
          <strong>On this page</strong>
          {sections.map(([heading]) => <a key={heading} href={`#${heading}`}>{heading.replace(/^\d+\.\s/, (m) => m.slice(0, 2) + " ")}</a>)}
        </aside>
        <div className="stack">
          <p className="legal-note"><strong>Wireframe copy · pending legal review.</strong> This outline is illustrative and is not the final legal text.</p>
          {sections.map(([heading, text]) => (
            <article key={heading} id={heading} className="card"><h2 style={{ fontSize: 22 }}>{heading}</h2><p className="muted" style={{ marginTop: 8 }}>{text}</p></article>
          ))}
          <article className="card">
            <h2 style={{ fontSize: 22 }}>Questions about this document?</h2>
            <p className="muted" style={{ margin: "8px 0 12px" }}>Contact JOBEX Support for help finding the right policy or account information.</p>
            <Link className="btn btn-secondary" to="/contact">Contact support</Link>
          </article>
        </div>
      </div>
    </PublicShell>
  );
}

export function Terms() {
  return <Legal kicker="Legal / Terms" title="Terms of service" lead="An outline of the rules for using JOBEX as a client or freelancer." sections={terms} />;
}
export function Privacy() {
  return <Legal kicker="Legal / Privacy" title="Privacy policy" lead="An outline of how JOBEX uses account, marketplace, and payment information." sections={privacy} />;
}
