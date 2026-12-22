import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { apiRequest } from "../../api";
import { Logo, useJobex } from "../../shared/ui";

export function ClientShell({ children, active }) {
  const { user, signOut } = useJobex();
  const [unread, setUnread] = useState(0);
  const [workspaceSlug, setWorkspaceSlug] = useState("");
  useEffect(() => {
    if (!user) return;
    apiRequest("notifications").then(({ data }) => setUnread(data.filter((item) => !item.readAt).length)).catch(() => setUnread(0));
    apiRequest("contracts").then(({ data }) => setWorkspaceSlug(data[0]?.projectSlug || "")).catch(() => setWorkspaceSlug(""));
  }, [user]);
  const displayName = user?.name || "Client";
  const initials = displayName.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  const workspacePath = workspaceSlug ? `/work/${workspaceSlug}` : "/client/contracts";
  const nav = [
    ["/client", "Overview"],
    ["/client/projects", "My projects"],
    ["/client/proposals", "Received proposals"],
    ["/client/saved", "Saved freelancers"],
    ["/client/contracts", "Contracts"],
    ["/client/payments", "Payments"],
    [workspacePath, "Project workspace"],
    ["/settings", "Settings"]
  ];
  return (
    <div className="ws">
      <header className="ws-bar">
        <div className="ws-brand">
          <Logo />
          <span>Client workspace</span>
        </div>
        <div className="ws-tools">
          <Link to={workspaceSlug ? `${workspacePath}/messages` : "/client/contracts"}>Messages</Link>
          <Link to="/notifications">Notifications {unread ? <b>{unread}</b> : null}</Link>
          <span className="who"><i>{initials}</i> {displayName}</span>
          {user ? <button className="linky" type="button" onClick={signOut}>Sign out</button> : null}
        </div>
      </header>
      <aside className="ws-side">
        <p className="eyebrow">Client workspace</p>
        <nav>
          {nav.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === "/client"} className={({ isActive }) => (active ? (to === active ? "active" : "") : isActive ? "active" : "")}>{label}</NavLink>
          ))}
        </nav>
        {user ? <button className="back-link" type="button" onClick={signOut}>Sign out</button> : null}
      </aside>
      <main className="ws-main">{children}</main>
    </div>
  );
}

export function ClientHome() {
  const { user } = useJobex();
  const [dashboardProjects, setDashboardProjects] = useState([]);
  const [dashboardContracts, setDashboardContracts] = useState([]);
  const [dashboardProposals, setDashboardProposals] = useState([]);
  const [dashboardPayments, setDashboardPayments] = useState([]);
  const [dashboardMessages, setDashboardMessages] = useState([]);
  const [dashboardNotifications, setDashboardNotifications] = useState([]);
  const [recommendedFreelancers, setRecommendedFreelancers] = useState([]);
  useEffect(() => {
    let active = true;
    Promise.allSettled([
      apiRequest("projects", { params: { mine: "1" } }), apiRequest("contracts"), apiRequest("proposals"),
      apiRequest("payments"), apiRequest("notifications"), apiRequest("freelancers")
    ]).then(async ([projects, contracts, proposals, payments, notifications, freelancers]) => {
      if (!active) return;
      const contractRows = contracts.status === "fulfilled" ? contracts.value.data : [];
      if (projects.status === "fulfilled") setDashboardProjects(projects.value.data);
      if (contracts.status === "fulfilled") setDashboardContracts(contractRows);
      if (proposals.status === "fulfilled") setDashboardProposals(proposals.value.data);
      if (payments.status === "fulfilled") setDashboardPayments(payments.value.data);
      if (notifications.status === "fulfilled") setDashboardNotifications(notifications.value.data.slice(0, 3));
      if (freelancers.status === "fulfilled") setRecommendedFreelancers(freelancers.value.data.slice(0, 3));
      const projectSlug = contractRows[0]?.projectSlug;
      if (projectSlug) {
        try {
          const messages = await apiRequest("messages", { params: { project: projectSlug } });
          if (active) setDashboardMessages(messages.data.slice(-3).reverse());
        } catch { if (active) setDashboardMessages([]); }
      }
    });
    return () => { active = false; };
  }, []);
  return (
    <ClientShell>
      <div className="ws-head">
        <div>
          <p className="eyebrow">Client workspace</p>
          <h1>Client dashboard</h1>
          <p className="lede">Welcome back, {user?.name || ""}. Here’s what needs your attention.</p>
        </div>
        <Link className="btn btn-primary" to="/client/post">Post a project</Link>
      </div>
      <section className="stat-row">
        <article className="stat dark">
          <p>Open briefs</p>
          <strong>{dashboardProjects.filter((project) => project.status === "open").length}</strong>
          <span>Loaded from your account</span>
        </article>
        <article className="stat">
          <p>Active contracts</p>
          <strong>{dashboardContracts.filter((contract) => contract.status === "active").length}</strong>
          <span>From the contracts table</span>
        </article>
        <article className="stat">
          <p>Pending proposals</p>
          <strong>{dashboardProposals.filter((proposal) => proposal.status === "submitted").length}</strong>
          <span>Submitted offers awaiting review</span>
        </article>
        <article className="stat">
          <p>Total spent</p>
          <strong>${dashboardPayments.filter((payment) => payment.status === "succeeded").reduce((total, payment) => total + payment.amount, 0).toFixed(2)}</strong>
          <span>Recorded successful payments only</span>
        </article>
      </section>
      <section className="dash-grid">
        <div className="dash-col">
          <article className="attn">
            <h2>Needs your attention</h2>
            {dashboardProjects.filter((project) => project.status === "open").slice(0, 3).map((project) => {
              const proposalCount = dashboardProposals.filter((proposal) => proposal.projectSlug === project.slug && proposal.status === "submitted").length;
              return <div className="attn-row" key={project.id}>
                <div><strong>{project.title}</strong><span>{proposalCount} submitted proposal{proposalCount === 1 ? "" : "s"}</span></div>
                <Link className="mini" to={proposalCount ? "/client/proposals" : `/client/projects/${project.slug}/edit`}>{proposalCount ? "Review proposals" : "Manage project"}</Link>
              </div>;
            })}
            {dashboardProjects.filter((project) => project.status === "open").length === 0 ? <p className="hint">No open projects need attention.</p> : null}
          </article>
          <article className="panel">
            <h2>Active contracts</h2>
            {dashboardContracts.filter((contract) => contract.status === "active").slice(0, 3).map((contract) => <div className="spread" key={contract.id}>
              <div><strong>{contract.projectTitle}</strong><p className="hint">{contract.freelancerName} · ${Number(contract.amount).toFixed(2)}</p></div>
              <Link className="mini dark" to={`/client/projects/${contract.projectSlug}`}>Manage project</Link>
            </div>)}
            {dashboardContracts.filter((contract) => contract.status === "active").length === 0 ? <p className="hint">No active contracts.</p> : null}
          </article>
          <article className="panel">
            <div className="spread">
              <h2>Milestone funding</h2>
              <span className="hint">Recorded successful payments</span>
            </div>
            {dashboardPayments.filter((payment) => payment.status === "succeeded").slice(0, 3).map((payment) => <div className="mile spread" key={payment.id}><div><strong>{payment.milestoneTitle || payment.projectTitle}</strong><p className="hint">{payment.projectTitle} · {payment.createdAt}</p></div><b>${Number(payment.amount).toFixed(2)}</b></div>)}
            {dashboardPayments.filter((payment) => payment.status === "succeeded").length === 0 ? <p className="hint">No successful payments recorded.</p> : null}
          </article>
        </div>
        <div className="dash-col">
          <article className="panel">
            <h2>Recent messages</h2>
            {dashboardMessages.map((message) => <div className="msg" key={message.id}><div><strong>{message.senderName}</strong><p>{message.body}</p></div><Link className="mini dark" to={`/work/${dashboardContracts[0]?.projectSlug || ""}`}>Open</Link></div>)}
            {dashboardMessages.length === 0 ? <p className="hint">No recent messages on active contracts.</p> : null}
          </article>
          <article className="panel">
            <h2>Recommended freelancers</h2>
            {recommendedFreelancers.map((freelancer) => <div className="msg" key={freelancer.id}><div><strong>{freelancer.name}</strong><p className="hint">{freelancer.role} · ${freelancer.rate}/hr · {freelancer.rating}</p></div><Link className="mini dark" to={`/talent/${freelancer.id}`}>View</Link></div>)}
            {recommendedFreelancers.length === 0 ? <p className="hint">No freelancer profiles are available.</p> : null}
          </article>
          <article className="panel">
            <h2>Notifications</h2>
            {dashboardNotifications.map((notification) => <div className="msg" key={notification.id}><div><strong>{notification.title}</strong><p className="hint">{notification.body}</p></div><Link className="mini dark" to="/notifications">View</Link></div>)}
            {dashboardNotifications.length === 0 ? <p className="hint">No notifications.</p> : null}
          </article>
        </div>
      </section>
    </ClientShell>
  );
}

