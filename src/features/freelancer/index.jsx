import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { apiRequest } from "../../api";
import { Logo, useJobex } from "../../shared/ui";

const WORK = [
  ["/freelancer", "Dashboard"],
  ["/freelancer/profile", "Profile"],
  ["/freelancer/portfolio", "Portfolio"],
  ["/freelancer/proposals", "Proposals"],
  ["/freelancer/saved", "Saved projects"],
  ["/freelancer/contracts", "Contracts"],
  ["/freelancer/earnings", "Earnings"]
];
export function FreelancerShell({ children, active }) {
  const { user, signOut } = useJobex();
  const [workspaceSlug, setWorkspaceSlug] = useState("");
  useEffect(() => {
    if (!user) return;
    apiRequest("contracts").then(({ data }) => setWorkspaceSlug(data[0]?.projectSlug || "")).catch(() => setWorkspaceSlug(""));
  }, [user]);
  const displayName = user?.name || "Freelancer";
  const account = [
    [workspaceSlug ? `/work/${workspaceSlug}/messages` : "/freelancer/contracts", "Messages"],
    ["/notifications", "Notifications"],
    ["/settings", "Account settings"]
  ];
  const item = (to, label) => (
    <NavLink key={to} to={to} end={to === "/freelancer"} className={({ isActive }) => (active ? (to === active ? "active" : "") : isActive ? "active" : "")}>{label}</NavLink>
  );
  return (
    <div className="ws">
      <header className="ws-bar">
        <div className="ws-brand"><Logo /><span>Freelancer workspace</span></div>
        <div className="ws-tools">
          <Link to={workspaceSlug ? `/work/${workspaceSlug}/messages` : "/freelancer/contracts"}>Messages</Link>
          <Link to="/notifications">Notifications</Link>
          <span className="who"><i>{displayName.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase()}</i> {displayName}</span>
          {user ? <button className="linky" type="button" onClick={signOut}>Sign out</button> : null}
        </div>
      </header>
      <aside className="ws-side">
        <p className="eyebrow">Workspace</p>
        <nav>{WORK.map(([to, label]) => item(to, label))}</nav>
        <p className="eyebrow" style={{ marginTop: 16 }}>Account</p>
        <nav>{account.map(([to, label]) => item(to, label))}</nav>
        {user ? <button className="back-link" type="button" onClick={signOut}>Sign out</button> : null}
      </aside>
      <main className="ws-main">{children}</main>
    </div>
  );
}

