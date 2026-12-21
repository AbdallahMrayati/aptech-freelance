import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { apiRequest } from "../../api";
import { Logo } from "../../shared/ui";

const NAV = [
  ["/client", "Overview"],
  ["/client/projects", "My projects"],
  ["/client/proposals", "Received proposals"],
  ["/client/saved", "Saved freelancers"],
  ["/client/contracts", "Contracts"],
  ["/client/payments", "Payments"],
  ["/work/shopify-redesign", "Project workspace"],
  ["/settings", "Settings"]
];

export function ClientShell({ children, active }) {
  return (
    <div className="ws">
      <header className="ws-bar">
        <div className="ws-brand">
          <Logo />
          <span>Client workspace</span>
        </div>
        <div className="ws-tools">
          <Link to="/work/shopify-redesign">Messages</Link>
          <Link to="/notifications">Notifications <b>3</b></Link>
          <span className="who"><i>SS</i> Samira Saleh</span>
        </div>
      </header>
      <aside className="ws-side">
        <p className="eyebrow">Client workspace</p>
        <nav>
          {NAV.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === "/client"} className={({ isActive }) => (active ? (to === active ? "active" : "") : isActive ? "active" : "")}>{label}</NavLink>
          ))}
        </nav>
      </aside>
      <main className="ws-main">{children}</main>
    </div>
  );
}