const STEPS = ["Title & category", "Description", "Skills", "Deliverables", "Budget", "Timeline", "Review"];

const TIPS = [
  "A project title should name the result, not the job type. “Shopify storefront redesign” gives applicants a useful starting point.",
  "Separate outcomes from preferences. Mention the parts of the existing storefront that must stay in place.",
  "Use a short must-have list. Save nice-to-have skills for proposal review.",
  "Ask all applicants to price the same deliverables. That makes differences in their bids easier to understand.",
  "You’ll agree on the final price and milestone amounts before hiring. Posting a project does not charge your payment method.",
  "Share firm deadlines up front. Ask each freelancer to call out timing assumptions in their proposal.",
  "Your brief will appear in Browse projects. Compare proposals based on deliverables, dates, and what is included."
];

export function PostProject() {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState({
    title: "",
    category: "web",
    description: "",
    skills: "",
    minBudget: "",
    maxBudget: "",
    durationDays: "21"
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const nav = useNavigate();
  const tipTitle = step === 6 ? "What happens next" : "Make the brief easier to estimate";
  const tipKicker = step === 6 ? "Publication" : "Brief tip";
  async function submitProject(e) {
    e.preventDefault();
    if (step < 6) {
      setStep(step + 1);
      return;
    }
    setSaving(true);
    setError("");
    try {
      const result = await apiRequest("projects", {
        method: "POST",
        body: {
          title: draft.title,
          category: draft.category,
          description: draft.description,
          skills: draft.skills,
          minBudget: draft.minBudget,
          maxBudget: draft.maxBudget,
          durationDays: Number.parseInt(draft.durationDays, 10) || 21
        }
      });
      nav(`/client/published?slug=${encodeURIComponent(result.slug)}`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }
  return (
    <ClientShell active="/client/projects">
      <div className="ws-head">
        <div>
          <p className="eyebrow">My projects / Brief builder</p>
          <h1>Post a project</h1>
          <p className="lede">Step {step + 1} of 7 · {STEPS[step]}</p>
        </div>
        <button className="btn btn-primary" type="button">Save draft</button>
      </div>
      <div className="step-rail">
        {STEPS.map((name, i) => (
          <button key={name} type="button" className={i === step ? "on" : i < step ? "done" : ""} onClick={() => setStep(i)}>
            {i < step ? "✓ " : `${i + 1} `}{name}
          </button>
        ))}
      </div>
      <div className="brief-layout">
        <form className="panel" onChange={(e) => setDraft((current) => ({ ...current, [e.target.name]: e.target.value }))} onSubmit={submitProject}>
          {step === 0 && <>
            <h2>Name and categorize your project</h2>
            <p className="lede">Choose a clear title and a category that fits the work.</p>
            <label className="field"><span>Project title</span><input className="control" name="title" value={draft.title} required /></label>
            <label className="field"><span>Service category</span>
              <select className="control" name="category" value={draft.category}><option value="web">Web development</option><option value="design">Product design</option><option value="writing">Writing & translation</option></select>
            </label>
            <label className="field"><span>Subcategory</span>
              <select className="control" defaultValue="E-commerce development"><option>E-commerce development</option><option>Content sites</option><option>Web applications</option></select>
            </label>
          </>}
          {step === 1 && <>
            <h2>Describe the work</h2>
            <p className="lede">Explain the problem, the expected outcome, and any constraints.</p>
            <label className="field"><span>Project description</span><textarea className="control" name="description" value={draft.description} required /></label>
            <label className="field"><span>Business goal</span><textarea className="control" defaultValue="Help shoppers find the right product and complete mobile checkout." /></label>
            <label className="field"><span>Existing materials</span><input className="control" defaultValue="Current Shopify theme, product catalog, and collection examples." /></label>
          </>}
          {step === 2 && <>
            <h2>Select the skills you need</h2>
            <p className="lede">Set requirements that freelancers can recognize in your brief.</p>
            <label className="field"><span>Required skills</span><input className="control" name="skills" value={draft.skills} /></label>
            <label className="field"><span>Optional skills</span><input className="control" defaultValue="E-commerce UX · Checkout testing" /></label>
            <label className="field"><span>Add a skill</span><input className="control" placeholder="Search skills, e.g. Shopify theme development" /></label>
          </>}
          {step === 3 && <>
            <h2>Define the deliverables</h2>
            <p className="lede">Use concrete outputs to make bids easier to compare.</p>
            <label className="field"><span>Deliverable 1</span><input className="control" defaultValue="Storefront audit and updated collection structure" /></label>
            <label className="field"><span>Deliverable 2</span><input className="control" defaultValue="Revised product and collection templates" /></label>
            <label className="field"><span>Deliverable 3</span><input className="control" defaultValue="Mobile checkout test report and handoff guide" /></label>
            <button className="btn btn-secondary" type="button">Add another deliverable</button>
          </>}
          {step === 4 && <>
            <h2>Choose a budget and pricing model</h2>
            <p className="lede">Give freelancers a useful range without locking in the final contract price.</p>
            <label className="field"><span>Pricing model</span>
              <select className="control" defaultValue="Fixed price"><option>Fixed price</option><option>Hourly</option></select>
            </label>
            <label className="field"><span>Minimum budget (USD)</span><input className="control" name="minBudget" value={draft.minBudget} inputMode="decimal" required /></label>
            <label className="field"><span>Maximum budget (USD)</span><input className="control" name="maxBudget" value={draft.maxBudget} inputMode="decimal" required /></label>
          </>}
          {step === 5 && <>
            <h2>Set timeline and experience level</h2>
            <p className="lede">Specify a realistic schedule and the experience needed to deliver.</p>
            <label className="field"><span>Desired start date</span><input className="control" defaultValue="Jun 8" /></label>
            <label className="field"><span>Project duration</span>
              <select className="control" name="durationDays" value={draft.durationDays}><option value="21">3 weeks</option><option value="30">1 month</option><option value="14">Under 2 weeks</option></select>
            </label>
            <label className="field"><span>Experience level</span>
              <select className="control" defaultValue="Intermediate or expert"><option>Intermediate or expert</option><option>Any level</option></select>
            </label>
            <label className="field"><span>Desired handoff</span><input className="control" defaultValue="Jun 29" /></label>
          </>}
          {step === 6 && <>
            <h2>Review and publish your brief</h2>
            <p className="lede">Check what will be visible before publishing.</p>
            <ReviewRow label={draft.title || "Untitled project"} text={`${draft.category} · ${draft.durationDays} days`} onEdit={() => setStep(0)} />
            <ReviewRow label="Description" text={draft.description || "No description yet."} onEdit={() => setStep(1)} />
            <ReviewRow label="Required skills" text={draft.skills || "No skills listed."} onEdit={() => setStep(2)} />
            <ReviewRow label="Deliverables" text="Deliverables are described in the project brief." onEdit={() => setStep(3)} />
            <ReviewRow label="Budget and timing" text={`$${draft.minBudget || "0"}–$${draft.maxBudget || "0"} · ${draft.durationDays} days`} onEdit={() => setStep(4)} />
          </>}
          {error ? <p className="field-error" role="alert">{error}</p> : null}
          <div className="step-nav">
            <span className="hint">{step === 0 ? "Draft · Not published" : STEPS[step - 1]}</span>
            <span className="step-nav-end">
              {step > 0 ? <button className="btn btn-secondary" type="button" onClick={() => setStep(step - 1)}>Back</button> : <Link className="btn btn-secondary" to="/client/projects">Back to my projects</Link>}
              <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? "Publishing…" : step === 6 ? "Publish project" : "Continue"}</button>
            </span>
          </div>
        </form>
        <aside className="brief-side">
          <article className="tip">
            <p className="eyebrow">{tipKicker}</p>
            <h2>{tipTitle}</h2>
            <p>{TIPS[step]}</p>
          </article>
          <article className="panel">
            <p className="eyebrow">Draft preview</p>
            <h2>{draft.title || "Untitled project"}</h2>
            <p className="hint">{draft.category} · ${draft.minBudget || "0"}–${draft.maxBudget || "0"}</p>
          </article>
        </aside>
      </div>
    </ClientShell>
  );
}

function ReviewRow({ label, text, onEdit }) {
  return (
    <div className="review-row">
      <div><strong>{label}</strong><p className="hint">{text}</p></div>
      <button className="mini dark" type="button" onClick={onEdit}>Edit</button>
    </div>
  );
}

export function ProjectPublished() {
  const [searchParams] = useSearchParams();
  const slug = searchParams.get("slug") || "";
  const [project, setProject] = useState(null);
  useEffect(() => {
    apiRequest("projects", { params: { slug } }).then((result) => setProject(result.data[0] || null)).catch(() => {});
  }, [slug]);
  const title = project?.title || "Project published successfully";
  const budget = project?.budget || "Budget unavailable";
  const timing = project?.timing || "Timing unavailable";
  return (
    <ClientShell active="/client/projects">
      <div className="ws-head">
        <div>
          <p className="eyebrow">My projects / Publication</p>
          <h1>Project published successfully</h1>
          <p className="lede">Your brief is live. You can start inviting freelancers or wait for proposals.</p>
        </div>
        <Link className="btn btn-primary" to={`/client/projects/${slug}`}>Manage project</Link>
      </div>
      <div className="brief-layout">
        <article className="panel">
          <p className="ok pill-ok">Published</p>
          <h2>{title}</h2>
          <p className="hint">{project?.categoryName || "Category unavailable"} · {project?.client || "Client unavailable"} · {budget} · {timing}</p>
          <p>Freelancers can now find the brief and apply. You can edit the listing or close submissions from My projects.</p>
          <Link className="btn btn-secondary" to={`/projects/${slug}`}>View public listing</Link>
        </article>
        <article className="panel">
          <h2>What to do next</h2>
          <div className="review-row">
            <div><strong>Share your brief</strong><p className="hint">Invite talent who fits the project.</p></div>
            <Link className="mini dark" to="/client/invite">Invite</Link>
          </div>
          <div className="review-row">
            <div><strong>Review proposals</strong><p className="hint">Compare deliverables, cost, and timing.</p></div>
            <Link className="mini dark" to="/client/proposals">Go to inbox</Link>
          </div>
        </article>
      </div>
    </ClientShell>
  );
}

export function Proposals() {
  const [bids, setBids] = useState([]);
  const [projects, setProjects] = useState([]);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");
  const [projectFilter, setProjectFilter] = useState("All");
  const [sort, setSort] = useState("match");
  async function loadProposals() {
    try {
      const [proposalResult, projectResult] = await Promise.all([apiRequest("proposals"), apiRequest("projects", { params: { mine: "1" } })]);
      setBids(proposalResult.data); setProjects(projectResult.data); setError("");
    }
    catch (requestError) { setError(requestError.message); }
  }
  useEffect(() => { loadProposals(); }, []);
  const visibleBids = bids.filter((proposal) => (filter === "All" || proposal.status === filter) && (projectFilter === "All" || proposal.projectSlug === projectFilter)).sort((a, b) => sort === "price" ? a.amount - b.amount : sort === "newest" ? new Date(b.createdAt) - new Date(a.createdAt) : 0);
  async function updateProposal(id, status) {
    try { await apiRequest("proposals", { method: "PATCH", body: { id, status } }); await loadProposals(); }
    catch (requestError) { setError(requestError.message); }
  }
  return (
    <ClientShell active="/client/proposals">
      <div className="ws-head">
        <div>
          <p className="eyebrow">My projects / Proposal inbox</p>
          <h1>Received proposals</h1>
          <p className="lede">Review bids using the same scope, dates, and cost breakdown.</p>
        </div>
        <Link className="btn btn-primary" to="/client/compare">Compare proposals</Link>
      </div>
      <div className="pair">
        <label className="field"><span>Project</span>
          <select className="control" value={projectFilter} onChange={(event) => setProjectFilter(event.target.value)}><option value="All">All projects</option>{projects.map((project) => <option key={project.id} value={project.slug}>{project.title}</option>)}</select>
        </label>
        <label className="field"><span>Sort by</span>
          <select className="control" value={sort} onChange={(event) => setSort(event.target.value)}><option value="match">Best match</option><option value="price">Price</option><option value="newest">Newest</option></select>
        </label>
      </div>
      <div className="filter-pills">
        {["All", "submitted", "shortlisted", "accepted", "rejected"].map((status) => <button key={status} type="button" className={filter === status ? "on" : ""} onClick={() => setFilter(status)}>{status === "All" ? `All (${bids.length})` : `${status} (${bids.filter((proposal) => proposal.status === status).length})`}</button>)}
      </div>
      <article className="tip">
        <strong>Compare proposals consistently</strong>
        <p>Review each proposal against the project scope, budget, timing, and deliverables before making a decision.</p>
      </article>
      <div className="stack" style={{ marginTop: 12 }}>
        {error ? <p className="field-error" role="alert">{error}</p> : null}
        {visibleBids.map((proposal) => (
          <article className="panel bid" key={proposal.id}>
            <div>
              <strong>{proposal.freelancerName}</strong>
              <p className="hint">{proposal.freelancerRole} · {proposal.rating} ({proposal.reviews} reviews)</p>
              <p>{proposal.coverLetter}</p>
            </div>
            <div>
              <strong>${proposal.amount}</strong>
              <p className="hint">{proposal.estimatedDays} days</p>
            </div>
            <button className="mini" type="button" onClick={() => updateProposal(proposal.id, proposal.status === "shortlisted" ? "submitted" : "shortlisted")}>{proposal.status === "shortlisted" ? "Shortlisted" : "Shortlist"}</button>
            <Link className="mini dark" to={`/client/proposals/${proposal.id}`}>View proposal</Link>
            <button className="mini" type="button" onClick={() => updateProposal(proposal.id, "accepted")}>Accept & hire</button>
            <button className="mini" type="button" onClick={() => updateProposal(proposal.id, "rejected")}>Decline</button>
          </article>
        ))}
        {!error && bids.length === 0 ? <p className="panel">No proposals have been submitted for your projects yet.</p> : null}
      </div>
    </ClientShell>
  );
}

export function MyProjects() {
  const [filter, setFilter] = useState("All");
  const [projects, setProjects] = useState([]);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("recent");
  useEffect(() => { apiRequest("projects", { params: { mine: "1" } }).then(({ data }) => setProjects(data)).catch(() => setProjects([])); }, []);
  const filteredProjects = projects
    .filter((project) => filter === "All" || project.status === filter)
    .filter((project) => project.title.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => sort === "budget" ? b.maxBudget - a.maxBudget : sort === "status" ? a.status.localeCompare(b.status) : new Date(b.createdAt) - new Date(a.createdAt));
  const filters = [["All", "All"], ...["open", "inProgress", "inReview", "completed", "cancelled"].map((status) => [status, status === "inProgress" ? "In progress" : status === "inReview" ? "In review" : status[0].toUpperCase() + status.slice(1)])];
  return (
    <ClientShell>
      <div className="ws-head">
        <div>
          <p className="eyebrow">Client workspace</p>
          <h1>My projects</h1>
          <p className="lede">Search briefs, manage contracts, and revisit completed work.</p>
        </div>
        <Link className="btn btn-primary" to="/client/post">Post a project</Link>
      </div>
      <div className="filter-pills">
        {filters.map(([status, label]) => <button key={status} type="button" className={filter === status ? "on" : ""} onClick={() => setFilter(status)}>{label} ({status === "All" ? projects.length : projects.filter((project) => project.status === status).length})</button>)}
      </div>
      <div className="pair">
        <label className="field"><span>Search projects</span><input className="control" placeholder="Title or freelancer" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
        <label className="field"><span>Sort by</span>
          <select className="control" value={sort} onChange={(event) => setSort(event.target.value)}><option value="recent">Recently updated</option><option value="budget">Budget</option><option value="status">Status</option></select>
        </label>
      </div>
      <div className="table-card">
        <div className="table-head"><span>Project</span><span>Status</span><span>Budget</span><span>Activity</span><span>Manage</span></div>
        {filteredProjects.map((project) => (
          <div className="table-row" key={project.id}>
            <strong>{project.title}</strong>
            <span>{project.status}</span>
            <span>{project.budget}</span>
            <span>{project.createdAt}</span>
            <Link className="mini dark" to={`/client/projects/${project.slug}/edit`}>Manage project</Link>
          </div>
        ))}
        {filteredProjects.length === 0 ? <p className="hint">No projects match this filter.</p> : null}
      </div>
    </ClientShell>
  );
}

export function ManageProject() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [contract, setContract] = useState(null);
  const [proposals, setProposals] = useState([]);
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([
      apiRequest("projects", { params: { mine: "1", slug: id } }), apiRequest("contracts"),
      apiRequest("proposals", { params: { project: id } }), apiRequest("steps", { params: { project: id } })
    ]).then(([projects, contracts, proposalRows, milestoneRows]) => {
      setProject(projects.data[0] || null);
      setContract(contracts.data.find((item) => item.projectSlug === id) || null);
      setProposals(proposalRows.data);
      setSteps(milestoneRows.data);
    }).catch((requestError) => setError(requestError.message));
  }, [id]);
  return (
    <ClientShell active="/client/projects">
      <div className="ws-head">
        <div>
          <p className="eyebrow">My projects / {contract ? "Active contract" : "Project brief"}</p>
          <h1>{project?.title || "Project"}</h1>
          <p className="lede">{contract ? `${contract.freelancerName} · ${contract.status} · $${Number(contract.amount).toFixed(2)}` : project?.budget || "Loading project details…"}</p>
        </div>
        {contract ? <Link className="btn btn-primary" to={`/work/${id}`}>Open workspace</Link> : null}
      </div>
      {error ? <p className="field-error" role="alert">{error}</p> : null}
      <div className="tabs">
        <span className="on">Overview</span>
        <Link to="/client/proposals">Proposals {proposals.length}</Link>
        <span>Milestones {steps.length}</span>
        <span>Activity</span>
      </div>
      <div className="brief-layout">
        <div className="stack">
          <article className="panel">
            <h2>Project timeline</h2>
            <p className="hint">{project?.status || ""} · {project?.durationDays ? `${project.durationDays} days` : ""}</p>
            {steps.map((step) => <div className="mile" key={step.id}><strong>{step.title}</strong><p className="hint">{step.status} · ${Number(step.amount).toFixed(2)} · {step.dueDate || "No due date"} · payment {step.paymentStatus}</p><p>{step.description}</p></div>)}
            {steps.length === 0 ? <p className="hint">No milestones have been recorded for this project.</p> : null}
          </article>
          <article className="panel">
            <h2>Project brief</h2><p>{project?.summary || "Project details are not available."}</p>
            <p className="hint">{project?.categoryName} · {project?.budget} · {project?.timing}</p>
          </article>
        </div>
        <aside className="stack">
          <article className="panel">
            <h2>Assigned freelancer</h2>
            {contract ? <div className="review-row" style={{ borderTop: 0 }}><div><strong>{contract.freelancerName}</strong><p className="hint">Active contract · ${Number(contract.amount).toFixed(2)}</p></div><Link className="btn btn-line" to={`/work/${id}/messages`}>Message</Link></div> : <p className="hint">No freelancer is assigned yet.</p>}
          </article>
          <article className="panel">
            <h2>Project controls</h2>
            <p>Brief changes are separate from changes to an active contract’s scope, price, or dates.</p>
            <Link className="btn btn-line" to={`/client/projects/${id}/edit`}>Edit project details</Link>
            <Link className="btn btn-line" to="/client/proposals">View {proposals.length} proposals</Link>
            {contract ? <Link className="btn btn-line" to={`/work/${id}/contract`}>Manage contract</Link> : null}
          </article>
        </aside>
      </div>
    </ClientShell>
  );
}