function Head({ kicker, title, lede, action }) {
  return (
    <div className="ws-head">
      <div>
        <p className="eyebrow">{kicker}</p>
        <h1>{title}</h1>
        {lede ? <p className="lede">{lede}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function FreelancerHome() {
  const { user } = useJobex();
  const [contracts, setContracts] = useState([]);
  const [proposals, setProposals] = useState([]);
  const [payments, setPayments] = useState([]);
  const [portfolio, setPortfolio] = useState([]);
  const [projects, setProjects] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [steps, setSteps] = useState([]);
  useEffect(() => {
    let active = true;
    Promise.allSettled([apiRequest("contracts"), apiRequest("proposals"), apiRequest("payments"), apiRequest("portfolio"), apiRequest("projects"), apiRequest("notifications")]).then(async ([contractResult, proposalResult, paymentResult, portfolioResult, projectResult, notificationResult]) => {
      if (!active) return;
      const contractRows = contractResult.status === "fulfilled" ? contractResult.value.data : [];
      if (contractResult.status === "fulfilled") setContracts(contractRows);
      if (proposalResult.status === "fulfilled") setProposals(proposalResult.value.data);
      if (paymentResult.status === "fulfilled") setPayments(paymentResult.value.data);
      if (portfolioResult.status === "fulfilled") setPortfolio(portfolioResult.value.data);
      if (projectResult.status === "fulfilled") setProjects(projectResult.value.data);
      if (notificationResult.status === "fulfilled") setNotifications(notificationResult.value.data.slice(0, 3));
      if (contractRows[0]?.projectSlug) {
        try { const result = await apiRequest("steps", { params: { project: contractRows[0].projectSlug } }); if (active) setSteps(result.data); }
        catch { if (active) setSteps([]); }
      }
    });
    return () => { active = false; };
  }, []);
  const activeContract = contracts.find((contract) => contract.status === "active");
  const succeeded = payments.filter((payment) => payment.status === "succeeded");
  const proposalCounts = Object.groupBy ? Object.groupBy(proposals, (proposal) => proposal.status) : proposals.reduce((result, proposal) => { (result[proposal.status] ||= []).push(proposal); return result; }, {});
  const recommendations = projects.filter((project) => !proposals.some((proposal) => proposal.projectSlug === project.slug)).slice(0, 3);
  const currentStep = steps.find((step) => step.status !== "completed");
  return (
    <FreelancerShell>
      <Head kicker="Freelancer workspace" title="Freelancer Dashboard" lede={`Welcome back, ${user?.name || ""}. Here is what needs your attention today.`} action={<span className="step-nav-end"><Link className="btn btn-line" to="/freelancer/profile">Edit profile</Link><Link className="btn btn-primary" to="/freelancer/recommended">Browse projects</Link></span>} />
      <section className="stat-row">
        <article className="stat dark"><p>Portfolio samples</p><strong>{portfolio.length}</strong><span>Saved on your profile</span></article>
        <article className="stat"><p>Active contracts</p><strong>{contracts.filter((contract) => contract.status === "active").length}</strong><span>{currentStep ? `Next: ${currentStep.title}` : "No pending milestones"}</span></article>
        <article className="stat"><p>Open proposals</p><strong>{(proposalCounts.submitted || []).length + (proposalCounts.shortlisted || []).length}</strong><span>{(proposalCounts.shortlisted || []).length} shortlisted</span></article>
        <article className="stat"><p>Recorded earnings</p><strong>${succeeded.reduce((total, payment) => total + Number(payment.amount), 0).toFixed(2)}</strong><span>Successful payments only</span></article>
      </section>
      <div className="brief-layout" style={{ marginTop: 12 }}>
        <div className="stack">
          <article className="attn">
            {activeContract ? <><div className="attn-row"><div><p>Active contract</p><strong>{activeContract.clientName}</strong></div><span className="pill">{activeContract.status}</span></div>
              <div><strong>{activeContract.projectTitle}</strong><p>${Number(activeContract.amount).toFixed(2)} contract · {steps.filter((step) => step.status === "completed").length} of {steps.length} milestones completed</p></div>
              <div className="track"><i style={{ width: `${steps.length ? steps.filter((step) => step.status === "completed").length / steps.length * 100 : 0}%` }} /></div>
              <div className="step-nav-end"><Link className="btn btn-secondary" to={`/work/${activeContract.projectSlug}`}>Open workspace</Link><Link className="btn btn-secondary" to={`/work/${activeContract.projectSlug}/messages`}>Message client</Link></div></> : <p className="hint">No active contracts right now.</p>}
          </article>
          <article className="panel">
            <h2>Recommended projects</h2>
            <p className="hint">Based on your skills and availability.</p>
            {recommendations.map((project) => <div className="review-row" key={project.id}><div><strong>{project.title}</strong><p className="hint">{project.categoryName} · {project.budget} · {project.timing}</p></div><Link className="btn btn-line" to={`/projects/${project.slug}`}>View project</Link></div>)}
            {recommendations.length === 0 ? <p className="hint">No new projects are available to recommend.</p> : null}
          </article>
        </div>
        <aside className="stack">
          <article className="panel">
            <h2>Next actions</h2>
            <p className="hint">Prioritized around deadlines.</p>
            {currentStep ? <><div className="mile"><strong>{currentStep.title}</strong><p className="hint">{currentStep.dueDate || "No due date"} · {activeContract?.projectTitle}</p></div><Link className="btn btn-primary" to={activeContract ? `/work/${activeContract.projectSlug}/milestones` : "/freelancer/contracts"}>Open milestone</Link></> : null}
            <div className="mile"><strong>Finish your profile</strong><p className="hint">Add a second portfolio case study.</p></div>
            <Link className="btn btn-line" to="/freelancer/portfolio/new">Add portfolio project</Link>
          </article>
          <article className="panel">
            <h2>Notifications</h2>
            {notifications.map((item) => <div className="mile" key={item.id}><strong>{item.readAt ? "Read" : "Unread"} · {item.title}</strong><p>{item.body}</p></div>)}
            {notifications.length === 0 ? <p className="hint">No notifications.</p> : null}
            <Link className="btn btn-line" to="/notifications">View notifications</Link>
          </article>
        </aside>
      </div>
    </FreelancerShell>
  );
}

export function EditProfile() {
  const [profile, setProfile] = useState({ name: "", title: "", bio: "", rate: "", city: "", availability: "available", skills: [] });
  const [message, setMessage] = useState("");
  const [skillDraft, setSkillDraft] = useState("");
  const [error, setError] = useState("");
  useEffect(() => { apiRequest("profile").then(({ data }) => setProfile((current) => ({ ...current, ...data, rate: String(data.rate ?? ""), skills: data.skills || [] }))).catch((requestError) => setError(requestError.message)); }, []);
  async function saveProfile(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const values = Object.fromEntries(form.entries());
    try { await apiRequest("profile", { method: "POST", body: { ...values, skills: profile.skills } }); setMessage("Profile saved to the database."); setError(""); }
    catch (requestError) { setMessage(""); setError(requestError.message); }
  }
  return (
    <FreelancerShell active="/freelancer/profile">
      <Head kicker="Freelancer workspace" title="Edit Profile" lede="Update what clients see when they open your freelancer profile." action={<span className="step-nav-end"><Link className="btn btn-line" to={profile.slug ? `/talent/${profile.slug}` : "/talent"}>Preview profile</Link><button className="btn btn-primary" type="submit" form="freelancer-profile">Save changes</button></span>} />
      <div className="brief-layout">
        <div className="stack">
          <form id="freelancer-profile" className="panel" onSubmit={saveProfile}>
            <h2>Professional information</h2>
            <p className="hint">Use a title that describes the work you do best.</p>
            <div className="pair">
              <label className="field"><span>Display name</span><input className="control" name="name" value={profile.name || ""} onChange={(event) => setProfile({ ...profile, name: event.target.value })} /></label>
              <label className="field"><span>Professional title</span><input className="control" name="title" value={profile.title || profile.role || ""} onChange={(event) => setProfile({ ...profile, title: event.target.value })} /></label>
            </div>
            <label className="field"><span>Biography</span><textarea className="control" name="bio" value={profile.bio || ""} onChange={(event) => setProfile({ ...profile, bio: event.target.value })} /></label>
            <p className="hint">Skills (saved to your freelancer profile)</p>
            <div className="chips">{profile.skills.map((skill) => <button className="chip" key={skill} type="button" title={`Remove ${skill}`} onClick={() => setProfile({ ...profile, skills: profile.skills.filter((item) => item !== skill) })}>{skill} ×</button>)}</div>
            <div className="row"><input className="control" aria-label="Add a skill" placeholder="Add a skill" value={skillDraft} onChange={(event) => setSkillDraft(event.target.value)} /><button className="btn btn-line" type="button" disabled={!skillDraft.trim()} onClick={() => { const skill = skillDraft.trim(); if (!profile.skills.includes(skill)) setProfile({ ...profile, skills: [...profile.skills, skill] }); setSkillDraft(""); }}>Add skill</button></div>
          </form>
          <form className="panel" onSubmit={saveProfile}>
            <h2>Experience, pricing & availability</h2>
            <div className="pair">
              <p className="hint">Experience history is not stored in the current profile schema.</p>
              <label className="field"><span>Hourly rate (USD)</span><input className="control" name="rate" value={profile.rate || ""} onChange={(event) => setProfile({ ...profile, rate: event.target.value })} /></label>
            </div>
            <label className="field"><span>City</span><input className="control" name="city" value={profile.city || ""} onChange={(event) => setProfile({ ...profile, city: event.target.value })} /></label>
            <label className="field"><span>Availability</span><select className="control" name="availability" value={profile.availability || "available"} onChange={(event) => setProfile({ ...profile, availability: event.target.value })}><option value="available">Available</option><option value="busy">Busy</option></select></label>
            <div className="step-nav-end"><button className="btn btn-primary" type="submit">Save changes</button></div>
            {message ? <p className="ok-line" role="status">{message}</p> : null}
            {error ? <p className="field-error" role="alert">{error}</p> : null}
          </form>
        </div>
        <aside className="stack">
          <article className="panel">
            <p className="eyebrow">Public preview</p>
            <p className="hint">[ Profile image ]</p>
            <h2>{profile.name || "Your name"}</h2>
            <p>{profile.title || "Professional title"}</p>
            <p className="hint">${profile.rate || "—"}/hr · {profile.availability}</p>
            <div className="chips">{profile.skills.map((skill) => <span className="chip" key={skill}>{skill}</span>)}</div>
            <Link className="btn btn-line" to={profile.slug ? `/talent/${profile.slug}` : "/talent"}>Open full preview</Link>
          </article>
          <article className="panel">
            <h2>Availability is visible</h2>
            <p>Clients can see your hourly rate and when you’re available.</p>
          </article>
        </aside>
      </div>
    </FreelancerShell>
  );
}

export function Portfolio() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  async function removeItem(id) {
    if (!window.confirm("Delete this portfolio entry?")) return;
    try {
      await apiRequest("portfolio", { method: "DELETE", params: { id } });
      setItems((current) => current.filter((item) => String(item.id) !== String(id)));
    } catch (requestError) { setError(requestError.message); }
  }
  useEffect(() => { apiRequest("portfolio").then(({ data }) => setItems(data)).catch((requestError) => setError(requestError.message)); }, []);
  return (
    <FreelancerShell active="/freelancer/portfolio">
      <Head kicker="Freelancer workspace / Profile" title="Portfolio Management" lede="Portfolio entries are stored in your account. Reordering and file uploads are not configured." action={<Link className="btn btn-primary" to="/freelancer/portfolio/new">Add portfolio project</Link>} />
      <div className="ws-head">
        <div><h2>Portfolio projects</h2><p className="hint">{items.length} projects saved in your portfolio.</p></div>
      </div>
      <div className="folio">
        {items.map((item) => (
          <article className="panel" key={item.id}>
            <div className="review-row" style={{ borderTop: 0 }}><strong>{item.title}</strong><span className="ok pill-ok">Saved</span></div>
            <p>{item.description}</p>
            {item.mediaUrl ? <a href={item.mediaUrl} target="_blank" rel="noreferrer">Open external media link</a> : <p className="hint">No media URL saved.</p>}
            <div className="step-nav-end"><Link className="btn btn-line" to={`/freelancer/portfolio/${item.id}`}>View details</Link><button className="btn btn-line" type="button" onClick={() => removeItem(item.id)}>Delete</button></div>
          </article>
        ))}
        {error ? <p className="field-error">{error}</p> : null}
        {items.length === 0 ? <p className="panel">No portfolio entries have been saved.</p> : null}
      </div>
      <article className="tip" style={{ marginTop: 14 }}>
        <h2>Add work samples</h2>
        <p>Only text and an optional external media URL can currently be saved. Uploads and publication controls are unavailable.</p>
        <Link className="btn btn-primary" to="/freelancer/portfolio/new">Add portfolio project</Link>
      </article>
    </FreelancerShell>
  );
}

export function AddPortfolio() {
  const nav = useNavigate();
  const [error, setError] = useState("");
  async function savePortfolio(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await apiRequest("portfolio", { method: "POST", body: { title: form.get("title"), description: form.get("description"), mediaUrl: form.get("mediaUrl") } });
      nav("/freelancer/portfolio");
    } catch (requestError) { setError(requestError.message); }
  }
  return (
    <FreelancerShell active="/freelancer/portfolio">
      <Head kicker="Freelancer workspace / Portfolio" title="Add Portfolio Project" lede="Save a title, description, and optional external media link." action={<span className="step-nav-end"><Link className="btn btn-line" to="/freelancer/portfolio">Back to portfolio</Link><button className="btn btn-primary" type="submit" form="portfolio-form">Save portfolio project</button></span>} />
      <div className="brief-layout">
        <div className="stack">
          <form id="portfolio-form" className="panel" onSubmit={savePortfolio}>
            <h2>Project information</h2>
            <p className="hint">A clear title and a short summary help clients understand your work.</p>
            <label className="field"><span>Project title</span><input className="control" name="title" required /></label>
            <label className="field"><span>Project description</span><textarea className="control" name="description" /></label>
            <label className="field"><span>Media URL (optional)</span><input className="control" name="mediaUrl" type="url" placeholder="https://…" /></label>
            {error ? <p className="field-error">{error}</p> : null}
          </form>
          <article className="panel">
            <h2>Media</h2>
            <p>Secure file uploads are not configured. Add a public media URL above if you have one.</p>
          </article>
        </div>
        <aside className="stack">
          <article className="panel">
            <h2>Saving</h2>
            <p>Portfolio entries are saved to your account. Separate draft and publication states are not supported.</p>
            <button className="btn btn-primary" type="submit" form="portfolio-form">Save portfolio project</button>
          </article>
          <article className="panel">
            <h2>Avoid confidential details</h2>
            <p>Share only work samples you have permission to publish.</p>
          </article>
        </aside>
      </div>
    </FreelancerShell>
  );
}

export function PortfolioDetail() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    apiRequest("portfolio").then(({ data }) => setItem(data.find((entry) => String(entry.id) === String(id)) || null)).catch((requestError) => setError(requestError.message));
  }, [id]);
  return (
    <FreelancerShell active="/freelancer/portfolio">
      <Head kicker="Freelancer workspace / Portfolio" title={item?.title || "Portfolio Project Details"} lede="Your saved portfolio entry." action={<Link className="btn btn-line" to="/freelancer/portfolio">Back to portfolio</Link>} />
      {error ? <p className="field-error">{error}</p> : item ? <article className="panel"><h2>{item.title}</h2><p>{item.description || "No description saved."}</p>{item.mediaUrl ? <p><a href={item.mediaUrl} target="_blank" rel="noreferrer">Open external media link</a></p> : <p className="hint">No media URL saved.</p>}</article> : <p className="panel">Portfolio entry not found.</p>}
    </FreelancerShell>
  );
}

