import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Logo } from "../../shared/ui";

const WORK = [
  ["/freelancer", "Dashboard"],
  ["/freelancer/profile", "Profile"],
  ["/freelancer/portfolio", "Portfolio"],
  ["/freelancer/proposals", "Proposals"],
  ["/freelancer/saved", "Saved projects"],
  ["/freelancer/contracts", "Contracts"],
  ["/freelancer/earnings", "Earnings"]
];
const ACCOUNT = [
  ["/work/shopify-redesign", "Messages"],
  ["/notifications", "Notifications"],
  ["/settings", "Account settings"]
];

export function FreelancerShell({ children, active }) {
  const item = (to, label) => (
    <NavLink key={to} to={to} end={to === "/freelancer"} className={({ isActive }) => (active ? (to === active ? "active" : "") : isActive ? "active" : "")}>{label}</NavLink>
  );
  return (
    <div className="ws">
      <header className="ws-bar">
        <div className="ws-brand"><Logo /><span>Freelancer workspace</span></div>
        <div className="ws-tools">
          <Link to="/work/shopify-redesign">Messages</Link>
          <Link to="/notifications">Notifications</Link>
          <span className="who"><i>ON</i> Omar Nasser</span>
        </div>
      </header>
      <aside className="ws-side">
        <p className="eyebrow">Workspace</p>
        <nav>{WORK.map(([to, label]) => item(to, label))}</nav>
        <p className="eyebrow" style={{ marginTop: 16 }}>Account</p>
        <nav>{ACCOUNT.map(([to, label]) => item(to, label))}</nav>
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
  return (
    <FreelancerShell>
      <Head kicker="Freelancer workspace" title="Freelancer Dashboard" lede="Welcome back, Omar. Here is what needs your attention today." action={<span className="step-nav-end"><Link className="btn btn-line" to="/freelancer/profile">Edit profile</Link><Link className="btn btn-primary" to="/freelancer/recommended">Browse projects</Link></span>} />
      <section className="stat-row">
        <article className="stat dark"><p>Profile complete</p><strong>80%</strong><span>Add another portfolio sample</span></article>
        <article className="stat"><p>Active contract</p><strong>1</strong><span>Next milestone: Jun 22</span></article>
        <article className="stat"><p>Open proposals</p><strong>3</strong><span>1 shortlisted by a client</span></article>
        <article className="stat"><p>Total earnings</p><strong>$2,460</strong><span>View your earnings breakdown</span></article>
      </section>
      <div className="brief-layout" style={{ marginTop: 12 }}>
        <div className="stack">
          <article className="attn">
            <div className="attn-row"><div><p>Active contract</p><strong>Cedar & Co. · Samira Saleh</strong></div><span className="pill">In progress</span></div>
            <div><strong>Shopify storefront redesign</strong><p>1 of 3 milestones approved · $250 of $1,000 released</p></div>
            <div className="track"><i style={{ width: "25%" }} /></div>
            <div className="step-nav-end"><Link className="btn btn-secondary" to="/work/shopify-redesign">Open workspace</Link><Link className="btn btn-secondary" to="/work/shopify-redesign">Message Samira</Link></div>
          </article>
          <article className="panel">
            <h2>Recommended projects</h2>
            <p className="hint">Based on your skills and availability.</p>
            <div className="review-row"><div><strong>Monthly sales dashboard</strong><p className="hint">React · dashboard reporting · $450–$700</p></div><Link className="btn btn-line" to="/projects/sales-dashboard">View project</Link></div>
            <div className="review-row"><div><strong>Subscription checkout improvements</strong><p className="hint">Shopify · checkout integrations · $500–$750</p></div><Link className="btn btn-line" to="/projects">View project</Link></div>
          </article>
        </div>
        <aside className="stack">
          <article className="panel">
            <h2>Next actions</h2>
            <p className="hint">Prioritized around deadlines.</p>
            <div className="mile"><strong>Review theme checklist</strong><p className="hint">Due Jun 22 · Shopify storefront redesign</p></div>
            <Link className="btn btn-primary" to="/work/shopify-redesign">Open milestone</Link>
            <div className="mile"><strong>Finish your profile</strong><p className="hint">Add a second portfolio case study.</p></div>
            <Link className="btn btn-line" to="/freelancer/portfolio/new">Add portfolio project</Link>
          </article>
          <article className="panel">
            <h2>Notifications</h2>
            <div className="mile"><strong>Unread · New message</strong><p>Samira asked about the mobile menu.</p></div>
            <div className="mile"><strong>Proposal shortlisted</strong><p>A client shortlisted Mobile cart improvements.</p></div>
            <Link className="btn btn-line" to="/notifications">View notifications</Link>
          </article>
        </aside>
      </div>
    </FreelancerShell>
  );
}

export function EditProfile() {
  return (
    <FreelancerShell active="/freelancer/profile">
      <Head kicker="Freelancer workspace" title="Edit Profile" lede="Update what clients see when they open your freelancer profile." action={<span className="step-nav-end"><Link className="btn btn-line" to="/talent/omar">Preview profile</Link><Link className="btn btn-primary" to="/freelancer">Save changes</Link></span>} />
      <div className="brief-layout">
        <div className="stack">
          <form className="panel">
            <h2>Professional information</h2>
            <p className="hint">Use a title that describes the work you do best.</p>
            <div className="pair">
              <label className="field"><span>Display name</span><input className="control" defaultValue="Omar Nasser" /></label>
              <label className="field"><span>Professional title</span><input className="control" defaultValue="Full-stack developer" /></label>
            </div>
            <label className="field"><span>Biography</span><textarea className="control" defaultValue="I build Shopify storefronts and full-stack web applications. I focus on accessible interfaces, maintainable integrations, and tidy handoffs." /></label>
            <label className="field"><span>Specialization</span><input className="control" defaultValue="E-commerce development" /></label>
            <p className="hint">Skills</p>
            <div className="chips"><span className="chip">Shopify</span><span className="chip">React</span><span className="chip">Node.js</span><button className="chip" type="button">Add skill</button></div>
          </form>
          <form className="panel">
            <h2>Experience, pricing & availability</h2>
            <div className="pair">
              <label className="field"><span>Years of experience</span><input className="control" defaultValue="6 years" /></label>
              <label className="field"><span>Hourly rate (USD)</span><input className="control" defaultValue="$70" /></label>
            </div>
            <label className="field"><span>Current availability</span><input className="control" defaultValue="20 hours per week" /></label>
            <label className="field"><span>Most recent role</span><input className="control" defaultValue="Independent Shopify developer · 2021–present" /></label>
            <p className="hint">Add past roles and contract highlights to show the work you’ve done.</p>
            <div className="step-nav-end"><button className="btn btn-line" type="button">Add experience</button><button className="btn btn-primary" type="button">Save changes</button></div>
          </form>
        </div>
        <aside className="stack">
          <article className="panel">
            <p className="eyebrow">Public preview</p>
            <p className="hint">[ Profile image ]</p>
            <h2>Omar Nasser</h2>
            <p>Full-stack developer</p>
            <p className="hint">4.9 ★ (34 reviews) · $70/hr</p>
            <div className="chips"><span className="chip">Shopify</span><span className="chip">React</span><span className="chip">Node.js</span></div>
            <Link className="btn btn-line" to="/talent/omar">Open full preview</Link>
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

const FOLIO = [
  ["coffee", "Northline Coffee Shopify rebuild", "Published", "Reworked collection pages and simplified the mobile cart for a specialty coffee retailer.", ["Shopify", "Liquid"], "northline"],
  ["field", "Fieldnote inventory dashboard", "Published", "Built a React dashboard for stock alerts and weekly inventory reporting.", ["React", "Node.js"], "fieldnote"],
  ["aster", "Aster Studio subscription checkout", "Draft", "Documenting subscription options and checkout accessibility improvements.", ["Shopify", "Accessibility"], "aster"]
];

export function Portfolio() {
  return (
    <FreelancerShell active="/freelancer/portfolio">
      <Head kicker="Freelancer workspace / Profile" title="Portfolio Management" lede="Show your best work, then drag or use the order controls to arrange it." action={<span className="step-nav-end"><Link className="btn btn-line" to="/talent/omar">Preview profile</Link><Link className="btn btn-primary" to="/freelancer/portfolio/new">Add portfolio project</Link></span>} />
      <div className="ws-head">
        <div><h2>Portfolio projects</h2><p className="hint">2 published · 1 draft. Published projects appear in this order.</p></div>
        <button className="btn btn-line" type="button">Reorder projects</button>
      </div>
      <div className="folio">
        {FOLIO.map(([tone, title, status, text, skills, id]) => (
          <article className="panel" key={title}>
            <div className={`shot ${tone}`}><strong>{title.split(" ")[0]} {title.split(" ")[1]}</strong></div>
            <div className="review-row" style={{ borderTop: 0 }}><strong>{title}</strong><span className={status === "Published" ? "ok pill-ok" : "pill"}>{status}</span></div>
            <p>{text}</p>
            <div className="chips">{skills.map((s) => <span className="chip" key={s}>{s}</span>)}</div>
            <div className="step-nav-end"><Link className="btn btn-line" to={`/freelancer/portfolio/${id}`}>Edit</Link><Link className="btn btn-line" to={`/freelancer/portfolio/${id}`}>Preview</Link></div>
          </article>
        ))}
      </div>
      <article className="tip" style={{ marginTop: 14 }}>
        <h2>Add work samples</h2>
        <p>Create a project and upload screenshots, videos, or a PDF. Only published samples appear on your profile.</p>
        <Link className="btn btn-primary" to="/freelancer/portfolio/new">Add portfolio project</Link>
      </article>
    </FreelancerShell>
  );
}

export function AddPortfolio() {
  return (
    <FreelancerShell active="/freelancer/portfolio">
      <Head kicker="Freelancer workspace / Portfolio" title="Add Portfolio Project" lede="Show clients your role, approach, and the outcome of a real project." action={<span className="step-nav-end"><Link className="btn btn-line" to="/freelancer/portfolio/aster">Preview</Link><Link className="btn btn-primary" to="/freelancer/portfolio">Publish project</Link></span>} />
      <div className="brief-layout">
        <div className="stack">
          <form className="panel">
            <h2>Project information</h2>
            <p className="hint">A clear title and a short summary help clients scan your work.</p>
            <label className="field"><span>Project title</span><input className="control" defaultValue="Aster Studio subscription checkout" /></label>
            <label className="field"><span>Category</span><input className="control" defaultValue="Web development" /></label>
            <label className="field"><span>Project description</span><textarea className="control" defaultValue="I audited the checkout flow and designed a clearer way for customers to switch between one-time and subscription orders." /></label>
            <p className="hint">Skills used</p>
            <div className="chips"><span className="chip">Shopify</span><span className="chip">Accessibility</span><button className="chip" type="button">Add skill</button></div>
          </form>
          <article className="panel">
            <h2>Media</h2>
            <p>Upload a cover image and supporting screenshots, or add a short video.</p>
            <div className="review-row"><span className="hint">[ Drop files here ]</span><button className="btn btn-line" type="button">Choose files</button></div>
            <p className="hint">PNG, JPG, PDF or MP4 · 20 MB per file</p>
          </article>
        </div>
        <aside className="stack">
          <article className="panel">
            <h2>Publication</h2>
            <p className="pill">Draft</p>
            <p>Only published projects appear on your public profile. You can make changes after publication.</p>
            <Link className="btn btn-night" to="/freelancer/portfolio">Save draft</Link>
            <Link className="btn btn-primary" to="/freelancer/portfolio">Publish project</Link>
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
  return (
    <FreelancerShell active="/freelancer/portfolio">
      <Head kicker="Freelancer workspace / Portfolio" title="Portfolio Project Details" lede="A case study that shows the scope, Omar’s contribution, and the outcome." action={<Link className="btn btn-primary" to="/talent/omar">Preview public profile</Link>} />
      <div className="brief-layout">
        <article className="panel">
          <h2>Northline Shopify rebuild</h2>
          <p className="hint">E-commerce · Jan–Mar · Freelance full-stack developer</p>
          <div className="shot coffee"><strong>Northline Coffee</strong><p>SMALL-BATCH COFFEE</p><p>EXPLORE OUR COLLECTION</p></div>
          <h2>Project description</h2>
          <p>Northline needed a storefront that made seasonal inventory easier to browse. The theme update introduced clearer collections, reusable product templates, and a simpler mobile cart.</p>
          <h2>My contribution</h2>
          <p>I audited the theme, built Liquid sections, and tested the purchase journey across mobile and desktop. The client received a guide for updating collections without a developer.</p>
        </article>
        <aside className="stack">
          <article className="panel">
            <h2>Skills used</h2>
            <div className="chips"><span className="chip">Shopify</span><span className="chip">Liquid</span><span className="chip">JavaScript</span><span className="chip">Mobile QA</span></div>
          </article>
          <article className="panel">
            <h2>Related work</h2>
            <div className="review-row"><div><strong>Market Row theme migration</strong><p className="hint">Theme conversion and product import</p></div><Link className="btn btn-night" to="/freelancer/portfolio">Preview</Link></div>
            <div className="review-row"><div><strong>Cedar checkout concept</strong><p className="hint">Mobile cart exploration</p></div><Link className="btn btn-night" to="/freelancer/portfolio">Preview</Link></div>
          </article>
        </aside>
      </div>
    </FreelancerShell>
  );
}

export function Recommended() {
  const rows = [
    ["Shopify storefront redesign", "Web development · Cedar & Co. · $800–$1,200 · 3 weeks", "Strong match", "Matches Shopify and Liquid; timing fits your current availability.", "/projects/shopify-redesign"],
    ["Monthly sales dashboard", "Data & analytics · $450–$700 · 2 weeks", "Related skills", "Your React reporting experience may help; confirm the data integration scope.", "/projects/sales-dashboard"],
    ["Subscription store migration", "Web development · $650–$950 · 2 weeks", "Strong match", "Matches e-commerce migrations and JavaScript; no overlapping scheduled milestone.", "/projects"]
  ];
  return (
    <FreelancerShell active="/freelancer">
      <Head kicker="Freelancer workspace / Dashboard" title="Recommended Projects" lede="See why each brief fits your skills, capacity, and preferences." action={<Link className="btn btn-primary" to="/freelancer/profile">Edit discovery preferences</Link>} />
      <article className="tip">
        <p className="eyebrow">Based on your profile</p>
        <div className="chips"><span className="chip">Shopify</span><span className="chip">Liquid</span><span className="chip">Intermediate & expert</span><span className="chip">Available 20 hrs/week</span><span className="chip">Fixed price</span></div>
      </article>
      <div className="stack" style={{ marginTop: 12 }}>
        {rows.map((row) => (
          <article className="panel" key={row[0]}>
            <div className="review-row" style={{ borderTop: 0 }}>
              <div><strong>{row[0]}</strong><p className="hint">{row[1]}</p><p className="ok">{row[2]}</p><p>{row[3]}</p></div>
              <span className="step-nav-end"><Link className="btn btn-night" to={row[4]}>View brief</Link><Link className="btn btn-night" to="/freelancer/saved">Save project</Link></span>
            </div>
          </article>
        ))}
      </div>
    </FreelancerShell>
  );
}

export function SubmitProposal() {
  return (
    <FreelancerShell active="/freelancer/proposals">
      <Head kicker="Freelancer workspace / Browse projects" title="Submit Proposal" lede="Respond to the brief with a clear plan, realistic pricing, and milestone dates." action={<span className="step-nav-end"><button className="btn btn-night" type="button">Save draft</button><Link className="btn btn-primary" to="/freelancer/proposals/submitted">Review proposal</Link></span>} />
      <p className="hint">01 Write proposal · 02 Review pricing & milestones · 03 Submit</p>
      <div className="brief-layout" style={{ marginTop: 12 }}>
        <div className="stack">
          <form className="panel">
            <h2>Your proposal</h2>
            <p className="hint">Explain what you’ll do and what the client receives.</p>
            <label className="field"><span>Cover letter</span><textarea className="control" defaultValue="Hi Samira, I can refresh your Shopify storefront and simplify the mobile checkout without replacing the existing catalog." /></label>
            <label className="field"><span>Proposed approach</span><textarea className="control" defaultValue="Audit the current theme; improve collection and product layouts; test checkout and hand over a short update guide." /></label>
            <div className="pair">
              <label className="field"><span>Total proposal (USD)</span><input className="control" defaultValue="1,000" /></label>
              <label className="field"><span>Estimated delivery</span><input className="control" defaultValue="3 weeks" /></label>
            </div>
          </form>
          <article className="panel">
            <h2>Milestones</h2>
            <p className="hint">Set a delivery date and price for each outcome.</p>
            <div className="review-row"><span>Audit & structure · Jun 12</span><strong>$250</strong></div>
            <div className="review-row"><span>Theme build · Jun 22</span><strong>$500</strong></div>
            <div className="review-row"><span>QA & handoff · Jun 29</span><strong>$250</strong></div>
            <button className="btn btn-line" type="button">Add a milestone</button>
          </article>
          <article className="panel">
            <h2>Attachments</h2>
            <p>Add a case study or a plan that supports your proposal.</p>
            <div className="step-nav-end"><button className="btn btn-line" type="button">Attach file</button><Link className="btn btn-primary" to="/freelancer/proposals/submitted">Review proposal</Link></div>
          </article>
        </div>
        <aside className="stack">
          <article className="panel">
            <p className="eyebrow">Project brief</p>
            <h2>Shopify storefront redesign</h2>
            <p>Samira Saleh · Cedar & Co.</p>
            <p className="hint">Budget estimate · $800–$1,200</p>
            <p className="hint">Category · Web development</p>
            <p className="hint">Timeline · 3 weeks</p>
            <Link className="btn btn-line" to="/projects/shopify-redesign">View project details</Link>
          </article>
          <article className="panel">
            <h2>Review checklist</h2>
            <p>Check that dates, deliverables, and pricing match the brief. You’ll review your complete proposal before it is sent.</p>
            <p className="hint">Proposal total: $1,000</p>
          </article>
        </aside>
      </div>
    </FreelancerShell>
  );
}

export function ProposalSubmitted() {
  return (
    <FreelancerShell active="/freelancer/proposals">
      <Head kicker="Freelancer workspace / Proposals" title="Proposal Submitted Successfully" lede="Your proposal is available to the client and can be tracked from My Proposals." action={<Link className="btn btn-primary" to="/freelancer/proposals/shopify/edit">View my proposal</Link>} />
      <div className="brief-layout">
        <article className="panel">
          <p className="pill">Submitted</p>
          <h2>Shopify storefront redesign</h2>
          <p>Sent to Samira Saleh at Cedar & Co.</p>
          <div className="mile"><strong>$1,000 fixed</strong><p className="hint">3 weeks · Jun 8–29 · 3 milestones</p></div>
          <p>You can change your proposal until the client accepts it. If the client asks a question, reply from Messages.</p>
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

const PROPOSAL_ROWS = [
  ["Mobile cart improvements · Wilt & Pine", "Shortlisted", "$650", "2 weeks", "Jun 10"],
  ["Regional inventory dashboard · Fieldnote", "Viewed", "$900", "4 weeks", "Jun 9"],
  ["Subscription checkout improvements · Aster Studio", "Submitted", "$680", "2 weeks", "Jun 8"],
  ["Shopify storefront redesign · Cedar & Co.", "Accepted", "$1,000", "3 weeks", "Jun 7"],
  ["Local product catalog · Fern Goods", "Declined", "$475", "2 weeks", "Jun 4"],
  ["Storefront accessibility audit · Morel Studio", "Declined", "$350", "1 week", "May 30"]
];

export function MyProposals() {
  const [filter, setFilter] = useState("All");
  const filters = [["All", "All (6)"], ["Submitted", "Submitted (1)"], ["Viewed", "Viewed (1)"], ["Shortlisted", "Shortlisted (1)"], ["Accepted", "Accepted (1)"], ["Declined", "Declined (2)"]];
  return (
    <FreelancerShell>
      <Head kicker="Freelancer workspace" title="My Proposals" lede="Follow every proposal from first submission through the client’s decision." action={<Link className="btn btn-primary" to="/freelancer/recommended">Browse projects</Link>} />
      <div className="filter-pills amber">
        {filters.map(([key, label]) => <button key={key} type="button" className={filter === key ? "on" : ""} onClick={() => setFilter(key)}>{label}</button>)}
      </div>
      <div className="pair">
        <label className="field"><span>Search</span><input className="control" placeholder="Search by project or client" /></label>
        <label className="field"><span>Sort</span><select className="control" defaultValue="Recently updated"><option>Recently updated</option><option>Amount</option><option>Status</option></select></label>
      </div>
      <article className="panel">
        <h2>Proposal history</h2>
        <p className="hint">Each row shows the most recent client activity.</p>
        <div className="table-card">
          <div className="table-head prop-row"><span>Project / client</span><span>Status</span><span>Your proposal</span><span>Delivery estimate</span><span>Last update</span><span>Action</span></div>
          {PROPOSAL_ROWS.filter((row) => filter === "All" || row[1] === filter).map((row) => (
            <div className="table-row prop-row" key={row[0]}>
              <strong>{row[0]}</strong><span>{row[1]}</span><span>{row[2]}</span><span>{row[3]}</span><span>{row[4]}</span>
              <Link className="btn btn-line" to="/freelancer/proposals/shopify/edit">View</Link>
            </div>
          ))}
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
  return (
    <FreelancerShell active="/freelancer/proposals">
      <Head kicker="Freelancer workspace / Proposals" title="Edit Proposal" lede="Updates are visible to the client until the proposal is accepted." action={<Link className="btn btn-primary" to="/freelancer/proposals">Save changes</Link>} />
      <div className="brief-layout">
        <form className="panel">
          <h2>Shopify storefront redesign</h2>
          <label className="field"><span>Cover letter</span><textarea className="control" defaultValue="Hi Samira, I can refresh the storefront and simplify checkout without changing your inventory." /></label>
          <label className="field"><span>Proposed solution</span><textarea className="control" defaultValue="Audit collection pages, update the theme, and test the mobile checkout." /></label>
          <div className="pair">
            <label className="field"><span>Fixed bid</span><input className="control" defaultValue="$1,000" /></label>
            <label className="field"><span>Delivery estimate</span><input className="control" defaultValue="3 weeks" /></label>
          </div>
          <div className="review-row"><div><strong>Shopify approach.pdf</strong><p className="hint">1 attachment</p></div><button className="btn btn-night" type="button">Remove</button></div>
          <button className="btn btn-night" type="button">Add attachment</button>
        </form>
        <article className="panel">
          <h2>Review changes</h2>
          <p>The price and three milestones remain the same. Samira will see the latest proposal and receive an update.</p>
          <Link className="btn btn-primary" to="/freelancer/proposals">Confirm update</Link>
          <Link className="btn btn-night" to="/freelancer/proposals">Discard changes</Link>
        </article>
      </div>
    </FreelancerShell>
  );
}

const SAVED = [
  ["Data & analytics", "Monthly sales dashboard", "Open", "Combine sales exports into a dashboard the team can update each month.", "$450–$700", "Apply by Jun 18", true],
  ["Writing & translation", "Arabic onboarding copy", "Open", "Adapt a mobile app’s onboarding and help text for Arabic-speaking users.", "$250–$400", "Apply by Jun 21", true],
  ["Web development", "Local product catalog", "Closed", "Build a lightweight catalog for a regional ceramics retailer.", "$350–$500", "Closed Jun 06", false]
];

export function SavedProjects() {
  const [filter, setFilter] = useState("All");
  return (
    <FreelancerShell>
      <Head kicker="Freelancer workspace" title="Saved Projects" lede="Keep track of projects you want to revisit or apply to later." action={<Link className="btn btn-primary" to="/projects">Browse projects</Link>} />
      <div className="pair">
        <label className="field"><span>Search</span><input className="control" placeholder="Search saved projects" /></label>
        <label className="field"><span>Sort</span><select className="control" defaultValue="Deadline soonest"><option>Deadline soonest</option><option>Budget</option></select></label>
      </div>
      <div className="filter-pills amber">
        {[["All", "All saved (3)"], ["Open", "Open (2)"], ["Closed", "Closed (1)"]].map(([key, label]) => <button key={key} type="button" className={filter === key ? "on" : ""} onClick={() => setFilter(key)}>{label}</button>)}
      </div>
      <div className="folio">
        {SAVED.filter((row) => filter === "All" || row[2] === filter).map((row) => (
          <article className="panel" key={row[1]}>
            <div className="review-row" style={{ borderTop: 0 }}><span className="hint">{row[0]}</span><span className="pill">{row[2]}</span></div>
            <h2>{row[1]}</h2>
            <p>{row[3]}</p>
            <div className="review-row"><span>Budget estimate</span><strong>{row[4]}</strong></div>
            <div className="review-row"><span>Deadline</span><span>{row[5]}</span></div>
            <div className="step-nav-end">
              {row[6] ? <Link className="btn btn-primary" to="/freelancer/proposals/new">Apply</Link> : <Link className="btn btn-line" to="/projects">View brief</Link>}
              <button className="btn btn-line" type="button">Remove</button>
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
  const rows = [
    ["Shopify storefront redesign", "Samira Saleh · Cedar & Co. · $800–$1,200 · 3 weeks", "We’re updating our Shopify collections and mobile checkout. Your Northline work looks relevant."],
    ["Subscription store migration", "Hannah Reed · Market Row · $650–$950 · 2 weeks", "Can you help us migrate the theme and carry over active subscriptions?"]
  ];
  return (
    <FreelancerShell active="/freelancer/proposals">
      <Head kicker="Freelancer workspace / Proposals" title="Project Invitations" lede="Review invitations before deciding whether to submit a proposal." />
      <div className="filter-pills"><button className="on" type="button">New 2</button><button type="button">Responded</button><button type="button">Declined</button></div>
      <div className="stack">
        {rows.map((row) => (
          <article className="panel" key={row[0]}>
            <div className="review-row" style={{ borderTop: 0 }}><div><strong>{row[0]}</strong><p className="hint">{row[1]}</p></div><Link className="btn btn-night" to="/projects/shopify-redesign">View brief</Link></div>
            <p>“{row[2]}”</p>
            <div className="step-nav-end"><Link className="btn btn-primary" to="/freelancer/proposals/new">Accept & draft proposal</Link><button className="btn btn-night" type="button">Decline invitation</button></div>
          </article>
        ))}
      </div>
    </FreelancerShell>
  );
}

export function FreelancerContracts() {
  const [filter, setFilter] = useState("Active");
  const others = [
    ["Shop maintenance · Northline Coffee", "Pending", "$320", "Invitation · Jun 10", "Review invitation"],
    ["Inventory dashboard · Fieldnote", "Completed", "$720", "Accepted · May 29", "View details"],
    ["Catalog cleanup · Morel Studio", "Cancelled", "$180", "Closed · May 3", "View details"]
  ];
  return (
    <FreelancerShell>
      <Head kicker="Freelancer workspace" title="My Contracts" lede="Monitor active work, review pending invitations, and revisit finished contracts." />
      <div className="filter-pills amber">
        {[["Active", "Active (1)"], ["Pending", "Pending (1)"], ["Completed", "Completed (1)"], ["Cancelled", "Cancelled (1)"]].map(([key, label]) => <button key={key} type="button" className={filter === key ? "on" : ""} onClick={() => setFilter(key)}>{label}</button>)}
      </div>
      <div className="pair">
        <label className="field"><span>Search</span><input className="control" placeholder="Search by contract title or client" /></label>
        <label className="field"><span>Sort</span><select className="control" defaultValue="Next deadline"><option>Next deadline</option><option>Amount</option></select></label>
      </div>
      {(filter === "Active") && (
        <article className="panel">
          <div className="review-row" style={{ borderTop: 0 }}><h2>Shopify storefront redesign</h2><span className="pill">In progress</span></div>
          <p className="hint">Cedar & Co. · Samira Saleh</p>
          <div className="bill">
            <div><p className="hint">Contract amount</p><strong>$1,000 fixed</strong></div>
            <div><p className="hint">Milestones approved</p><strong>1 of 3</strong></div>
          </div>
          <p className="hint">Next deadline · Jun 22 · Theme build</p>
          <hr className="rule" />
          <div className="step-nav-end"><Link className="btn btn-primary" to="/work/shopify-redesign">Open workspace</Link><Link className="btn btn-line" to="/work/shopify-redesign">Message client</Link><Link className="btn btn-line" to="/work/shopify-redesign/contract">View contract</Link></div>
        </article>
      )}
      <article className="panel" style={{ marginTop: 12 }}>
        <h2>Other contracts</h2>
        <p className="hint">Recent activity across your pending and past contracts.</p>
        {others.filter((row) => filter === "Active" || row[1] === filter).map((row) => (
          <div className="review-row" key={row[0]}>
            <div><strong>{row[0]}</strong><p className="hint">{row[1]} · {row[2]} · {row[3]}</p></div>
            <Link className="btn btn-line" to="/freelancer/invitations">{row[4]}</Link>
          </div>
        ))}
      </article>
    </FreelancerShell>
  );
}

const TX = [
  ["Shopify storefront redesign · Audit & structure", "Jun 12", "Released", "+$250"],
  ["Inventory dashboard · Final handoff", "May 29", "Released", "+$720"],
  ["Transfer to bank", "May 20", "Completed", "−$500"],
  ["Shopify storefront redesign · Theme build", "Jun 22", "Pending", "+$500"],
  ["Shopify storefront redesign · QA & handoff", "Jun 29", "Pending", "+$250"]
];

export function Earnings() {
  return (
    <FreelancerShell>
      <Head kicker="Freelancer workspace" title="Freelancer Earnings" lede="Review released payments, track pending amounts, and withdraw available funds." action={<span className="step-nav-end"><button className="btn btn-line" type="button">Download statement</button><Link className="btn btn-primary" to="/freelancer/withdraw">Withdraw funds</Link></span>} />
      <section className="stat-row cols-3">
        <article className="stat"><p>Total earnings</p><strong>$2,460</strong><span>All released payments to date</span></article>
        <article className="stat"><p>Available balance</p><strong>$860</strong><span>Ready to withdraw</span></article>
        <article className="stat"><p>Pending balance</p><strong>$750</strong><span>Awaiting milestone approval</span></article>
      </section>
      <div className="brief-layout" style={{ marginTop: 14 }}>
        <article className="panel">
          <h2>Transaction history</h2>
          <p className="hint">Currency: USD</p>
          <div className="pair">
            <input className="control" placeholder="Search descriptions" />
            <select className="control" defaultValue="All activity"><option>All activity</option><option>Released</option><option>Pending</option></select>
          </div>
          {TX.map((row) => (
            <div className="review-row" key={row[0]}><div><strong>{row[0]}</strong><p className="hint">{row[1]} · {row[2]}</p></div><strong>{row[3]}</strong></div>
          ))}
          <button className="btn btn-line" type="button">Download statement</button>
        </article>
        <aside className="stack">
          <article className="panel">
            <h2>Withdraw funds</h2>
            <p className="hint">Payout method</p>
            <p>Bank account •••• 1842</p>
            <label className="field"><span>Amount (USD)</span><input className="control" defaultValue="$500.00" /></label>
            <p className="hint">Available to withdraw: $860.00</p>
            <Link className="btn btn-primary" to="/freelancer/withdraw">Review withdrawal</Link>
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
  return (
    <FreelancerShell active="/freelancer/earnings">
      <Head kicker="Freelancer workspace / Earnings" title="Withdraw Funds" lede="Choose how much to withdraw and confirm the destination." />
      <div className="brief-layout">
        <form className="panel">
          <h2>Available balance · $850.00</h2>
          <label className="field"><span>Withdrawal amount (USD)</span><input className="control" defaultValue="$250.00" /></label>
          <label className="field"><span>Withdrawal method</span>
            <select className="control" defaultValue="Bank transfer · ending 1082"><option>Bank transfer · ending 1082</option></select>
          </label>
          <p className="hint">Pending milestone payments are not available to withdraw.</p>
        </form>
        <article className="panel">
          <h2>Review withdrawal</h2>
          <p className="hint">Amount</p><strong>$250.00</strong>
          <p className="hint">Estimated fee</p><strong>$0.00</strong>
          <div className="mile"><strong>You’ll receive</strong><p>$250.00 · Estimated 2–3 business days</p></div>
          <Link className="btn btn-primary" to="/freelancer/earnings">Confirm withdrawal</Link>
          <Link className="btn btn-night" to="/freelancer/earnings">Back to earnings</Link>
        </article>
      </div>
    </FreelancerShell>
  );
}

export function Performance() {
  const bars = [["Submitted", 16, "100%"], ["Viewed", 11, "68%"], ["Shortlisted", 7, "44%"], ["Accepted", 4, "25%"]];
  return (
    <FreelancerShell active="/freelancer">
      <Head kicker="Freelancer workspace / Dashboard" title="Freelancer Performance" lede="Understand how clients discover, review, and hire you." />
      <div className="filter-pills"><button className="on" type="button">Last 90 days</button><button type="button">Last 30 days</button><button type="button">Year to date</button></div>
      <section className="stat-row">
        <article className="stat"><p>Profile views</p><strong>384</strong><span>+18% over prior period</span></article>
        <article className="stat"><p>Completed projects</p><strong>4</strong><span>All closed with feedback</span></article>
        <article className="stat"><p>Client satisfaction</p><strong>4.9 / 5</strong><span>34 lifetime reviews</span></article>
        <article className="stat"><p>Earnings</p><strong>$2,450</strong><span>Released payments only</span></article>
      </section>
      <div className="brief-layout" style={{ marginTop: 14 }}>
        <article className="panel">
          <h2>Proposal funnel</h2>
          {bars.map(([label, n, width], i) => (
            <div className="funnel" key={label}>
              <span>{label}</span>
              <b style={{ width }} className={i === 3 ? "amber" : ""} />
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