export function EditProject() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    apiRequest("projects", { params: { mine: "1", slug: id } }).then(({ data }) => {
      if (!data[0]) throw new Error("Project not found for this client account.");
      setProject(data[0]);
    }).catch((requestError) => setError(requestError.message));
  }, [id]);
  async function saveProject(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await apiRequest("projects", { method: "POST", body: {
        slug: id,
        title: form.get("title"),
        category: form.get("category"),
        description: form.get("description"),
        skills: form.get("skills"),
        minBudget: form.get("minBudget"),
        maxBudget: form.get("maxBudget"),
        durationDays: form.get("durationDays")
      } });
      setProject((current) => ({ ...current, title: form.get("title"), summary: form.get("description"), minBudget: Number(form.get("minBudget")), maxBudget: Number(form.get("maxBudget")), durationDays: Number(form.get("durationDays")) }));
      setSaved(true); setError("");
    } catch (requestError) { setSaved(false); setError(requestError.message); }
  }
  return (
    <ClientShell active="/client/projects">
      <div className="ws-head">
        <div>
          <p className="eyebrow">My projects / Edit listing</p>
          <h1>Edit project</h1>
          <p className="lede">Update the public brief without changing the current contract.</p>
        </div>
        <button className="btn btn-primary" type="submit" form="edit-project-form" disabled={!project}>Save changes</button>
      </div>
      <div className="brief-layout">
        <form key={project?.id || "loading"} id="edit-project-form" className="panel" onSubmit={saveProject}>
          <h2>Project information</h2>
          <label className="field"><span>Project title</span><input className="control" name="title" defaultValue={project?.title || ""} required /></label>
          <label className="field"><span>Category</span>
            <select className="control" name="category" defaultValue={project?.category || "web"}><option value="web">Web development</option><option value="design">Design & creative</option><option value="writing">Writing & translation</option></select>
          </label>
          <label className="field"><span>Description</span><textarea className="control" name="description" defaultValue={project?.summary || ""} required /></label>
          <label className="field"><span>Required skills</span><input className="control" name="skills" defaultValue={(project?.skills || []).join(", ")} /></label>
          <div className="pair">
            <label className="field"><span>Minimum budget</span><input className="control" name="minBudget" defaultValue={project?.minBudget ?? ""} inputMode="decimal" required /></label>
            <label className="field"><span>Maximum budget</span><input className="control" name="maxBudget" defaultValue={project?.maxBudget ?? ""} inputMode="decimal" required /></label>
          </div>
          <label className="field"><span>Duration in days</span><input className="control" name="durationDays" defaultValue={project?.durationDays ?? ""} type="number" min="1" max="365" /></label>
          {error ? <p className="field-error">{error}</p> : null}
          {saved ? <p className="ok-line">Project changes saved.</p> : null}
          <button className="btn btn-primary" type="submit">Save changes</button>
        </form>
        <aside className="stack">
          <article className="panel">
            <h2>Updating a live brief</h2>
            <p>New applicants will see your changes. Existing proposals are not repriced automatically.</p>
            {project ? <Link className="btn btn-line" to={`/projects/${project.slug}`}>Preview changes</Link> : null}
          </article>
          <article className="panel">
            <p className="eyebrow">After saving</p>
            <h2>Project updated</h2>
            <p>Your published brief reflects the latest scope, budget, and timeline.</p>
          </article>
        </aside>
      </div>
    </ClientShell>
  );
}