export function Recommended() {
  const { toggleSave } = useJobex();
  const [profile, setProfile] = useState({ skills: [] });
  const [projects, setProjects] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([apiRequest("profile"), apiRequest("projects")]).then(([profileResult, projectResult]) => {
      setProfile(profileResult.data || { skills: [] });
      setProjects(projectResult.data);
    }).catch((requestError) => setError(requestError.message));
  }, []);
  const skills = profile.skills || [];
  const rows = projects.map((project) => {
    const overlap = (project.skills || []).filter((skill) => skills.includes(skill));
    return { ...project, overlap };
  }).sort((a, b) => b.overlap.length - a.overlap.length);
  return (
    <FreelancerShell active="/freelancer">
      <Head kicker="Freelancer workspace / Dashboard" title="Recommended Projects" lede="Open briefs are ranked by overlap with the skills saved on your profile." action={<Link className="btn btn-primary" to="/freelancer/profile">Edit profile</Link>} />
      {error ? <p className="field-error" role="alert">{error}</p> : null}
      <article className="tip">
        <p className="eyebrow">Based on your profile</p>
        <div className="chips">{skills.length ? skills.map((skill) => <span className="chip" key={skill}>{skill}</span>) : <span className="hint">Add skills to improve matching.</span>}</div>
      </article>
      <div className="stack" style={{ marginTop: 12 }}>
        {rows.map((project) => (
          <article className="panel" key={project.slug}>
            <div className="review-row" style={{ borderTop: 0 }}>
              <div><strong>{project.title}</strong><p className="hint">{project.categoryName} · {project.client} · {project.budget} · {project.timing}</p><p className="ok">{project.overlap.length ? "Skill overlap" : "Open brief"}</p><p>{project.overlap.length ? `Matches ${project.overlap.join(", ")}.` : project.summary}</p></div>
              <span className="step-nav-end"><Link className="btn btn-night" to={`/projects/${project.slug}`}>View brief</Link><button className="btn btn-night" type="button" onClick={() => toggleSave("projects", project.slug)}>Save project</button></span>
            </div>
          </article>
        ))}
        {rows.length === 0 ? <p className="panel">No open projects are available.</p> : null}
      </div>
    </FreelancerShell>
  );
}