export function ClientHome() {
  return (
    <ClientShell>
      <div className="ws-head">
        <div>
          <p className="eyebrow">Client workspace</p>
          <h1>Client dashboard</h1>
          <p className="lede">Welcome back, Samira. Here’s what needs your attention at Cedar & Co.</p>
        </div>
        <Link className="btn btn-primary" to="/client/post">Post a project</Link>
      </div>
      <section className="stat-row">
        <article className="stat dark">
          <p>Open briefs</p>
          <strong>2</strong>
          <span>1 draft ready for review</span>
        </article>
        <article className="stat">
          <p>Active contracts</p>
          <strong>1</strong>
          <span>Next milestone due Jun 22</span>
        </article>
        <article className="stat">
          <p>Pending proposals</p>
          <strong>3</strong>
          <span>2 on Arabic onboarding copy</span>
        </article>
        <article className="stat">
          <p>Total spent</p>
          <strong>$1,450</strong>
          <span>$750 funded or scheduled</span>
        </article>
      </section>
      <section className="dash-grid">
        <div className="dash-col">
          <article className="attn">
            <h2>Needs your attention</h2>
            <div className="attn-row">
              <div>
                <strong>Arabic onboarding copy</strong>
                <span>2 new proposals · Decision by Jun 18</span>
              </div>
              <Link className="mini" to="/client/proposals">Review proposals</Link>
            </div>
            <div className="attn-row">
              <div>
                <strong>Shopify storefront redesign</strong>
                <span>Theme build due Jun 22 · Omar Nasser</span>
              </div>
              <Link className="mini" to="/work/shopify-redesign">Open workspace</Link>
            </div>
            <div className="attn-row">
              <div>
                <strong>Summer campaign landing page</strong>
                <span>Draft · 2 brief details to complete</span>
              </div>
              <Link className="mini" to="/client/post">Resume draft</Link>
            </div>
          </article>
          <article className="panel">
            <h2>Active contracts</h2>
            <div className="spread">
              <div>
                <strong>Shopify storefront redesign</strong>
                <p className="hint">Omar Nasser · Milestone 2 of 3 · $1,000 fixed</p>
              </div>
              <Link className="mini dark" to="/client/projects/shopify-redesign">Manage project</Link>
            </div>
          </article>
          <article className="panel">
            <div className="spread">
              <h2>Milestone funding</h2>
              <span className="hint">$1,000 fixed</span>
            </div>
            <p className="hint">Shopify storefront redesign</p>
            <div className="fund-bar" aria-hidden="true"><i /><i /><i /></div>
            <div className="fund-legend">
              <span><b className="ok" /> Audit & structure<br />$250 approved</span>
              <span><b className="amber" /> Theme build<br />$500 funded</span>
              <span><b /> QA & handoff<br />$250 upcoming</span>
            </div>
          </article>
        </div>
        <div className="dash-col">
          <article className="panel">
            <h2>Recent messages</h2>
            <div className="msg">
              <div><strong>Omar Nasser</strong><p>“I’ve shared the preview link.”</p></div>
              <Link className="mini dark" to="/work/shopify-redesign">Open</Link>
            </div>
            <div className="msg">
              <div><strong>Lina Mansour</strong><p>“Happy to share a localized sample.”</p></div>
              <Link className="mini dark" to="/work/shopify-redesign">Open</Link>
            </div>
          </article>
          <article className="panel">
            <h2>Recommended freelancers</h2>
            <div className="msg">
              <div><strong>Maya Haddad</strong><p className="hint">Product designer · $65/hr · 4.9</p></div>
              <Link className="mini dark" to="/talent/maya">View</Link>
            </div>
            <div className="msg">
              <div><strong>Lina Mansour</strong><p className="hint">Arabic copywriter · $45/hr · 4.9</p></div>
              <Link className="mini dark" to="/talent/lina">View</Link>
            </div>
          </article>
          <article className="panel">
            <h2>Notifications</h2>
            <div className="msg">
              <div><strong>Milestone funding confirmed</strong><p className="hint">$500 funded for the theme build.</p></div>
              <Link className="mini dark" to="/notifications">View</Link>
            </div>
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
    title: "Shopify storefront redesign",
    category: "web",
    description: "Cedar & Co. needs a clearer product and collection browsing experience. Update our current Shopify theme and reduce friction at mobile checkout.",
    skills: "Shopify · Liquid · Responsive development",
    minBudget: "800",
    maxBudget: "1200",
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
            <ReviewRow label="Shopify storefront redesign" text="Web development · E-commerce development" onEdit={() => setStep(0)} />
            <ReviewRow label="Description" text="Refresh Cedar & Co.’s storefront and simplify checkout on mobile." onEdit={() => setStep(1)} />
            <ReviewRow label="Required skills" text="Shopify, Liquid, responsive development" onEdit={() => setStep(2)} />
            <ReviewRow label="Deliverables" text="Audit and collection structure; templates; checkout QA and guide." onEdit={() => setStep(3)} />
            <ReviewRow label="Budget and timing" text="$800–$1,200 fixed · Jun 8–29 · Intermediate or expert" onEdit={() => setStep(4)} />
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
            <p className="eyebrow">Cedar & Co.</p>
            <h2>Shopify storefront redesign</h2>
            <p className="hint">{step >= 4 ? "Web development · Fixed price · $800–$1,200" : "Web development · E-commerce development"}</p>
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
  const slug = searchParams.get("slug") || "shopify-redesign";
  const [project, setProject] = useState(null);
  useEffect(() => {
    apiRequest("projects", { params: { slug } }).then((result) => setProject(result.data[0] || null)).catch(() => {});
  }, [slug]);
  const title = project?.title || "Project published successfully";
  const budget = project?.budget || "$800–$1,200";
  const timing = project?.timing || "3 weeks";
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
          <p className="hint">{project?.categoryName || "Web development"} · {project?.client || "Cedar & Co."} · {budget} · {timing}</p>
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

const PROJECT_ROWS = [
  ["Shopify storefront redesign", "Active", "$1,000", "Milestone due Jun 22", "Open project", "/client/projects/shopify-redesign"],
  ["Arabic onboarding copy", "Active", "$250–$400", "2 proposals to review", "View proposals", "/client/proposals"],
  ["Summer campaign landing page", "Draft", "$600 target", "2 details missing", "Edit draft", "/client/post"],
  ["Product catalog clean-up", "Completed", "$450", "Completed May 28", "View contract", "/client/contracts"],
  ["Homepage copy refresh", "Closed", "$300 target", "Closed May 17", "View brief", "/projects"]
];

const BIDS = [
  ["Omar Nasser", "Full-stack developer · 4.9 (34 reviews)", "Strongest Shopify/Liquid match; includes checkout QA.", "$1,000", "3 weeks", "Selected", "/client/proposals/omar"],
  ["Maya Haddad", "Product designer · 4.9 (28 reviews)", "UX and prototypes; development is a separate handoff.", "$1,150", "3 weeks", "Selected", "/client/proposals/maya"],
  ["Rami Khalil", "E-commerce developer · 4.8 (19 reviews)", "Theme migration included; checkout QA is not included.", "$900", "4 weeks", "Shortlist", "/client/proposals/rami"]
];

export function Proposals() {
  return (
    <ClientShell active="/client/proposals">
      <div className="ws-head">
        <div>
          <p className="eyebrow">My projects / Proposal inbox</p>
          <h1>Received proposals</h1>
          <p className="lede">Review bids using the same scope, dates, and cost breakdown.</p>
        </div>
        <Link className="btn btn-primary" to="/client/compare">Compare selected (2)</Link>
      </div>
      <div className="pair">
        <label className="field"><span>Project</span>
          <select className="control" defaultValue="Shopify storefront redesign"><option>Shopify storefront redesign</option><option>Arabic onboarding copy</option></select>
        </label>
        <label className="field"><span>Sort by</span>
          <select className="control" defaultValue="Best match"><option>Best match</option><option>Price</option><option>Newest</option></select>
        </label>
      </div>
      <div className="filter-pills">
        {["All 3", "Shortlisted 2", "New 1", "Archived"].map((name, i) => <button key={name} type="button" className={i === 0 ? "on" : ""}>{name}</button>)}
      </div>
      <article className="tip">
        <strong>Suggested shortlist</strong>
        <p>Omar matches implementation and QA. Maya matches exploratory UX. Compare what each has priced before deciding.</p>
      </article>
      <div className="stack" style={{ marginTop: 12 }}>
        {BIDS.map((bid) => (
          <article className="panel bid" key={bid[0]}>
            <div>
              <strong>{bid[0]}</strong>
              <p className="hint">{bid[1]}</p>
              <p>{bid[2]}</p>
            </div>
            <div>
              <strong>{bid[3]}</strong>
              <p className="hint">{bid[4]}</p>
            </div>
            <button className="mini" type="button">{bid[5]}</button>
            <Link className="mini dark" to={bid[6]}>View proposal</Link>
          </article>
        ))}
      </div>
    </ClientShell>
  );
}

export function MyProjects() {
  const [filter, setFilter] = useState("All 5");
  const filters = ["All 5", "Active 2", "Draft 1", "Completed 1", "Closed 1"];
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
        {filters.map((name) => <button key={name} type="button" className={filter === name ? "on" : ""} onClick={() => setFilter(name)}>{name}</button>)}
      </div>
      <div className="pair">
        <label className="field"><span>Search projects</span><input className="control" placeholder="Title or freelancer" /></label>
        <label className="field"><span>Sort by</span>
          <select className="control" defaultValue="Recently updated"><option>Recently updated</option><option>Budget</option><option>Status</option></select>
        </label>
      </div>
      <div className="table-card">
        <div className="table-head"><span>Project</span><span>Status</span><span>Budget</span><span>Activity</span><span>Manage</span></div>
        {PROJECT_ROWS.filter((row) => filter.startsWith("All") || row[1] === filter.split(" ")[0]).map((row) => (
          <div className="table-row" key={row[0]}>
            <strong>{row[0]}</strong>
            <span>{row[1]}</span>
            <span>{row[2]}</span>
            <span>{row[3]}</span>
            <Link className="mini dark" to={row[5]}>{row[4]}</Link>
          </div>
        ))}
      </div>
    </ClientShell>
  );
}

const MILES = [
  ["01 Audit & structure", "Jun 12 · Store audit and collection structure · $250 · Approved"],
  ["02 Theme build", "Jun 22 · Product and collection templates · $500 · In progress"],
  ["03 QA & handoff", "Jun 29 · Mobile checkout QA and handoff guide · $250 · Upcoming"]
];

function Miles({ items }) {
  return items.map(([title, text]) => (
    <div className="mile" key={title}><strong>{title}</strong><p className="hint">{text}</p></div>
  ));
}

export function ManageProject() {
  return (
    <ClientShell active="/client/projects">
      <div className="ws-head">
        <div>
          <p className="eyebrow">My projects / Active contract</p>
          <h1>Shopify storefront redesign</h1>
          <p className="lede">Omar Nasser · Cedar & Co. · Fixed contract $1,000 · Jun 8–29</p>
        </div>
        <Link className="btn btn-primary" to="/work/shopify-redesign">Open workspace</Link>
      </div>
      <div className="tabs">
        <span className="on">Overview</span>
        <Link to="/client/proposals">Proposals 3</Link>
        <span>Milestones 3</span>
        <span>Activity</span>
      </div>
      <div className="brief-layout">
        <div className="stack">
          <article className="panel">
            <h2>Project timeline</h2>
            <p className="hint">1 of 3 milestones approved · $250 paid · $500 funded</p>
            <Miles items={MILES} />
          </article>
          <article className="panel">
            <h2>Recent activity</h2>
            <div className="review-row">
              <div>
                <strong>Jun 14 · Omar shared a theme preview</strong>
                <p className="hint">Collection templates v2 added to Shared files.</p>
              </div>
              <Link className="btn btn-line" to="/work/shopify-redesign/files">View file</Link>
            </div>
            <div className="review-row">
              <div>
                <strong>Jun 12 · Samira approved Audit & structure</strong>
                <p className="hint">First milestone payment released.</p>
              </div>
              <Link className="btn btn-line" to="/client/invoices/jbx-2026-0184">View receipt</Link>
            </div>
          </article>
        </div>
        <aside className="stack">
          <article className="panel">
            <h2>Assigned freelancer</h2>
            <div className="review-row" style={{ borderTop: 0 }}>
              <div>
                <strong>Omar Nasser</strong>
                <p className="hint">Full-stack developer · 4.9 (34 reviews)</p>
              </div>
              <Link className="btn btn-line" to="/work/shopify-redesign">Message</Link>
            </div>
          </article>
          <article className="panel">
            <h2>Project controls</h2>
            <p>Brief changes are separate from changes to an active contract’s scope, price, or dates.</p>
            <Link className="btn btn-line" to="/client/projects/shopify-redesign/edit">Edit project details</Link>
            <Link className="btn btn-line" to="/client/proposals">View 3 proposals</Link>
            <Link className="btn btn-line" to="/client/contracts">Manage contract</Link>
          </article>
        </aside>
      </div>
    </ClientShell>
  );
}

export function EditProject() {
  return (
    <ClientShell active="/client/projects">
      <div className="ws-head">
        <div>
          <p className="eyebrow">My projects / Edit listing</p>
          <h1>Edit project</h1>
          <p className="lede">Update the public brief without changing the current contract.</p>
        </div>
        <Link className="btn btn-primary" to="/client/projects/shopify-redesign">Save changes</Link>
      </div>
      <div className="brief-layout">
        <form className="panel">
          <h2>Project information</h2>
          <label className="field"><span>Project title</span><input className="control" defaultValue="Shopify storefront redesign" /></label>
          <label className="field"><span>Category</span>
            <select className="control" defaultValue="Web development / E-commerce"><option>Web development / E-commerce</option></select>
          </label>
          <label className="field"><span>Description</span><textarea className="control" defaultValue="Refresh Cedar & Co.’s Shopify storefront and simplify checkout on mobile." /></label>
          <label className="field"><span>Required skills</span><input className="control" defaultValue="Shopify, Liquid, responsive development" /></label>
          <label className="field"><span>Deliverables</span><textarea className="control" defaultValue="Collection and product templates, mobile checkout QA, and handoff guide." /></label>
          <div className="pair">
            <label className="field"><span>Budget</span><input className="control" defaultValue="$800–$1,200" /></label>
            <label className="field"><span>Timeline</span><input className="control" defaultValue="3 weeks · Jun 8–29" /></label>
          </div>
        </form>
        <aside className="stack">
          <article className="panel">
            <h2>Updating a live brief</h2>
            <p>New applicants will see your changes. Existing proposals are not repriced automatically.</p>
            <Link className="btn btn-line" to="/projects/shopify-redesign">Preview changes</Link>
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

const PROPOSAL_PEOPLE = {
  omar: {
    kicker: "Omar Nasser",
    sub: "Shopify storefront redesign · Submitted Jun 4 · Shortlisted",
    role: "Full-stack developer · 4.9 (34 reviews) · $70/hr",
    skills: ["Shopify", "Liquid", "React"],
    profile: "/talent/omar",
    letter: "Hi Samira, I can simplify product discovery and mobile checkout while keeping your current theme. I’ll stage the update so you can review changes before they go live.",
    steps: ["Audit collections and mobile checkout friction.", "Update templates in a staging theme.", "Test checkout and hand off a short update guide."],
    miles: [
      ["01 Audit & structure", "Jun 12 · Store audit and collection structure · $250"],
      ["02 Theme build", "Jun 22 · Product and collection templates · $500"],
      ["03 QA & handoff", "Jun 29 · Mobile checkout QA and handoff guide · $250"]
    ],
    bid: "$1,000",
    when: "3 weeks · Jun 8–29 · 3 milestones",
    scope: "Implementation and checkout QA included. Ongoing maintenance not included."
  },
  maya: {
    kicker: "Maya Haddad",
    sub: "Shopify storefront redesign · Shortlisted",
    role: "Product designer · 4.9 (28 reviews) · $65/hr",
    skills: ["Figma", "UX research", "Prototyping"],
    profile: "/talent/maya",
    letter: "UX and prototypes; development is a separate handoff.",
    steps: [],
    miles: [],
    bid: "$1,150",
    when: "3 weeks · Jun 10–Jul 1",
    scope: "UX review, prototypes, design handoff. Development not included."
  },
  rami: {
    kicker: "Rami Khalil",
    sub: "Shopify storefront redesign · New",
    role: "E-commerce developer · 4.8 (19 reviews) · $60/hr",
    skills: ["Shopify", "Liquid", "JavaScript"],
    profile: "/talent",
    letter: "Theme migration included; checkout QA is not included.",
    steps: [],
    miles: [],
    bid: "$900",
    when: "4 weeks · Jun 10–Jul 8",
    scope: "Theme and migration. Mobile checkout QA not included."
  }
};

export function ProposalDetail() {
  const { id } = useParams();
  const p = PROPOSAL_PEOPLE[id] || PROPOSAL_PEOPLE.omar;
  return (
    <ClientShell active="/client/proposals">
      <div className="ws-head">
        <div>
          <p className="eyebrow">Received proposals / {p.kicker}</p>
          <h1>Proposal details</h1>
          <p className="lede">{p.sub}</p>
        </div>
      </div>
      <div className="brief-layout">
        <div className="stack">
          <article className="panel">
            <h2>Freelancer summary</h2>
            <div className="review-row" style={{ borderTop: 0 }}>
              <div>
                <strong>{p.kicker}</strong>
                <p className="hint">{p.role}</p>
                <div className="chips" style={{ marginTop: 8 }}>{p.skills.map((s) => <span className="chip" key={s}>{s}</span>)}</div>
              </div>
              <Link className="btn btn-line" to={p.profile}>View profile</Link>
            </div>
          </article>
          <article className="panel">
            <h2>Cover letter</h2>
            <p>{p.letter}</p>
            {p.steps.length ? <>
              <h2>Proposed approach</h2>
              <ol>{p.steps.map((s) => <li key={s}>{s}</li>)}</ol>
            </> : null}
          </article>
          {p.miles.length ? (
            <article className="panel">
              <h2>Timeline and pricing breakdown</h2>
              <Miles items={p.miles} />
            </article>
          ) : null}
        </div>
        <article className="panel">
          <h2>Fixed bid · {p.bid}</h2>
          <p className="hint">{p.when}</p>
          <p>{p.scope}</p>
          <Link className="btn btn-primary" to="/client/hire">Accept & review hire</Link>
          <Link className="btn btn-line" to="/work/shopify-redesign">Message {p.kicker.split(" ")[0]}</Link>
          <Link className="btn btn-line" to="/client/proposals">Decline proposal</Link>
        </article>
      </div>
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
  return (
    <ClientShell active="/client/proposals">
      <div className="ws-head">
        <div>
          <p className="eyebrow">Received proposals / Comparison</p>
          <h1>Compare proposals</h1>
          <p className="lede">Compare bids for Shopify storefront redesign using the same scope and milestones.</p>
        </div>
        <Link className="btn btn-primary" to="/client/proposals">Add proposal</Link>
      </div>
      <article className="tip">
        <p className="eyebrow">Cedar & Co. · Fixed price estimate $800–$1,200</p>
        <p>Compare what each price includes. A lower bid may leave part of the brief unpriced.</p>
      </article>
      <Matrix
        label="Freelancer"
        people={["Omar Nasser", "Maya Haddad", "Rami Khalil"]}
        links={["/client/proposals/omar", "/client/proposals/maya", "/client/proposals/rami"]}
        rows={[
          ["Bid and duration", "$1,000 · 3 weeks", "$1,150 · 3 weeks", "$900 · 4 weeks"],
          ["Included deliverables", "Theme, mobile QA, handoff", "UX review, prototypes, design handoff", "Theme and migration"],
          ["Skills", "Shopify · Liquid · React", "Figma · UX research · Prototyping", "Shopify · Liquid · JavaScript"],
          ["Rating", "4.9 (34)", "4.9 (28)", "4.8 (19)"],
          ["Proposed timing", "Jun 8–29", "Jun 10–Jul 1", "Jun 10–Jul 8"],
          ["Scope to clarify", "Ongoing maintenance", "Development not included", "Mobile checkout QA not included"]
        ]}
      />
    </ClientShell>
  );
}

export function CompareFreelancers() {
  return (
    <ClientShell active="/client/saved">
      <div className="ws-head">
        <div>
          <p className="eyebrow">Saved freelancers / Comparison</p>
          <h1>Compare freelancers</h1>
          <p className="lede">Compare shortlisted talent on professional fit, evidence, and availability.</p>
        </div>
        <Link className="btn btn-primary" to="/talent">Add candidate</Link>
      </div>
      <article className="tip">
        <p className="eyebrow">Smart talent shortlist · 3 of 3 slots</p>
        <p>Priority skills for your storefront project: Shopify, mobile UX, and checkout QA.</p>
      </article>
      <Matrix
        label="Freelancer"
        people={["Omar Nasser", "Maya Haddad", "Rami Khalil"]}
        links={["/client/proposals/omar", "/client/proposals/maya", "/client/proposals/rami"]}
        rows={[
          ["Strongest fit", "Shopify implementation", "Mobile UX and prototypes", "Theme migration"],
          ["Skills", "Shopify · Liquid · React", "Figma · UX research · Prototyping", "Shopify · Liquid · JavaScript"],
          ["Experience", "7 years", "6 years", "5 years"],
          ["Rating", "4.9 (34 reviews)", "4.9 (28 reviews)", "4.8 (19 reviews)"],
          ["Pricing", "$70/hr", "$65/hr", "$60/hr"],
          ["Availability", "Starts Jun 8", "Starts Jun 10", "Starts Jun 10"],
          ["Portfolio highlight", "Northline Shopify rebuild", "Cedar retail checkout study", "Market Row theme migration"]
        ]}
      />
    </ClientShell>
  );
}

export function SavedFreelancers() {
  const [filter, setFilter] = useState("Storefront refresh 2");
  return (
    <ClientShell>
      <div className="ws-head">
        <div>
          <p className="eyebrow">Client workspace</p>
          <h1>Saved freelancers</h1>
          <p className="lede">Organize people around your hiring needs and compare up to three candidates.</p>
        </div>
        <Link className="btn btn-primary" to="/client/talent">Compare selected (2)</Link>
      </div>
      <div className="filter-pills">
        {["Storefront refresh 2", "Localization bench 1", "All saved 3"].map((name) => (
          <button key={name} type="button" className={filter === name ? "on" : ""} onClick={() => setFilter(name)}>{name}</button>
        ))}
      </div>
      <div className="brief-layout">
        <div className="stack">
          {(filter !== "Localization bench 1") && (
            <article className="panel">
              <h2>Storefront refresh</h2>
              <div className="review-row" style={{ borderTop: 0 }}>
                <div><strong>Omar Nasser</strong><p className="hint">Full-stack developer · Shopify, Liquid · $70/hr · 4.9 (34)</p></div>
                <button className="btn btn-line" type="button">Remove</button>
              </div>
              <label className="field"><span>Private note · Omar</span><input className="control" defaultValue="Implementation and QA fit. Ask about post-launch support." /></label>
              <div className="review-row">
                <div><strong>Maya Haddad</strong><p className="hint">Product designer · Figma, UX research · $65/hr · 4.9 (28)</p></div>
                <button className="btn btn-line" type="button">Remove</button>
              </div>
              <label className="field"><span>Private note · Maya</span><input className="control" defaultValue="Strong checkout prototype examples. Confirm development handoff." /></label>
            </article>
          )}
          {(filter === "Storefront refresh 2" || filter === "All saved 3" || filter === "Localization bench 1") && (
            <article className="panel">
              <h2>Localization bench</h2>
              <div className="review-row" style={{ borderTop: 0 }}>
                <div><strong>Lina Mansour</strong><p className="hint">Arabic copywriter · Localization · $45/hr · 4.9 (21)</p></div>
                <button className="btn btn-line" type="button">Remove</button>
              </div>
            </article>
          )}
        </div>
        <article className="tip">
          <h2>Shortlist suggestions</h2>
          <p>Omar covers implementation. Maya covers product discovery and prototyping. Keep them together to compare scope and invite the right person.</p>
          <Link className="btn btn-line" to="/talent">Find more talent</Link>
          <button className="btn btn-line" type="button">New collection</button>
        </article>
      </div>
    </ClientShell>
  );
}

export function InviteFreelancer() {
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
        <form className="panel" onSubmit={(e) => e.preventDefault()}>
          <div className="review-row" style={{ borderTop: 0 }}>
            <div>
              <strong>Omar Nasser</strong>
              <p className="hint">Full-stack developer · $70/hr · 4.9 (34 reviews)</p>
            </div>
            <Link className="btn btn-line" to="/talent/omar">View profile</Link>
          </div>
          <label className="field"><span>Select a project</span>
            <select className="control" defaultValue="Shopify storefront redesign"><option>Shopify storefront redesign</option><option>Arabic onboarding copy</option></select>
          </label>
          <label className="field"><span>Invitation message</span>
            <textarea className="control" defaultValue="Hi Omar — we’re refreshing the Cedar & Co. Shopify storefront. I’d like you to review the brief and let us know if you’re available for a three-week engagement." />
          </label>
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
          <h2>Invitation sent</h2>
          <p>Omar can review your brief, ask questions, or send a proposal. Track the response in Received proposals.</p>
          <Link className="btn btn-line" to="/client/proposals">View proposal inbox</Link>
        </article>
      </div>
    </ClientShell>
  );
}

export function HireFreelancer() {
  return (
    <ClientShell active="/client/contracts">
      <div className="ws-head">
        <div>
          <p className="eyebrow">Proposal details / Contract review</p>
          <h1>Hire freelancer</h1>
          <p className="lede">Review the terms both sides will see before starting the contract.</p>
        </div>
      </div>
      <div className="brief-layout">
        <div className="stack">
          <article className="panel">
            <h2>Shopify storefront redesign</h2>
            <p className="hint">Omar Nasser · Samira Saleh, Cedar & Co.</p>
            <div className="mile">
              <strong>Scope and deliverables</strong>
              <p>Update Shopify product and collection templates, test mobile checkout, and deliver a handoff guide. Maintenance after launch is out of scope.</p>
            </div>
            <div className="mile">
              <strong>Timeline</strong>
              <p className="hint">Jun 8–29 · 3 weeks · Fixed-price contract</p>
            </div>
          </article>
          <article className="panel">
            <h2>Agreed milestones</h2>
            <Miles items={[
              ["01 Audit & structure", "Jun 12 · Store audit and collection structure · $250"],
              ["02 Theme build", "Jun 22 · Product and collection templates · $500"],
              ["03 QA & handoff", "Jun 29 · Mobile checkout QA and handoff guide · $250"]
            ]} />
          </article>
        </div>
        <article className="panel">
          <h2>Review & confirm</h2>
          <p className="hint">Contract total</p>
          <p className="total-row"><strong>$1,000</strong></p>
          <p>Fund $250 for the first milestone now. Review work before releasing payment.</p>
          <p className="hint">Visa ending in 4242</p>
          <label className="field" style={{ gridTemplateColumns: "auto 1fr", alignItems: "center" }}>
            <input type="checkbox" defaultChecked /> <span>I have reviewed the scope, dates, and payment terms.</span>
          </label>
          <Link className="btn btn-primary" to="/states/hired">Confirm hire & fund $250</Link>
          <Link className="btn btn-line" to="/client/proposals/omar">Back to proposal</Link>
        </article>
      </div>
    </ClientShell>
  );
}

const CONTRACTS = [
  ["Active", "Shopify storefront redesign", "Omar Nasser · $1,000 fixed · Milestone 2 of 3", "Open workspace", "/work/shopify-redesign"],
  ["Pending", "Arabic onboarding copy", "Lina Mansour · $350 proposed · Awaiting accepted terms", "Review terms", "/client/hire"],
  ["Completed", "Product catalog clean-up", "Maya Haddad · $450 fixed · Completed May 28", "View contract", "/work/shopify-redesign/contract"],
  ["Cancelled", "Spring promo landing page", "Rami Khalil · $500 estimate · Cancelled before kickoff May 15", "View history", "/client/projects"]
];

export function ClientContracts() {
  const [filter, setFilter] = useState("All");
  const filters = [["All", "All contracts 4"], ["Active", "Active 1"], ["Pending", "Pending 1"], ["Completed", "Completed 1"], ["Cancelled", "Cancelled 1"]];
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
        {filters.map(([key, label]) => <button key={key} type="button" className={filter === key ? "on" : ""} onClick={() => setFilter(key)}>{label}</button>)}
      </div>
      <div className="pair">
        <label className="field"><span>Search contracts</span><input className="control" placeholder="Project title or freelancer" /></label>
        <label className="field"><span>Sort by</span>
          <select className="control" defaultValue="Latest activity"><option>Latest activity</option><option>Status</option><option>Amount</option></select>
        </label>
      </div>
      <article className="panel">
        <h2>Contracts</h2>
        {CONTRACTS.filter((row) => filter === "All" || row[0] === filter).map((row) => (
          <div className="review-row" key={row[1]}>
            <div>
              <strong>{row[0]} · {row[1]}</strong>
              <p className="hint">{row[2]}</p>
            </div>
            <Link className={row[0] === "Active" ? "btn btn-night" : "btn btn-line"} to={row[4]}>{row[3]}</Link>
          </div>
        ))}
      </article>
    </ClientShell>
  );
}

const TX = [
  ["Held", "Jun 14 · Theme build funding", "Shopify storefront redesign · $500 · Held"],
  ["Released", "Jun 12 · Audit & structure", "Shopify storefront redesign · $250 · Released"],
  ["Released", "May 28 · Catalog clean-up", "Product catalog clean-up · $450 · Released"]
];

export function ClientPayments() {
  const [filter, setFilter] = useState("All");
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
        <article className="stat"><p>Total spent</p><strong>$1,450</strong><span>Released payments</span></article>
        <article className="stat"><p>Held for review</p><strong>$500</strong><span>Theme build · Shopify redesign</span></article>
        <article className="stat"><p>Upcoming funding</p><strong>$250</strong><span>QA & handoff · Jun 29</span></article>
      </section>
      <div className="brief-layout" style={{ marginTop: 14 }}>
        <article className="panel">
          <h2>Transaction history</h2>
          <div className="filter-pills">
            {[["All", "All transactions"], ["Released", "Released"], ["Held", "Held"], ["Scheduled", "Scheduled"]].map(([key, label]) => (
              <button key={key} type="button" className={filter === key ? "on" : ""} onClick={() => setFilter(key)}>{label}</button>
            ))}
          </div>
          {TX.filter((row) => filter === "All" || row[0] === filter).map((row) => (
            <div className="review-row" key={row[1]}>
              <div><strong>{row[1]}</strong><p className="hint">{row[2]}</p></div>
              <Link className="btn btn-line" to="/client/invoices/jbx-2026-0184">Invoice</Link>
            </div>
          ))}
        </article>
        <aside className="stack">
          <article className="panel">
            <h2>Payment method</h2>
            <p>Visa ending in 4242 · Default</p>
            <Link className="btn btn-line" to="/settings/billing">Update method</Link>
          </article>
          <article className="panel">
            <h2>Upcoming payment</h2>
            <p>QA & handoff · $250 · Due Jun 29. Fund when the milestone is ready to start.</p>
            <Link className="btn btn-line" to="/client/contracts">Review scheduled payment</Link>
          </article>
        </aside>
      </div>
    </ClientShell>
  );
}

export function InvoiceDetails() {
  return (
    <ClientShell active="/client/payments">
      <div className="ws-head">
        <div>
          <p className="eyebrow">Client payments / Invoice details</p>
          <h1>Invoice details</h1>
          <p className="lede">Invoice JBX-2026-0184 · Issued Jun 12, 2026</p>
        </div>
        <button className="btn btn-primary" type="button">Download invoice</button>
      </div>
      <div className="brief-layout">
        <article className="panel">
          <h2>Invoice JBX-2026-0184</h2>
          <p className="ok pill-ok">Paid · Jun 12</p>
          <div className="bill">
            <div>
              <p className="eyebrow">Billed to</p>
              <strong>Samira Saleh</strong>
              <p>Cedar & Co.</p>
              <p className="hint">samira@cedar.example</p>
            </div>
            <div>
              <p className="eyebrow">Freelancer</p>
              <strong>Omar Nasser</strong>
              <p className="hint">Full-stack developer</p>
            </div>
          </div>
          <div className="mile">
            <strong>Audit & structure</strong>
            <p className="hint">Shopify storefront redesign · Milestone 01 · Approved Jun 12</p>
          </div>
          <div className="total-row">
            <span>TOTAL PAID</span>
            <strong>$250 USD</strong>
          </div>
        </article>
        <article className="panel">
          <h2>Transaction details</h2>
          <p className="eyebrow">Transaction ID</p>
          <p>TXN-0612-042</p>
          <p className="eyebrow">Payment method</p>
          <p>Visa ending in 4242</p>
          <p className="eyebrow">Contract reference</p>
          <p>JBX-C104 · Shopify storefront redesign</p>
          <Link className="btn btn-line" to="/client/payments">View client payments</Link>
        </article>
      </div>
    </ClientShell>
  );
}