export function ProposalDetail() {
  const { id } = useParams();
  const [proposal, setProposal] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    apiRequest("proposals").then(({ data }) => {
      const current = data.find((item) => String(item.id) === id);
      if (!current) throw new Error("Proposal not found.");
      setProposal(current);
    }).catch((requestError) => setError(requestError.message));
  }, [id]);
  async function updateStatus(status) {
    try { await apiRequest("proposals", { method: "PATCH", body: { id: proposal.id, status } }); setProposal((current) => ({ ...current, status })); setError(""); }
    catch (requestError) { setError(requestError.message); }
  }
  return (
    <ClientShell active="/client/proposals">
      <div className="ws-head">
        <div>
          <p className="eyebrow">Received proposals / {proposal?.freelancerName || "Proposal"}</p>
          <h1>Proposal details</h1>
          <p className="lede">{proposal ? `${proposal.projectTitle} · ${proposal.status} · ${proposal.createdAt}` : "Loading proposal…"}</p>
        </div>
      </div>
      {error ? <p className="field-error" role="alert">{error}</p> : null}
      {proposal ? <div className="brief-layout">
        <div className="stack">
          <article className="panel">
            <h2>Freelancer summary</h2>
            <div className="review-row" style={{ borderTop: 0 }}>
              <div>
                <strong>{proposal.freelancerName}</strong>
                <p className="hint">{proposal.freelancerRole} · {proposal.rating} ({proposal.reviews} reviews) · ${proposal.hourlyRate}/hr</p>
              </div>
              <Link className="btn btn-line" to={`/talent/${proposal.freelancerSlug}`}>View profile</Link>
            </div>
          </article>
          <article className="panel">
            <h2>Cover letter</h2>
            <p>{proposal.coverLetter}</p>
          </article>
        </div>
        <article className="panel">
          <h2>Proposal · ${Number(proposal.amount).toFixed(2)}</h2>
          <p className="hint">Estimated delivery: {proposal.estimatedDays} days</p>
          <p>Status: {proposal.status}</p>
          {proposal.status !== "accepted" ? <button className="btn btn-primary" type="button" onClick={() => updateStatus("accepted")}>Accept & create contract</button> : null}
          <Link className="btn btn-line" to={`/work/${proposal.projectSlug}/messages`}>Open project messages</Link>
          {proposal.status !== "rejected" ? <button className="btn btn-line" type="button" onClick={() => updateStatus("rejected")}>Decline proposal</button> : null}
        </article>
      </div> : null}
    </ClientShell>
  );
}