export function SubmitProposal() {
  const nav = useNavigate();
  const [searchParams] = useSearchParams();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [sending, setSending] = useState(false);
  const projectSlug = searchParams.get("project") || "";
  const [project, setProject] = useState(null);
  const [draft, setDraft] = useState({ coverLetter: "", approach: "", amount: "", days: "" });
  useEffect(() => {
    apiRequest("projects", { params: { slug: projectSlug } }).then(({ data }) => setProject(data[0] || null)).catch((requestError) => setError(requestError.message));
    apiRequest("records", { params: { type: "proposal_draft", key: projectSlug } }).then(({ data }) => { if (data[0]?.payload?.values) setDraft(data[0].payload.values); }).catch(() => {});
  }, [projectSlug]);
  async function saveDraft() {
    setError(""); setNotice("");
    try {
      await apiRequest("records", { method: "POST", params: { type: "proposal_draft" }, body: { key: projectSlug, payload: { values: draft, savedAt: new Date().toISOString() } } });
      setNotice("Proposal draft saved to your account.");
    } catch (requestError) { setError(requestError.message); }
  }
  async function submitProposal(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSending(true); setError("");
    try {
      await apiRequest("proposals", { method: "POST", body: {
        projectSlug,
        coverLetter: `${form.get("coverLetter")}\n\nApproach: ${form.get("approach")}`,
        amount: form.get("amount"),
        estimatedDays: Number.parseInt(String(form.get("days")), 10) || 21
      } });
      nav("/freelancer/proposals/submitted?project=" + encodeURIComponent(projectSlug));
    } catch (requestError) { setError(requestError.message); }
    finally { setSending(false); }
  }
  return (
    <FreelancerShell active="/freelancer/proposals">
      <Head kicker="Freelancer workspace / Browse projects" title="Submit Proposal" lede="Respond to the selected live brief with a clear plan, price, and delivery estimate." action={<span className="step-nav-end"><button className="btn btn-night" type="button" onClick={saveDraft}>Save draft</button><button className="btn btn-primary" type="submit" form="proposal-form" disabled={sending || !project}>Submit proposal</button></span>} />
      <p className="hint">01 Write proposal · 02 Review pricing & milestones · 03 Submit</p>
      {error ? <p className="field-error" role="alert">{error}</p> : null}{notice ? <p className="ok-line" role="status">{notice}</p> : null}
      <div className="brief-layout" style={{ marginTop: 12 }}>
        <div className="stack">
          <form id="proposal-form" className="panel" onSubmit={submitProposal}>
            <input type="hidden" name="projectSlug" value={projectSlug} />
            <h2>Your proposal</h2>
            <p className="hint">Explain what you’ll do and what the client receives.</p>
            <label className="field"><span>Cover letter</span><textarea className="control" name="coverLetter" value={draft.coverLetter} onChange={(event) => setDraft({ ...draft, coverLetter: event.target.value })} required /></label>
            <label className="field"><span>Proposed approach</span><textarea className="control" name="approach" value={draft.approach} onChange={(event) => setDraft({ ...draft, approach: event.target.value })} required /></label>
            <div className="pair">
              <label className="field"><span>Total proposal (USD)</span><input className="control" name="amount" type="number" min="0.01" step="0.01" value={draft.amount} onChange={(event) => setDraft({ ...draft, amount: event.target.value })} required /></label>
              <label className="field"><span>Estimated delivery (days)</span><input className="control" name="days" value={draft.days} onChange={(event) => setDraft({ ...draft, days: event.target.value })} type="number" min="1" max="365" required /></label>
            </div>
          </form>
          <article className="panel">
            <h2>Milestones</h2>
            <p className="hint">Milestones are created by the client after contract acceptance. They are not submitted as part of this proposal form.</p>
          </article>
          <article className="panel">
            <h2>Attachments</h2>
            <p className="hint">Secure proposal file uploads are not configured.</p>
            <div className="step-nav-end"><button className="btn btn-line" type="button" disabled>Attachments unavailable</button><button className="btn btn-primary" type="submit" form="proposal-form" disabled={sending || !project}>{sending ? "Submitting…" : "Submit proposal"}</button></div>
          </article>
        </div>
        <aside className="stack">
          <article className="panel">
            <p className="eyebrow">Project brief</p>
            <h2>{project?.title || "Project brief unavailable"}</h2>
            <p>{project?.client || "Client details unavailable"}</p>
            <p className="hint">Budget estimate · {project?.budget || "—"}</p>
            <p className="hint">Category · {project?.categoryName || "—"}</p>
            <p className="hint">Timeline · {project?.timing || "—"}</p>
            <Link className="btn btn-line" to={`/projects/${projectSlug}`}>View project details</Link>
          </article>
          <article className="panel">
            <h2>Review checklist</h2>
            <p>Check that dates, deliverables, and pricing match the brief. You’ll review your complete proposal before it is sent.</p>
            <p className="hint">Proposal total: {draft.amount ? `$${Number(draft.amount).toFixed(2)}` : "not entered"}</p>
          </article>
        </aside>
      </div>
    </FreelancerShell>
  );
}