function Matrix({ label, rows, people, links }) {
  return (
    <article className="panel" style={{ display: "block", padding: 8 }}>
      <table className="cmp">
        <thead>
          <tr><th>{label}</th>{people.map((name) => <th key={name}>{name}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]}>
              <td>{row[0]}</td>
              {row.slice(1).map((cell, i) => <td key={i}>{cell}</td>)}
            </tr>
          ))}
          <tr>
            <td>Next step</td>
            {links.map((to, i) => (
              <td key={to}>
                <div className="stack">
                  <Link className={i === 0 ? "btn btn-primary" : "btn btn-night"} to={to}>View proposal</Link>
                  <button className="btn btn-line" type="button">Remove</button>
                </div>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </article>
  );
}

export function CompareProposals() {
  const [proposals, setProposals] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => { apiRequest("proposals").then(({ data }) => setProposals(data.slice(0, 3))).catch((requestError) => setError(requestError.message)); }, []);
  const people = proposals.map((proposal) => proposal.freelancerName);
  const links = proposals.map((proposal) => `/client/proposals/${proposal.id}`);
  return (
    <ClientShell active="/client/proposals">
      <div className="ws-head">
        <div>
          <p className="eyebrow">Received proposals / Comparison</p>
          <h1>Compare proposals</h1>
          <p className="lede">Compare submitted bids from your account using the same project details.</p>
        </div>
        <Link className="btn btn-primary" to="/client/proposals">Back to proposals</Link>
      </div>
      {error ? <p className="field-error" role="alert">{error}</p> : null}
      {proposals.length === 0 ? <p className="panel">No proposals are available to compare.</p> : (
        <Matrix
          label="Freelancer"
          people={people}
          links={links}
          rows={[
            ["Project", ...proposals.map((proposal) => proposal.projectTitle)],
            ["Bid and duration", ...proposals.map((proposal) => `$${Number(proposal.amount).toFixed(2)} · ${proposal.estimatedDays} days`)],
            ["Status", ...proposals.map((proposal) => proposal.status)],
            ["Role", ...proposals.map((proposal) => proposal.freelancerRole || "—")],
            ["Rating", ...proposals.map((proposal) => `${proposal.rating} (${proposal.reviews})`)],
            ["Hourly rate", ...proposals.map((proposal) => `$${proposal.hourlyRate}/hr`)]
          ]}
        />
      )}
    </ClientShell>
  );
}

export function CompareFreelancers() {
  const [peopleRows, setPeopleRows] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([apiRequest("saved"), apiRequest("freelancers")]).then(([saved, talent]) => {
      const slugs = saved.data.filter((item) => item.type === "freelancer").map((item) => item.slug);
      setPeopleRows(talent.data.filter((person) => slugs.includes(person.id)).slice(0, 3));
    }).catch((requestError) => setError(requestError.message));
  }, []);
  return (
    <ClientShell active="/client/saved">
      <div className="ws-head">
        <div>
          <p className="eyebrow">Saved freelancers / Comparison</p>
          <h1>Compare freelancers</h1>
          <p className="lede">Compare saved talent using the profiles stored in the database.</p>
        </div>
        <Link className="btn btn-primary" to="/talent">Add candidate</Link>
      </div>
      {error ? <p className="field-error" role="alert">{error}</p> : null}
      {peopleRows.length === 0 ? <p className="panel">Save freelancers before comparing them.</p> : (
        <Matrix
          label="Freelancer"
          people={peopleRows.map((person) => person.name)}
          links={peopleRows.map((person) => `/talent/${person.id}`)}
          rows={[
            ["Role", ...peopleRows.map((person) => person.role)],
            ["Skills", ...peopleRows.map((person) => (person.skills || []).join(" · ") || "—")],
            ["City", ...peopleRows.map((person) => person.city || "—")],
            ["Rating", ...peopleRows.map((person) => `${person.rating} (${person.reviews} reviews)`)],
            ["Pricing", ...peopleRows.map((person) => `$${person.rate}/hr`)],
            ["Availability", ...peopleRows.map((person) => person.availability)]
          ]}
        />
      )}
    </ClientShell>
  );
}

export function SavedFreelancers() {
  const { toggleSave } = useJobex();
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([apiRequest("saved"), apiRequest("freelancers")]).then(([saved, talent]) => {
      const slugs = new Set(saved.data.filter((item) => item.type === "freelancer").map((item) => item.slug));
      setRows(talent.data.filter((person) => slugs.has(person.id)));
    }).catch((requestError) => setError(requestError.message));
  }, []);
  return (
    <ClientShell>
      <div className="ws-head">
        <div>
          <p className="eyebrow">Client workspace</p>
          <h1>Saved freelancers</h1>
          <p className="lede">Saved profiles are loaded from your account shortlist.</p>
        </div>
        <Link className="btn btn-primary" to="/client/talent">Compare saved</Link>
      </div>
      {error ? <p className="field-error" role="alert">{error}</p> : null}
      <div className="stack">
        {rows.map((person) => (
          <article className="panel" key={person.id}>
            <div className="review-row" style={{ borderTop: 0 }}>
              <div><strong>{person.name}</strong><p className="hint">{person.role} · {(person.skills || []).join(", ")} · ${person.rate}/hr · {person.rating} ({person.reviews})</p></div>
              <span className="step-nav-end">
                <Link className="btn btn-line" to={`/talent/${person.id}`}>View profile</Link>
                <Link className="btn btn-line" to={`/client/invite?freelancer=${person.id}`}>Invite</Link>
                <button className="btn btn-line" type="button" onClick={() => { toggleSave("people", person.id); setRows((current) => current.filter((item) => item.id !== person.id)); }}>Remove</button>
              </span>
            </div>
          </article>
        ))}
        {rows.length === 0 ? <p className="panel">No freelancers are saved on this account.</p> : null}
      </div>
    </ClientShell>
  );
}