export function ProposalSubmitted() {
  const [searchParams] = useSearchParams();
  const projectSlug = searchParams.get("project") || "";
  const [proposal, setProposal] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { if (projectSlug) apiRequest("proposals", { params: { project: projectSlug } }).then(({ data }) => setProposal(data[0] || null)).catch((requestError) => setError(requestError.message)); }, [projectSlug]);
  return (
    <FreelancerShell active="/freelancer/proposals">
      <Head kicker="Freelancer workspace / Proposals" title="Proposal Submission" lede="Submission status is loaded from your saved proposal." action={proposal ? <Link className="btn btn-primary" to={`/freelancer/proposals/${proposal.id}/edit`}>View my proposal</Link> : null} />
      {error ? <p className="field-error" role="alert">{error}</p> : null}
      <div className="brief-layout">
        <article className="panel">
          <p className="pill">{proposal?.status || "Not found"}</p>
          <h2>{proposal?.projectTitle || "Proposal not found"}</h2>
          <div className="mile"><strong>{proposal ? `$${Number(proposal.amount).toFixed(2)} proposal` : "No submitted proposal found"}</strong><p className="hint">{proposal ? `${proposal.estimatedDays} days · ${proposal.createdAt}` : "Check My Proposals to confirm its status."}</p></div>
          <p>Proposal content and status are stored in the account database.</p>
          <Link className="btn btn-primary" to="/freelancer/proposals">Go to My Proposals</Link>
        </article>
        <article className="tip">
          <h2>What happens next?</h2>
          <div className="mile"><strong>01 Client reviews</strong><p>Watch for viewed or shortlisted status.</p></div>
          <div className="mile"><strong>02 Discuss the scope</strong><p>Reply to any questions in the project thread.</p></div>
          <div className="mile"><strong>03 Confirm a contract</strong><p>Start work once the first milestone is funded.</p></div>
        </article>
      </div>
    </FreelancerShell>
  );
}

export function MyProposals() {
  const [filter, setFilter] = useState("All");
  const [proposals, setProposals] = useState([]);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("recent");
  useEffect(() => { apiRequest("proposals").then(({ data }) => setProposals(data)).catch(() => setProposals([])); }, []);
  const statuses = ["All", ...new Set(proposals.map((proposal) => proposal.status))];
  const visibleProposals = proposals.filter((proposal) => (filter === "All" || proposal.status === filter) && proposal.projectTitle.toLowerCase().includes(query.toLowerCase())).sort((a, b) => sort === "amount" ? Number(b.amount) - Number(a.amount) : new Date(b.createdAt) - new Date(a.createdAt));
  return (
    <FreelancerShell>
      <Head kicker="Freelancer workspace" title="My Proposals" lede="Follow every proposal from first submission through the client’s decision." action={<Link className="btn btn-primary" to="/freelancer/recommended">Browse projects</Link>} />
      <div className="filter-pills amber">
        {statuses.map((status) => <button key={status} type="button" className={filter === status ? "on" : ""} onClick={() => setFilter(status)}>{status === "All" ? `All (${proposals.length})` : `${status} (${proposals.filter((item) => item.status === status).length})`}</button>)}
      </div>
      <div className="pair">
        <label className="field"><span>Search</span><input className="control" placeholder="Search by project" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
        <label className="field"><span>Sort</span><select className="control" value={sort} onChange={(event) => setSort(event.target.value)}><option value="recent">Recently submitted</option><option value="amount">Highest amount</option></select></label>
      </div>
      <article className="panel">
        <h2>Proposal history</h2>
        <p className="hint">Each row shows the most recent client activity.</p>
        <div className="table-card">
          <div className="table-head prop-row"><span>Project / client</span><span>Status</span><span>Your proposal</span><span>Delivery estimate</span><span>Last update</span><span>Action</span></div>
          {visibleProposals.map((proposal) => (
            <div className="table-row prop-row" key={proposal.id}>
              <strong>{proposal.projectTitle}</strong><span>{proposal.status}</span><span>${proposal.amount}</span><span>{proposal.estimatedDays} days</span><span>{proposal.createdAt}</span>
              <Link className="btn btn-line" to={`/freelancer/proposals/${proposal.id}/edit`}>View</Link>
            </div>
          ))}
          {visibleProposals.length === 0 ? <p className="hint">No proposals match this filter.</p> : null}
        </div>
      </article>
      <article className="panel" style={{ marginTop: 12 }}>
        <h2>Keep your work in one place</h2>
        <p>Accepted proposals move into My Contracts. Open the related workspace to track milestones and share files.</p>
      </article>
    </FreelancerShell>
  );
}