export function InviteFreelancer() {
  const [searchParams] = useSearchParams();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [projects, setProjects] = useState([]);
  const [freelancers, setFreelancers] = useState([]);
  const [freelancerSlug, setFreelancerSlug] = useState(searchParams.get("freelancer") || "");
  useEffect(() => {
    Promise.all([apiRequest("projects", { params: { mine: "1" } }), apiRequest("freelancers")]).then(([projectResult, talentResult]) => {
      setProjects(projectResult.data.filter((project) => project.status === "open"));
      setFreelancers(talentResult.data);
      if (!searchParams.get("freelancer") && talentResult.data[0]) setFreelancerSlug(talentResult.data[0].id);
    }).catch((requestError) => setError(requestError.message));
  }, [searchParams]);
  const freelancer = freelancers.find((person) => person.id === freelancerSlug) || null;
  async function sendInvitation(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await apiRequest("invitations", { method: "POST", body: {
        projectSlug: form.get("projectSlug"),
        freelancerSlug: form.get("freelancerSlug"),
        message: form.get("message")
      } });
      setMessage("Invitation saved and sent to the freelancer."); setError("");
    } catch (requestError) { setMessage(""); setError(requestError.message); }
  }
  return (
    <ClientShell active="/client/saved">
      <div className="ws-head">
        <div>
          <p className="eyebrow">Saved freelancers / Invitation</p>
          <h1>Invite freelancer</h1>
          <p className="lede">Invite a professional to review your brief and decide whether to apply.</p>
        </div>
      </div>
      <div className="brief-layout">
        <form className="panel" onSubmit={sendInvitation}>
          <label className="field"><span>Freelancer</span>
            <select className="control" name="freelancerSlug" value={freelancerSlug} onChange={(event) => setFreelancerSlug(event.target.value)} required>
              <option value="">Select a freelancer</option>
              {freelancers.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}
            </select>
          </label>
          {freelancer ? <div className="review-row" style={{ borderTop: 0 }}>
            <div>
              <strong>{freelancer.name}</strong>
              <p className="hint">{freelancer.role} · ${freelancer.rate}/hr · {freelancer.rating} ({freelancer.reviews} reviews)</p>
            </div>
            <Link className="btn btn-line" to={`/talent/${freelancer.id}`}>View profile</Link>
          </div> : null}
          <label className="field"><span>Select a project</span>
            <select className="control" name="projectSlug" required>
              <option value="">Select a project</option>
              {projects.map((project) => <option key={project.slug} value={project.slug}>{project.title}</option>)}
            </select>
          </label>
          <label className="field"><span>Invitation message</span>
            <textarea className="control" name="message" required placeholder="Write a short invitation for this brief." />
          </label>
          {error ? <p className="field-error">{error}</p> : null}
          {message ? <p className="ok-line">{message}</p> : null}
          <div className="form-actions">
            <p className="hint">Invitation is not a contract</p>
            <span>
              <Link className="btn btn-line" to="/client/saved">Cancel</Link>
              <button className="btn btn-primary" type="submit">Send invitation</button>
            </span>
          </div>
        </form>
        <article className="panel">
          <p className="eyebrow">After sending</p>
          <h2>Invitation saved</h2>
          <p>The freelancer can review your brief and send a proposal. Track responses in Received proposals.</p>
          <Link className="btn btn-line" to="/client/proposals">View proposal inbox</Link>
        </article>
      </div>
    </ClientShell>
  );
}

export function HireFreelancer() {
  const [searchParams] = useSearchParams();
  const nav = useNavigate();
  const [proposals, setProposals] = useState([]);
  const [selectedId, setSelectedId] = useState(searchParams.get("proposal") || "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    apiRequest("proposals").then(({ data }) => {
      const openBids = data.filter((proposal) => proposal.status !== "rejected");
      setProposals(openBids);
      if (!searchParams.get("proposal") && openBids[0]) setSelectedId(String(openBids[0].id));
    }).catch((requestError) => setError(requestError.message));
  }, [searchParams]);
  const proposal = proposals.find((item) => String(item.id) === String(selectedId)) || null;
  async function confirmHire() {
    if (!proposal) return;
    setSaving(true); setError("");
    try {
      await apiRequest("proposals", { method: "PATCH", body: { id: proposal.id, status: "accepted" } });
      nav(`/work/${proposal.projectSlug}/contract`);
    } catch (requestError) { setError(requestError.message); }
    finally { setSaving(false); }
  }
  return (
    <ClientShell active="/client/contracts">
      <div className="ws-head">
        <div>
          <p className="eyebrow">Proposal details / Contract review</p>
          <h1>Hire freelancer</h1>
          <p className="lede">Accept a saved proposal to create the contract in the database.</p>
        </div>
      </div>
      {error ? <p className="field-error" role="alert">{error}</p> : null}
      <div className="brief-layout">
        <div className="stack">
          <article className="panel">
            <label className="field"><span>Proposal</span>
              <select className="control" value={selectedId} onChange={(event) => setSelectedId(event.target.value)}>
                <option value="">Select a proposal</option>
                {proposals.map((item) => <option key={item.id} value={item.id}>{item.freelancerName} · {item.projectTitle}</option>)}
              </select>
            </label>
            {proposal ? <>
              <h2>{proposal.projectTitle}</h2>
              <p className="hint">{proposal.freelancerName} · {proposal.status}</p>
              <div className="mile"><strong>Cover letter</strong><p>{proposal.coverLetter}</p></div>
              <div className="mile"><strong>Timeline</strong><p className="hint">{proposal.estimatedDays} days · ${Number(proposal.amount).toFixed(2)}</p></div>
            </> : <p className="hint">No proposal is selected.</p>}
          </article>
        </div>
        <article className="panel">
          <h2>Review & confirm</h2>
          <p className="hint">Contract total</p>
          <p className="total-row"><strong>{proposal ? `$${Number(proposal.amount).toFixed(2)}` : "—"}</strong></p>
          <p>Accepting this proposal creates an active contract. Payment processing is not configured, so no charge is made.</p>
          <button className="btn btn-primary" type="button" disabled={!proposal || saving} onClick={confirmHire}>{saving ? "Creating contract…" : "Confirm hire"}</button>
          <Link className="btn btn-line" to={proposal ? `/client/proposals/${proposal.id}` : "/client/proposals"}>Back to proposal</Link>
        </article>
      </div>
    </ClientShell>
  );
}

export function ClientContracts() {
  const [filter, setFilter] = useState("All");
  const [contracts, setContracts] = useState([]);
  const [query, setQuery] = useState("");
  useEffect(() => { apiRequest("contracts").then(({ data }) => setContracts(data)).catch(() => setContracts([])); }, []);
  const filters = ["All", ...new Set(contracts.map((contract) => contract.status))];
  const filteredContracts = contracts.filter((row) => (filter === "All" || row.status === filter) && `${row.projectTitle} ${row.freelancerName || row.clientName || ""}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <ClientShell>
      <div className="ws-head">
        <div>
          <p className="eyebrow">Client workspace</p>
          <h1>Client contracts</h1>
          <p className="lede">Monitor funded work, contracts awaiting a decision, and completed projects.</p>
        </div>
      </div>
      <div className="filter-pills">
        {filters.map((key) => <button key={key} type="button" className={filter === key ? "on" : ""} onClick={() => setFilter(key)}>{key} ({key === "All" ? contracts.length : contracts.filter((item) => item.status === key).length})</button>)}
      </div>
      <div className="pair">
        <label className="field"><span>Search contracts</span><input className="control" placeholder="Project title or freelancer" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
        <label className="field"><span>Sort by</span>
          <select className="control" defaultValue="Latest activity"><option>Latest activity</option><option>Status</option><option>Amount</option></select>
        </label>
      </div>
      <article className="panel">
        <h2>Contracts</h2>
        {filteredContracts.map((row) => (
          <div className="review-row" key={row.id}>
            <div>
              <strong>{row.status} · {row.projectTitle}</strong>
              <p className="hint">{row.freelancerName || row.clientName} · ${Number(row.amount).toFixed(2)} · Started {row.startedAt || "—"}</p>
            </div>
            <Link className={row.status === "active" ? "btn btn-night" : "btn btn-line"} to={`/work/${row.projectSlug}/contract`}>View contract</Link>
          </div>
        ))}
        {filteredContracts.length === 0 ? <p className="hint">No contracts match this filter.</p> : null}
      </article>
    </ClientShell>
  );
}

export function ClientPayments() {
  const [filter, setFilter] = useState("All");
  const [transactions, setTransactions] = useState([]);
  useEffect(() => { apiRequest("payments").then(({ data }) => setTransactions(data)).catch(() => setTransactions([])); }, []);
  const successfulPayments = transactions.filter((payment) => payment.status === "succeeded");
  const pendingPayments = transactions.filter((payment) => payment.status === "pending");
  return (
    <ClientShell>
      <div className="ws-head">
        <div>
          <p className="eyebrow">Client workspace</p>
          <h1>Client payments</h1>
          <p className="lede">Track milestone funding, invoices, and payment methods in one place.</p>
        </div>
        <Link className="btn btn-primary" to="/settings/billing">Manage payment methods</Link>
      </div>
      <section className="stat-row cols-3">
        <article className="stat"><p>Total spent</p><strong>${successfulPayments.reduce((total, payment) => total + Number(payment.amount), 0).toFixed(2)}</strong><span>Successful payments recorded</span></article>
        <article className="stat"><p>Pending</p><strong>${pendingPayments.reduce((total, payment) => total + Number(payment.amount), 0).toFixed(2)}</strong><span>Payment records awaiting completion</span></article>
        <article className="stat"><p>Transactions</p><strong>{transactions.length}</strong><span>Recorded in your account</span></article>
      </section>
      <div className="brief-layout" style={{ marginTop: 14 }}>
        <article className="panel">
          <h2>Transaction history</h2>
          <div className="filter-pills">
            {[["All", "All transactions"], ["succeeded", "Successful"], ["pending", "Pending"], ["failed", "Failed"], ["refunded", "Refunded"]].map(([key, label]) => (
              <button key={key} type="button" className={filter === key ? "on" : ""} onClick={() => setFilter(key)}>{label}</button>
            ))}
          </div>
          {transactions.filter((row) => filter === "All" || row.status === filter).map((row) => (
            <div className="review-row" key={row.id}>
              <div><strong>{row.milestoneTitle || row.projectTitle}</strong><p className="hint">{row.projectTitle} · {row.status} · {row.createdAt}</p></div>
              <Link className="btn btn-line" to={`/client/invoices/${row.id}`}>Invoice</Link>
            </div>
          ))}
          {transactions.length === 0 ? <p className="hint">No payment records exist. Payments are not processed until a provider is configured.</p> : null}
        </article>
        <aside className="stack">
          <article className="panel">
            <h2>Payment method</h2>
            <p>No saved payment methods</p>
            <Link className="btn btn-line" to="/settings/payments">Manage payment methods</Link>
          </article>
          <article className="panel"><h2>Payment processing</h2><p>No payment provider is configured, so JOBEX records do not represent real charges or transfers.</p></article>
        </aside>
      </div>
    </ClientShell>
  );
}

export function InvoiceDetails() {
  const { id } = useParams();
  const [payment, setPayment] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    apiRequest("payments", { params: { id } }).then(({ data }) => {
      if (!data[0]) throw new Error("Payment record not found.");
      setPayment(data[0]);
    }).catch((requestError) => setError(requestError.message));
  }, [id]);
  return (
    <ClientShell active="/client/payments">
      <div className="ws-head">
        <div>
          <p className="eyebrow">Client payments / Invoice details</p>
          <h1>Payment receipt</h1>
          <p className="lede">Payment record #{id}{payment ? ` · ${payment.createdAt}` : ""}</p>
        </div>
        <button className="btn btn-primary" type="button" onClick={() => window.print()} disabled={!payment}>Print / save receipt</button>
      </div>
      {error ? <p className="field-error" role="alert">{error}</p> : null}
      {payment ? <div className="brief-layout">
        <article className="panel">
          <h2>Payment receipt #{payment.id}</h2>
          <p className={payment.status === "succeeded" ? "ok pill-ok" : "pill"}>{payment.status}</p>
          <div className="bill">
            <div><p className="eyebrow">Billed to</p><strong>{payment.clientName}</strong><p className="hint">{payment.clientEmail}</p></div>
            <div><p className="eyebrow">Freelancer</p><strong>{payment.freelancerName}</strong></div>
          </div>
          <div className="mile"><strong>{payment.milestoneTitle || payment.projectTitle}</strong><p className="hint">{payment.projectTitle} · {payment.createdAt}</p></div>
          <div className="total-row"><span>AMOUNT · {payment.status.toUpperCase()}</span><strong>{payment.amount.toFixed(2)} {payment.currency}</strong></div>
        </article>
        <article className="panel">
          <h2>Transaction details</h2>
          <p className="eyebrow">Database payment ID</p><p>{payment.id}</p>
          <p className="eyebrow">Provider reference</p><p>{payment.providerReference || "Not provided"}</p>
          <Link className="btn btn-line" to="/client/payments">View client payments</Link>
        </article>
      </div> : null}
    </ClientShell>
  );
}