export function EditProposal() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [proposal, setProposal] = useState(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [amount, setAmount] = useState("");
  const [days, setDays] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    apiRequest("proposals").then(({ data }) => {
      const current = data.find((item) => String(item.id) === String(id));
      setProposal(current || null);
      if (current) { setCoverLetter(current.coverLetter); setAmount(String(current.amount)); setDays(String(current.estimatedDays)); }
    }).catch((requestError) => setError(requestError.message));
  }, [id]);
  async function saveProposal(event) {
    event.preventDefault(); setSaving(true); setError("");
    try { await apiRequest("proposals", { method: "PATCH", body: { id: proposal.id, coverLetter, amount, estimatedDays: Number(days) } }); navigate("/freelancer/proposals"); }
    catch (requestError) { setError(requestError.message); }
    finally { setSaving(false); }
  }
  return (
    <FreelancerShell active="/freelancer/proposals">
      <Head kicker="Freelancer workspace / Proposals" title="Edit Proposal" lede={proposal ? `${proposal.projectTitle} · ${proposal.status}` : "Load an editable pending proposal."} />
      {error ? <p className="field-error" role="alert">{error}</p> : null}
      {!proposal ? <article className="panel"><p className="hint">{error ? "Could not load proposal." : "Loading proposal or no proposal found."}</p><Link to="/freelancer/proposals">Back to proposals</Link></article> : <form className="panel" onSubmit={saveProposal}>
        <h2>{proposal.projectTitle}</h2>
        <p className="hint">Only submitted or shortlisted proposals can be edited. File attachments are not supported.</p>
        <label className="field"><span>Cover letter and approach</span><textarea className="control" required value={coverLetter} onChange={(event) => setCoverLetter(event.target.value)} /></label>
        <div className="pair"><label className="field"><span>Proposal amount (USD)</span><input className="control" type="number" min="0.01" step="0.01" required value={amount} onChange={(event) => setAmount(event.target.value)} /></label><label className="field"><span>Estimated delivery (days)</span><input className="control" type="number" min="1" max="365" required value={days} onChange={(event) => setDays(event.target.value)} /></label></div>
        {!["submitted", "shortlisted"].includes(proposal.status) ? <p className="field-error">This proposal can no longer be edited.</p> : null}
        <button className="btn btn-primary" type="submit" disabled={saving || !["submitted", "shortlisted"].includes(proposal.status)}>{saving ? "Saving…" : "Save proposal changes"}</button>
        <Link className="btn btn-night" to="/freelancer/proposals">Cancel</Link>
      </form>}
    </FreelancerShell>
  );
}

export function SavedProjects() {
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("recent");
  const { toggleSave } = useJobex();
  const [rows, setRows] = useState([]);
  useEffect(() => {
    Promise.all([apiRequest("saved"), apiRequest("projects")]).then(([saved, projects]) => {
      const savedSlugs = new Set(saved.data.filter((item) => item.type === "project").map((item) => item.slug));
      setRows(projects.data.filter((project) => savedSlugs.has(project.slug)));
    }).catch(() => setRows([]));
  }, []);
  return (
    <FreelancerShell>
      <Head kicker="Freelancer workspace" title="Saved Projects" lede="Keep track of projects you want to revisit or apply to later." action={<Link className="btn btn-primary" to="/projects">Browse projects</Link>} />
      <div className="pair">
        <label className="field"><span>Search</span><input className="control" placeholder="Search saved projects" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
        <label className="field"><span>Sort</span><select className="control" value={sort} onChange={(event) => setSort(event.target.value)}><option value="recent">Recently saved</option><option value="budget">Highest budget</option></select></label>
      </div>
      <div className="filter-pills amber">
        {[ ["All", `All saved (${rows.length})`], ["Open", `Open (${rows.filter((row) => row.status === "open").length})`]].map(([key, label]) => <button key={key} type="button" className={filter === key ? "on" : ""} onClick={() => setFilter(key)}>{label}</button>)}
      </div>
      <div className="folio">
        {rows.filter((row) => (filter === "All" || row.status === "open") && `${row.title} ${row.summary} ${row.categoryName}`.toLowerCase().includes(query.toLowerCase())).sort((a, b) => sort === "budget" ? Number(b.maxBudget) - Number(a.maxBudget) : 0).map((row) => (
          <article className="panel" key={row.slug}>
            <div className="review-row" style={{ borderTop: 0 }}><span className="hint">{row.categoryName}</span><span className="pill">{row.status}</span></div>
            <h2>{row.title}</h2>
            <p>{row.summary}</p>
            <div className="review-row"><span>Budget estimate</span><strong>{row.budget}</strong></div>
            <div className="review-row"><span>Duration</span><span>{row.timing}</span></div>
            <div className="step-nav-end">
              <Link className="btn btn-primary" to={`/freelancer/proposals/new?project=${encodeURIComponent(row.slug)}`}>Apply</Link>
              <button className="btn btn-line" type="button" onClick={() => { toggleSave("projects", row.slug); setRows((current) => current.filter((project) => project.slug !== row.slug)); }}>Remove</button>
            </div>
          </article>
        ))}
      </div>
      <article className="panel" style={{ marginTop: 12 }}>
        <h2>Saved projects aren’t applications</h2>
        <p>Apply before the deadline to send a proposal. A saved brief can still close if the client hires early.</p>
      </article>
    </FreelancerShell>
  );
}

export function Invitations() {
  const [rows, setRows] = useState([]);
  const [filter, setFilter] = useState("invited");
  const [error, setError] = useState("");
  async function loadInvitations() { try { setRows((await apiRequest("invitations")).data); setError(""); } catch (requestError) { setError(requestError.message); } }
  useEffect(() => { loadInvitations(); }, []);
  async function respond(id, status) { try { await apiRequest("invitations", { method: "PATCH", body: { id, status } }); await loadInvitations(); } catch (requestError) { setError(requestError.message); } }
  return (
    <FreelancerShell active="/freelancer/proposals">
      <Head kicker="Freelancer workspace / Proposals" title="Project Invitations" lede="Review invitations before deciding whether to submit a proposal." />
      <div className="filter-pills">{["All", "invited", "accepted", "declined"].map((status) => <button key={status} className={filter === status ? "on" : ""} type="button" onClick={() => setFilter(status)}>{status} ({status === "All" ? rows.length : rows.filter((row) => row.status === status).length})</button>)}</div>
      {error ? <p className="field-error">{error}</p> : null}
      <div className="stack">
        {rows.filter((row) => filter === "All" || row.status === filter).map((row) => (
          <article className="panel" key={row.id}>
            <div className="review-row" style={{ borderTop: 0 }}><div><strong>{row.projectTitle}</strong><p className="hint">Invitation status: {row.status}</p></div><Link className="btn btn-night" to={`/projects/${row.projectSlug}`}>View brief</Link></div>
            <p>{row.message}</p>
            {row.status === "invited" ? <div className="step-nav-end"><Link className="btn btn-primary" to={`/freelancer/proposals/new?project=${encodeURIComponent(row.projectSlug)}`} onClick={() => respond(row.id, "accepted")}>Accept & draft proposal</Link><button className="btn btn-night" type="button" onClick={() => respond(row.id, "declined")}>Decline invitation</button></div> : null}
          </article>
        ))}
        {!error && rows.length === 0 ? <p className="panel">No invitations are saved for this account.</p> : null}
      </div>
    </FreelancerShell>
  );
}

export function FreelancerContracts() {
  const [filter, setFilter] = useState("All");
  const [contracts, setContracts] = useState([]);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("Latest activity");
  useEffect(() => { apiRequest("contracts").then(({ data }) => setContracts(data)).catch(() => setContracts([])); }, []);
  const statuses = ["All", ...new Set(contracts.map((contract) => contract.status))];
  const rows = contracts.filter((contract) => (filter === "All" || contract.status === filter) && `${contract.projectTitle} ${contract.clientName || ""}`.toLowerCase().includes(query.toLowerCase())).sort((a, b) => sort === "Amount" ? Number(b.amount) - Number(a.amount) : new Date(b.startedAt || 0) - new Date(a.startedAt || 0));
  return (
    <FreelancerShell>
      <Head kicker="Freelancer workspace" title="My Contracts" lede="Monitor active work, review pending invitations, and revisit finished contracts." />
      <div className="filter-pills amber">
        {statuses.map((status) => <button key={status} type="button" className={filter === status ? "on" : ""} onClick={() => setFilter(status)}>{status} ({status === "All" ? contracts.length : contracts.filter((contract) => contract.status === status).length})</button>)}
      </div>
      <div className="pair">
        <label className="field"><span>Search</span><input className="control" placeholder="Search by contract title or client" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
        <label className="field"><span>Sort</span><select className="control" value={sort} onChange={(event) => setSort(event.target.value)}><option>Latest activity</option><option>Amount</option></select></label>
      </div>
      <article className="panel" style={{ marginTop: 12 }}>
        <h2>Contracts</h2>
        {rows.map((contract) => (
          <div className="review-row" key={contract.id}>
            <div><strong>{contract.projectTitle}</strong><p className="hint">{contract.clientName} · {contract.status} · ${Number(contract.amount).toFixed(2)} · Started {contract.startedAt || "—"}</p></div>
            <span className="step-nav-end"><Link className="btn btn-line" to={`/work/${contract.projectSlug}/messages`}>Message client</Link><Link className="btn btn-primary" to={`/work/${contract.projectSlug}`}>Open contract</Link></span>
          </div>
        ))}
        {rows.length === 0 ? <p className="hint">No contracts match this filter.</p> : null}
      </article>
    </FreelancerShell>
  );
}

export function Earnings() {
  const [payments, setPayments] = useState([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  useEffect(() => { apiRequest("payments").then(({ data }) => setPayments(data)).catch(() => setPayments([])); }, []);
  const released = payments.filter((payment) => payment.status === "succeeded");
  const pending = payments.filter((payment) => payment.status === "pending");
  const rows = payments.filter((payment) => (filter === "All" || payment.status === filter) && `${payment.projectTitle} ${payment.milestoneTitle || ""}`.toLowerCase().includes(query.toLowerCase()));
  function downloadStatement() {
    const escape = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
    const csv = [["Date", "Project", "Milestone", "Status", "Amount", "Currency"], ...rows.map((payment) => [payment.createdAt, payment.projectTitle, payment.milestoneTitle, payment.status, payment.amount, payment.currency])].map((row) => row.map(escape).join(",")).join("\r\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    link.download = "jobex-payment-statement.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }
  return (
    <FreelancerShell>
      <Head kicker="Freelancer workspace" title="Freelancer Earnings" lede="Review payment records. Payouts are unavailable until a provider is configured." action={<span className="step-nav-end"><button className="btn btn-line" type="button" onClick={downloadStatement}>Download statement</button><Link className="btn btn-primary" to="/freelancer/withdraw">Record withdrawal request</Link></span>} />
      <section className="stat-row cols-3">
        <article className="stat"><p>Total earnings</p><strong>${released.reduce((total, payment) => total + Number(payment.amount), 0).toFixed(2)}</strong><span>Successful payments recorded</span></article>
        <article className="stat"><p>Available balance</p><strong>Not available</strong><span>A payout provider is not configured</span></article>
        <article className="stat"><p>Pending balance</p><strong>${pending.reduce((total, payment) => total + Number(payment.amount), 0).toFixed(2)}</strong><span>Pending payment records</span></article>
      </section>
      <div className="brief-layout" style={{ marginTop: 14 }}>
        <article className="panel">
          <h2>Transaction history</h2>
          <p className="hint">Currency: USD</p>
          <div className="pair">
            <input className="control" placeholder="Search descriptions" value={query} onChange={(event) => setQuery(event.target.value)} />
            <select className="control" value={filter} onChange={(event) => setFilter(event.target.value)}><option value="All">All activity</option><option value="succeeded">Successful</option><option value="pending">Pending</option><option value="failed">Failed</option><option value="refunded">Refunded</option></select>
          </div>
          {rows.map((payment) => (
            <div className="review-row" key={payment.id}><div><strong>{payment.milestoneTitle || payment.projectTitle}</strong><p className="hint">{payment.projectTitle} · {payment.createdAt} · {payment.status}</p></div><strong>{Number(payment.amount).toFixed(2)} {payment.currency}</strong></div>
          ))}
          {rows.length === 0 ? <p className="hint">No payment records match this filter.</p> : null}
          <button className="btn btn-line" type="button" onClick={downloadStatement}>Download statement</button>
        </article>
        <aside className="stack">
          <article className="panel">
            <h2>Withdraw funds</h2>
            <p className="hint">Payout method</p>
            <p>No payout provider is connected.</p>
            <Link className="btn btn-primary" to="/freelancer/withdraw">Record withdrawal request</Link>
            <Link className="btn btn-line" to="/settings/billing">Manage payout methods</Link>
          </article>
          <article className="tip">
            <h2>When will I get paid?</h2>
            <p>Pending amounts are not withdrawable until the associated milestone is approved and the payment is released.</p>
          </article>
        </aside>
      </div>
    </FreelancerShell>
  );
}

export function Withdraw() {
  const [amount, setAmount] = useState("");
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    apiRequest("records", { params: { type: "withdrawal_request" } })
      .then(({ data }) => setRequests(data))
      .catch((requestError) => setError(requestError.message));
  }, []);
  async function submitRequest(event) {
    event.preventDefault();
    const requestedAmount = Number(amount);
    if (!Number.isFinite(requestedAmount) || requestedAmount <= 0) {
      setError("Enter an amount greater than zero.");
      return;
    }
    setSaving(true);
    setError("");
    setNotice("");
    const key = `request-${Date.now()}`;
    try {
      await apiRequest("records", {
        method: "POST",
        params: { type: "withdrawal_request" },
        body: { key, payload: { amount: requestedAmount, currency: "USD", status: "not_processed", submittedAt: new Date().toISOString(), note: "Payout provider not configured; no transfer initiated." } }
      });
      setRequests((current) => [{ recordKey: key, payload: { amount: requestedAmount, currency: "USD", status: "not_processed", submittedAt: new Date().toISOString() } }, ...current]);
      setAmount("");
      setNotice("Request saved for review. No funds have been transferred.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }
  return (
    <FreelancerShell active="/freelancer/earnings">
      <Head kicker="Freelancer workspace / Earnings" title="Withdrawal Request" lede="Save a request for review. This app is not connected to a payout provider, so no transfer can be made." />
      <div className="brief-layout">
        <form className="panel" onSubmit={submitRequest}>
          <h2>Payout provider unavailable</h2>
          <label className="field"><span>Requested amount (USD)</span><input className="control" type="number" min="0.01" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} required /></label>
          <p className="hint">This records your request only. It does not confirm funds, reserve a balance, or initiate a transfer.</p>
          {error ? <p className="field-error" role="alert">{error}</p> : null}
          {notice ? <p className="notice" role="status">{notice}</p> : null}
          <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? "Saving…" : "Save request for review"}</button>
        </form>
        <article className="panel">
          <h2>Previous requests</h2>
          {requests.map((request) => <div className="review-row" key={request.recordKey}><div><strong>{Number(request.payload.amount).toFixed(2)} {request.payload.currency}</strong><p className="hint">{request.payload.status} · {request.payload.submittedAt}</p></div><span className="pill">Not processed</span></div>)}
          {requests.length === 0 ? <p className="hint">No withdrawal requests have been saved.</p> : null}
          <Link className="btn btn-night" to="/freelancer/earnings">Back to earnings</Link>
        </article>
      </div>
    </FreelancerShell>
  );
}

export function Performance() {
  const [period, setPeriod] = useState("90");
  const [proposals, setProposals] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [payments, setPayments] = useState([]);
  useEffect(() => {
    Promise.all([apiRequest("proposals"), apiRequest("contracts"), apiRequest("payments")])
      .then(([proposalResponse, contractResponse, paymentResponse]) => {
        setProposals(proposalResponse.data);
        setContracts(contractResponse.data);
        setPayments(paymentResponse.data);
      })
      .catch(() => {
        setProposals([]);
        setContracts([]);
        setPayments([]);
      });
  }, []);
  const cutoff = new Date();
  if (period === "30") cutoff.setDate(cutoff.getDate() - 30);
  else if (period === "90") cutoff.setDate(cutoff.getDate() - 90);
  else cutoff.setMonth(0, 1);
  const withinPeriod = (value) => value && new Date(value) >= cutoff;
  const periodProposals = proposals.filter((proposal) => withinPeriod(proposal.createdAt));
  const periodContracts = contracts.filter((contract) => withinPeriod(contract.startedAt));
  const periodPayments = payments.filter((payment) => withinPeriod(payment.createdAt) && payment.status === "succeeded");
  const submitted = periodProposals.length;
  const reviewed = periodProposals.filter((proposal) => !["pending", "submitted"].includes(proposal.status)).length;
  const shortlisted = periodProposals.filter((proposal) => ["shortlisted", "accepted", "completed"].includes(proposal.status)).length;
  const accepted = periodProposals.filter((proposal) => ["accepted", "completed"].includes(proposal.status)).length;
  const bars = [["Submitted", submitted], ["Reviewed", reviewed], ["Shortlisted", shortlisted], ["Accepted", accepted]];
  const max = Math.max(submitted, 1);
  return (
    <FreelancerShell active="/freelancer">
      <Head kicker="Freelancer workspace / Dashboard" title="Freelancer Performance" lede="Understand how clients discover, review, and hire you." />
      <div className="filter-pills">{[["90", "Last 90 days"], ["30", "Last 30 days"], ["ytd", "Year to date"]].map(([value, label]) => <button key={value} className={period === value ? "on" : ""} type="button" onClick={() => setPeriod(value)}>{label}</button>)}</div>
      <section className="stat-row">
        <article className="stat"><p>Profile views</p><strong>Not tracked</strong><span>View analytics are not available in the database.</span></article>
        <article className="stat"><p>Completed projects</p><strong>{periodContracts.filter((contract) => contract.status === "completed").length}</strong><span>From your contracts</span></article>
        <article className="stat"><p>Proposal submissions</p><strong>{submitted}</strong><span>{accepted} accepted in this period</span></article>
        <article className="stat"><p>Successful payments</p><strong>${periodPayments.reduce((total, payment) => total + Number(payment.amount), 0).toFixed(2)}</strong><span>Recorded successful payments</span></article>
      </section>
      <div className="brief-layout" style={{ marginTop: 14 }}>
        <article className="panel">
          <h2>Proposal funnel</h2>
          {bars.map(([label, n], i) => (
            <div className="funnel" key={label}>
              <span>{label}</span>
              <b style={{ width: `${(n / max) * 100}%` }} className={i === 3 ? "amber" : ""} />
              <strong>{n}</strong>
            </div>
          ))}
        </article>
        <article className="panel">
          <h2>Improve your shortlist rate</h2>
          <p>Include a portfolio sample for the skills the brief lists. Your proposals with a related sample are the ones clients shortlist most often.</p>
          <Link className="btn btn-night" to="/freelancer/proposals">Review my proposals</Link>
        </article>
      </div>
    </FreelancerShell>
  );
}
