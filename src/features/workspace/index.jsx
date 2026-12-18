import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Logo } from "../../shared/ui";

const BASE = "/work/shopify-redesign";

const NAV = [
  [`${BASE}`, "Overview", "overview"],
  [`${BASE}/milestones`, "Milestones", "milestones"],
  [`${BASE}/messages`, "Messages", "messages"],
  ["/notifications", "Notifications", "notifications"],
  [`${BASE}/files`, "Shared files", "files"],
  [`${BASE}/delivery`, "Delivery", "delivery"],
  [`${BASE}/reviews`, "Reviews & feedback", "reviews"],
  ["/resolution", "Resolution center", "resolution"]
];

function Ico({ name }) {
  const paths = {
    overview: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
    milestones: "M5 4v16M5 6h10l-2 3 2 3H5",
    messages: "M4 6h16v10H8l-4 3z",
    notifications: "M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6M10 19a2 2 0 0 0 4 0",
    files: "M4 6h6l2 2h8v10H4z",
    delivery: "M4 12l16-7-7 16-2-7z",
    reviews: "M12 4l2.2 4.6L19 9.2l-3.5 3.4.8 4.9L12 15.2 7.7 17.5l.8-4.9L5 9.2l4.8-.6z",
    resolution: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M12 8v5M12 16h.01",
    settings: "M4 8h16M4 16h16M8 8v.01M16 16v.01",
    back: "M15 6l-6 6 6 6",
    person: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M5 20c1.5-3 4-4.5 7-4.5s5.5 1.5 7 4.5"
  };
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

export function ProjectShell({ children, active, role = "client" }) {
  const person = role === "freelancer" ? "Omar Nasser" : "Samira Saleh";
  const back = role === "freelancer" ? ["/freelancer", "Freelancer workspace"] : ["/client", "Client workspace"];
  return (
    <div className="ws">
      <header className="ws-bar">
        <div className="ws-brand">
          <Logo />
          <span className="crumb">Project workspace <i>›</i> Cedar & Co.</span>
        </div>
        <div className="ws-tools">
          <Link to={`${BASE}/messages`}><Ico name="messages" /> Messages</Link>
          <Link to="/notifications"><Ico name="notifications" /> Notifications</Link>
          <span className="who"><i className="who-icon"><Ico name="person" /></i> {person}</span>
        </div>
      </header>
      <aside className="ws-side">
        <p className="eyebrow">Project workspace</p>
        <p className="proj-name">Shopify storefront redesign</p>
        <nav>
          {NAV.map(([to, label, key]) => (
            <NavLink key={to} to={to} end={to === BASE} className={key === active ? "active" : ""}>
              <Ico name={key} /> {label} {key === active ? <b className="nav-dot" /> : null}
            </NavLink>
          ))}
        </nav>
        <Link className="back-link" to={back[0]}><Ico name="back" /> {back[1]}</Link>
        <NavLink to="/settings" className="settings-link"><Ico name="settings" /> Settings</NavLink>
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

export function ProjectWorkspace() {
  return (
    <ProjectShell active="overview">
      <Head kicker="Project workspace / Overview" title="Shopify storefront redesign" lede="Cedar & Co. with Omar Nasser · In progress · Jun 8–29" action={<Link className="btn btn-night" to={`${BASE}/messages`}>Message Omar</Link>} />
      <article className="attn">
        <div className="attn-row">
          <div>
            <p>Next checkpoint · Milestone 2 of 3</p>
            <h2>Theme build</h2>
            <p>Due Jun 22 · $500 funded · Omar is preparing the staging theme.</p>
          </div>
          <Link className="btn btn-primary" to={`${BASE}/milestones/theme`}>Open milestone</Link>
        </div>
        <div className="fund-bar"><i /><i /><i /></div>
        <div className="fund-legend"><span><b className="ok" />01 Approved</span><span><b className="amber" />02 In progress</span><span><b />03 Upcoming</span></div>
      </article>
      <div className="brief-layout" style={{ marginTop: 14 }}>
        <div className="stack">
          <article className="panel">
            <h2>Project timeline</h2>
            <div className="mile"><strong>01 Audit & structure</strong><p className="hint">Jun 12 · $250 · Approved — Store audit, content map, and collection structure.</p></div>
            <div className="mile spread"><div><strong>02 Theme build</strong><p className="hint">Jun 22 · $500 · In progress — Updated Shopify product and collection templates.</p></div><Link to={`${BASE}/milestones/theme`}>Open</Link></div>
            <div className="mile"><strong>03 QA & handoff</strong><p className="hint">Jun 29 · $250 · Upcoming — Mobile checkout QA, issue fixes, and a handoff guide.</p></div>
          </article>
          <article className="panel">
            <h2>Recent activity</h2>
            <div className="mile spread"><div><strong>Jun 14 · Omar added a preview</strong><p className="hint">Collection templates v2 shared in project files.</p></div><Link to={`${BASE}/files`}>View files</Link></div>
            <div className="mile spread"><div><strong>Jun 12 · Samira approved the audit</strong><p className="hint">The $250 milestone payment was released.</p></div><Link to={`${BASE}/milestones/audit`}>View milestone</Link></div>
          </article>
        </div>
        <div className="brief-side">
          <article className="panel">
            <h2>Participants</h2>
            <div className="mile"><strong>Samira Saleh</strong><p className="hint">Client · Cedar & Co.</p></div>
            <div className="mile"><strong>Omar Nasser</strong><p className="hint">Freelancer · Full-stack developer</p></div>
          </article>
          <article className="panel">
            <h2>Shared files</h2>
            <div className="mile spread"><div><strong>Collection templates v2</strong><p className="hint">Theme files · Updated Jun 14</p></div><Link to={`${BASE}/files`}>Open</Link></div>
            <div className="mile spread"><div><strong>Store audit notes</strong><p className="hint">Planning · Updated Jun 12</p></div><Link to={`${BASE}/files`}>Open</Link></div>
          </article>
        </div>
      </div>
    </ProjectShell>
  );
}

export function ProjectTimeline() {
  return (
    <ProjectShell active="overview">
      <Head kicker="Project workspace / Overview" title="Project Timeline" lede="Shopify storefront redesign · Jun 8–29 · One of three milestones approved." action={<Link className="btn btn-primary" to={`${BASE}/milestones/theme`}>Open current milestone</Link>} />
      <article className="panel">
        <h2>June delivery plan</h2>
        <div className="phase-bar"><i className="ok" /><i className="amber" /><i /></div>
        <div className="fund-legend">
          <span><strong>Audit & structure</strong><br />Jun 8–12 · Approved</span>
          <span><strong>Theme build</strong><br />Jun 13–22 · In progress</span>
          <span><strong>QA & handoff</strong><br />Jun 23–29 · Upcoming</span>
        </div>
      </article>
      <div className="brief-layout" style={{ marginTop: 14 }}>
        <article className="panel">
          <h2>Phases and dependencies</h2>
          <div className="mile"><strong>01 Audit & structure</strong><p className="hint">Jun 8–12 · Approved · $250</p><p>Review storefront and map collection structure. No dependency.</p></div>
          <div className="mile"><strong>02 Theme build</strong><p className="hint">Jun 13–22 · In progress · $500</p><p>Build updated product and collection templates. Starts after Audit & structure approval.</p></div>
          <div className="mile"><strong>03 QA & handoff</strong><p className="hint">Jun 23–29 · Upcoming · $250</p><p>Test mobile checkout and hand off the update guide. Starts after Theme build approval.</p></div>
        </article>
        <article className="panel">
          <h2>Next checkpoint · Jun 22</h2>
          <p>Omar submits the staging theme. After Samira approves it, QA & handoff can start.</p>
          <Link className="btn btn-primary" to={`${BASE}/messages`}>Message Omar</Link>
        </article>
      </div>
    </ProjectShell>
  );
}

const MILESTONES = [
  ["audit", "01 Audit & structure", "Approved", "Store audit, content map, and collection structure.", "Jun 12 · $250", "View submitted work"],
  ["theme", "02 Theme build", "In progress", "Updated Shopify product and collection templates.", "Jun 22 · $500", "Review checklist"],
  ["qa", "03 QA & handoff", "Upcoming", "Mobile checkout QA, issue fixes, and a handoff guide.", "Jun 29 · $250", "View details"]
];

export function MilestoneManagement() {
  const [filter, setFilter] = useState("All 3");
  const rows = MILESTONES.filter((row) => filter.startsWith("All") || row[2] === filter.replace(/ \d$/, ""));
  return (
    <ProjectShell active="milestones">
      <Head kicker="Project workspace / Milestones" title="Milestone Management" lede="Review deliverables and release payments only after approval." action={<button className="btn btn-primary" type="button">Add milestone</button>} />
      <div className="filter-pills">
        {["All 3", "In progress 1", "Approved 1", "Upcoming 1"].map((label) => (
          <button key={label} type="button" className={filter === label ? "on" : ""} onClick={() => setFilter(label)}>{label}</button>
        ))}
      </div>
      <div className="brief-layout">
        <div className="stack">
          {rows.map((row) => (
            <article className="panel" key={row[0]}>
              <div className="spread"><h2>{row[1]}</h2><span className={`tag ${row[2] === "Approved" ? "ok" : row[2] === "In progress" ? "amber" : ""}`}>{row[2]}</span></div>
              <p>{row[3]}</p>
              <div className="spread"><span className="hint">{row[4]}</span><Link to={`${BASE}/milestones/${row[0]}`}>{row[5]}</Link></div>
            </article>
          ))}
        </div>
        <article className="panel">
          <span className="tag amber">Funded · $500</span>
          <h2>Theme build</h2>
          <p>Omar submits staging links and a template checklist. Samira reviews the files before funds are released.</p>
          <p className="hint">Freelancer step</p>
          <Link className="btn btn-night" to={`${BASE}/milestones/theme/submit`}>Submit work</Link>
          <p className="hint">Client actions after submission</p>
          <Link className="btn btn-primary" to={`${BASE}/milestones/theme/review`}>Approve & release $500</Link>
          <Link className="btn btn-night" to={`${BASE}/revisions`}>Request changes</Link>
        </article>
      </div>
    </ProjectShell>
  );
}

export function MilestoneDetail() {
  return (
    <ProjectShell active="milestones">
      <Head kicker="Project workspace / Milestones" title="Milestone Details" lede="02 · Theme build · Shopify storefront redesign · $500 funded" action={<Link className="btn btn-primary" to={`${BASE}/milestones/theme/review`}>Open review</Link>} />
      <div className="brief-layout">
        <div className="stack">
          <article className="panel">
            <span className="tag amber">In progress</span>
            <h2>Theme build</h2>
            <p>Omar is updating Shopify product and collection templates. Staging previews should include the agreed filter labels and mobile product pages.</p>
            <div className="mile"><strong>Due date</strong><p className="hint">Jun 22 · Starts after Audit & structure approval</p></div>
            <div className="mile"><strong>Deliverables</strong><p className="hint">Updated product template, collection template, and staging preview</p></div>
            <div className="mile"><strong>Payment</strong><p className="hint">$500 held until client approval</p></div>
          </article>
          <article className="panel">
            <h2>Files and activity</h2>
            <div className="mile"><strong>Collection templates v2.pdf</strong><p className="hint">Jun 14 · Omar Nasser · 1.8 MB</p></div>
            <div className="mile"><strong>Jun 12 · Audit approved</strong><p className="hint">Dependency cleared, theme build can start.</p></div>
          </article>
        </div>
        <article className="panel">
          <h2>Approval checklist</h2>
          <label className="check"><input type="checkbox" /> Staging link is accessible</label>
          <label className="check"><input type="checkbox" /> Both templates match the brief</label>
          <label className="check"><input type="checkbox" /> Mobile layouts pass review</label>
          <Link className="btn btn-primary" to={`${BASE}/milestones/theme/review`}>Open approval workflow</Link>
          <Link className="btn btn-night" to={`${BASE}/messages`}>Message Omar</Link>
        </article>
      </div>
    </ProjectShell>
  );
}

export function SubmitMilestone() {
  return (
    <ProjectShell active="milestones" role="freelancer">
      <Head kicker="Project workspace / Milestones" title="Submit Milestone" lede="Submit your staging theme for client review." action={<button className="btn btn-night" type="button">Save draft</button>} />
      <div className="brief-layout">
        <article className="panel">
          <h2>Theme build</h2>
          <span className="tag amber">Due Jun 22 · $500 funded</span>
          <label className="field"><span>Completion notes</span><textarea className="control" defaultValue="The updated collection and product pages are in staging. I added the requested Materials and Care filters and verified the mobile layout." /></label>
          <label className="field"><span>Staging preview</span><input className="control" defaultValue="https://cedar.example/theme-preview" /></label>
          <div className="mile"><strong>Collection templates v2.pdf</strong><p className="hint">Attached · 1.8 MB</p></div>
          <button className="btn btn-night" type="button">Add attachment</button>
        </article>
        <article className="panel">
          <h2>Ready for review</h2>
          <p>Submitting sends Samira the preview, attached files, and your notes. Payment stays held until she approves.</p>
          <Link className="btn btn-primary" to={`${BASE}/milestones/theme/review`}>Submit for review</Link>
          <p className="eyebrow">After submission</p>
          <p className="hint">Awaiting Samira’s review · View status in Milestones.</p>
        </article>
      </div>
    </ProjectShell>
  );
}

export function ReviewMilestone() {
  return (
    <ProjectShell active="milestones">
      <Head kicker="Project workspace / Milestones" title="Review Milestone" lede="Review Omar’s deliverables and decide whether to approve or request revisions." />
      <div className="brief-layout">
        <div className="stack">
          <article className="panel">
            <span className="tag amber">Review requested</span>
            <h2>Theme build · Round 1</h2>
            <p>Submitted Jun 21 by Omar Nasser. The product and collection templates are ready in staging.</p>
            <div className="mile"><strong>Staging preview</strong><p className="hint">cedar.example/theme-preview</p></div>
            <div className="mile"><strong>Collection templates v2.pdf</strong><p className="hint">PDF · 1.3 MB</p></div>
          </article>
          <article className="panel">
            <h2>Check against the brief</h2>
            <label className="check"><input type="checkbox" /> Product template updated</label>
            <label className="check"><input type="checkbox" /> Collection filters present</label>
            <label className="check"><input type="checkbox" /> Mobile layout matches the brief</label>
            <label className="field"><span>Feedback to freelancer</span><textarea className="control" placeholder="Add review notes that relate to the agreed deliverables." /></label>
          </article>
        </div>
        <article className="panel">
          <h2>$500 milestone payment</h2>
          <p>Approval releases the funded payment to Omar. A revision request keeps the payment on hold.</p>
          <Link className="btn btn-primary" to={`${BASE}/complete`}>Approve & release $500</Link>
          <Link className="btn btn-night" to={`${BASE}/revisions`}>Request revisions</Link>
        </article>
      </div>
    </ProjectShell>
  );
}

const THREADS = [
  ["Omar Nasser", "Shopify storefront redesign", "Can you review the preview?"],
  ["Lina Mansour", "Arabic onboarding copy", "I can share a sample tomorrow."],
  ["JOBEX Support", "Project funding", "Your receipt is ready."]
];

export function Messages() {
  const [who, setWho] = useState(0);
  return (
    <ProjectShell active="messages">
      <Head kicker="Project workspace / Communication" title="Messages" lede="Keep project decisions and attachments together." />
      <div className="msg-layout">
        <article className="panel">
          <h2>Conversations</h2>
          <label className="field"><span>Find conversation</span><input className="control" placeholder="Search messages" /></label>
          {THREADS.map((row, i) => (
            <button key={row[0]} type="button" className={`thread ${i === who ? "on" : ""}`} onClick={() => setWho(i)}>
              <strong>{row[0]}</strong>
              <span>{row[1]}</span>
              <span>{row[2]}</span>
            </button>
          ))}
        </article>
        <article className="panel">
          <div className="spread">
            <div><strong>{THREADS[who][0]}</strong><p className="hint">{THREADS[who][1]}{who === 0 ? " · Full-stack developer" : ""}</p></div>
            <Link to={who === 0 ? BASE : "/projects"}>View project</Link>
          </div>
          {who === 0 ? (
            <>
              <p className="hint">Jun 14</p>
              <div className="bubble"><strong>Omar Nasser · 10:24 AM</strong><p>The revised collection template is ready in staging. Could you confirm the filter labels before I update the product pages?</p></div>
              <div className="spread"><strong>Collection templates v2.pdf · 1.8 MB</strong><span>Download</span></div>
              <div className="bubble mine"><strong>Samira Saleh · 11:02 AM</strong><p>Thanks, Omar. Let’s use “Materials” and “Care” as the filter labels. The mobile preview looks good.</p></div>
            </>
          ) : (
            <div className="bubble"><strong>{THREADS[who][0]}</strong><p>{THREADS[who][2]}</p></div>
          )}
          <label className="field"><span>Reply</span><input className="control" placeholder="Write a message..." /></label>
          <div className="step-nav-end"><button className="btn btn-night" type="button">Attach file</button><button className="btn btn-primary" type="button">Send message</button></div>
        </article>
      </div>
    </ProjectShell>
  );
}

const NOTES = [
  ["new", "Unread", "Omar shared a theme preview", "Shopify storefront redesign · 10:24 AM", "Open files", "messages"],
  ["new", "Unread", "Theme build funding confirmed", "$500 held until milestone approval · 9:10 AM", "View transaction", "payments"],
  ["earlier", "read", "Audit & structure approved", "$250 released to Omar Nasser · Jun 12", "View milestone", "payments"],
  ["earlier", "read", "Lina Mansour sent a proposal", "Arabic onboarding copy · Jun 11", "View proposal", "projects"],
  ["earlier", "read", "Account email verified", "samira@cedar.example · Jun 8", "View settings", "account"]
];

export function Notifications() {
  const [filter, setFilter] = useState("All activity");
  const rows = NOTES.filter((row) => {
    if (filter.startsWith("All")) return true;
    if (filter.startsWith("Unread")) return row[1] === "Unread";
    if (filter === "Projects") return row[5] === "projects" || row[2].includes("preview") || row[2].includes("proposal") || row[2].includes("approved");
    if (filter === "Messages") return row[5] === "messages";
    if (filter === "Payments") return row[5] === "payments";
    return row[5] === "account";
  });
  const linkFor = (label) => {
    if (label === "Open files") return `${BASE}/files`;
    if (label === "View transaction") return "/client/payments";
    if (label === "View milestone") return `${BASE}/milestones/audit`;
    if (label === "View proposal") return "/client/proposals";
    return "/settings";
  };
  return (
    <ProjectShell active="notifications">
      <Head kicker="Project workspace / Activity" title="Notifications" lede="Catch up on project, payment, and account updates." action={<button className="btn btn-primary" type="button">Mark all as read</button>} />
      <div className="filter-pills">
        {["All activity", "Unread 2", "Projects", "Messages", "Payments", "Account"].map((label) => (
          <button key={label} type="button" className={filter === label ? "on" : ""} onClick={() => setFilter(label)}>{label}</button>
        ))}
      </div>
      {["new", "earlier"].map((group) => {
        const items = rows.filter((row) => row[0] === group);
        if (!items.length) return null;
        return (
          <article className="panel" key={group} style={{ marginBottom: 14 }}>
            <h2>{group === "new" ? "New" : "Earlier"}</h2>
            {items.map((row) => (
              <div className="mile spread" key={row[2]}>
                <div><strong>{row[1] === "Unread" ? "Unread · " : ""}{row[2]}</strong><p className="hint">{row[3]}</p></div>
                <Link to={linkFor(row[4])}>{row[4]}</Link>
              </div>
            ))}
          </article>
        );
      })}
    </ProjectShell>
  );
}

const FILES = [
  ["Collection templates.pdf", "Theme files", "Jun 14 · Omar", "v2"],
  ["Collection templates.pdf", "Theme files", "Jun 13 · Omar", "v1"],
  ["Store audit notes.pdf", "Planning", "Jun 12 · Omar", "v1"],
  ["Cedar product catalog.csv", "Planning", "Jun 8 · Samira", "v1"]
];

export function SharedFiles() {
  const [filter, setFilter] = useState("All files 4");
  const [query, setQuery] = useState("");
  const rows = FILES.filter((row) => {
    const pill = filter.startsWith("All") || row[1] === filter;
    return pill && row[0].toLowerCase().includes(query.toLowerCase());
  });
  return (
    <ProjectShell active="files">
      <Head kicker="Project workspace / Documents" title="Shared Files" lede="Browse current versions and keep earlier files available for reference." action={<button className="btn btn-primary" type="button">Upload files</button>} />
      <div className="file-find">
        <label className="field"><span>Find file</span><input className="control" placeholder="Search by file name" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
        <label className="field"><span>Sort by</span><select className="control" defaultValue="Recently updated"><option>Recently updated</option><option>Name</option></select></label>
      </div>
      <div className="filter-pills">
        {["All files 4", "Planning", "Theme files", "Delivery"].map((label) => (
          <button key={label} type="button" className={filter === label ? "on" : ""} onClick={() => setFilter(label)}>{label}</button>
        ))}
      </div>
      <div className="table-card">
        <div className="table-head file-row"><span>File</span><span>Category</span><span>Updated</span><span>Version</span><span>Action</span></div>
        {rows.map((row) => (
          <div className="table-row file-row" key={`${row[0]}-${row[2]}`}>
            <strong>{row[0]}</strong>
            <span>{row[1]}</span>
            <span>{row[2]}</span>
            <span className={`tag ${row[3] === "v2" ? "amber" : ""}`}>{row[3]}</span>
            <button type="button">Download</button>
          </div>
        ))}
      </div>
    </ProjectShell>
  );
}

export function ProjectDelivery() {
  return (
    <ProjectShell active="delivery">
      <Head kicker="Project workspace / QA & handoff" title="Project Delivery" lede="Submit final deliverables against the agreed milestone scope." />
      <div className="brief-layout">
        <article className="panel">
          <h2>Final deliverables</h2>
          <span className="tag amber">Milestone 03 · QA & handoff · Due Jun 29 · $250</span>
          <div className="mile spread"><div><strong>Mobile checkout test report.pdf</strong><p className="hint">PDF · 920 KB · Ready to submit</p></div><button type="button">Remove</button></div>
          <div className="mile spread"><div><strong>Cedar & Co. handoff guide.pdf</strong><p className="hint">PDF · 1.4 MB · Ready to submit</p></div><button type="button">Remove</button></div>
          <button className="btn btn-night" type="button">Add attachment</button>
          <label className="field"><span>Delivery notes</span><textarea className="control" defaultValue="Mobile checkout was tested on iOS and Android. The guide includes the template settings, update steps, and known limitations." /></label>
          <label className="field"><span>Handoff link</span><input className="control" defaultValue="https://cedar.example/theme-preview" /></label>
        </article>
        <div className="brief-side">
          <article className="panel">
            <h2>Review before submitting</h2>
            <p className="ok-line">Checkout tested</p>
            <p className="ok-line">Critical issues resolved</p>
            <p className="ok-line">Handoff documentation attached</p>
            <p>Once submitted, Samira can request changes or approve the final milestone.</p>
            <Link className="btn btn-primary" to={`${BASE}/complete`}>Submit for client review</Link>
          </article>
          <article className="panel">
            <p className="eyebrow">After submission</p>
            <h2>Delivery submitted</h2>
            <p>Awaiting client review. You’ll find any requested changes in the milestone.</p>
            <Link to={`${BASE}/milestones/qa`}>View submission status</Link>
          </article>
        </div>
      </div>
    </ProjectShell>
  );
}

export function RequestRevisions() {
  return (
    <ProjectShell active="milestones">
      <Head kicker="Project workspace / Milestones" title="Request Revisions" lede="Tie your feedback to a deliverable and describe what needs to change." />
      <div className="brief-layout">
        <article className="panel">
          <h2>Theme build · Round 1</h2>
          <label className="field"><span>Related deliverable</span><select className="control" defaultValue="Collection template"><option>Collection template</option><option>Product template</option><option>Staging preview</option></select></label>
          <label className="field"><span>Revision details</span><textarea className="control" defaultValue="On mobile, place the Materials and Care filters above the results. The current placement pushes them below the first screen." /></label>
          <label className="field"><span>Requested response date</span><input className="control" defaultValue="Jun 22" /></label>
          <div className="mile"><strong>Mobile filter placement.pdf</strong><p className="hint">1 attachment · 340 KB</p></div>
          <button className="btn btn-night" type="button">Add attachment</button>
        </article>
        <article className="panel">
          <h2>Before you send</h2>
          <p>Omar will see these comments on the milestone. The $500 remains held until you approve the next submission.</p>
          <Link className="btn btn-primary" to={`${BASE}/milestones/theme`}>Send revision request</Link>
          <Link className="btn btn-night" to={`${BASE}/milestones/theme/review`}>Back to milestone review</Link>
        </article>
      </div>
    </ProjectShell>
  );
}

export function ProjectCompletion() {
  return (
    <ProjectShell active="delivery">
      <Head kicker="Project workspace / Delivery" title="Project Completion" lede="Shopify storefront redesign · Completed Jun 29 · Cedar & Co. and Omar Nasser." action={<Link className="btn btn-primary" to={`${BASE}/reviews`}>Leave a review</Link>} />
      <div className="brief-layout">
        <div className="stack">
          <article className="panel">
            <span className="tag ok">Project complete</span>
            <h2>All milestones approved</h2>
            <div className="mile"><strong>Audit & structure</strong><p className="hint">Jun 8–12 · $250 · Paid</p></div>
            <div className="mile"><strong>Theme build</strong><p className="hint">Jun 13–22 · $500 · Paid</p></div>
            <div className="mile"><strong>QA & handoff</strong><p className="hint">Jun 23–29 · $250 · Paid</p></div>
          </article>
          <article className="panel">
            <h2>Final deliverables</h2>
            <div className="mile"><strong>Mobile checkout test report.pdf</strong><p className="hint">QA · Jun 29 · Final</p></div>
            <div className="mile"><strong>Cedar & Co. handoff guide.pdf</strong><p className="hint">Handoff · Jun 29 · Final</p></div>
          </article>
        </div>
        <article className="attn">
          <h2>$1,000 paid in full</h2>
          <p>Final payment released Jun 29. Reviews are now open for both participants.</p>
          <Link className="btn btn-primary" to={`${BASE}/reviews`}>Leave a review</Link>
          <Link className="btn btn-secondary" to="/client/payments">View receipts</Link>
        </article>
      </div>
    </ProjectShell>
  );
}

export function Reviews() {
  const scores = [
    ["Overall experience", 5],
    ["Communication", 5],
    ["Quality of work", 5],
    ["Timeliness", 4]
  ];
  return (
    <ProjectShell active="reviews">
      <Head kicker="Project workspace / Contract complete" title="Reviews & Feedback" lede="Help the next client understand what it was like to work with Omar." />
      <div className="brief-layout">
        <article className="panel">
          <h2>Review Omar Nasser</h2>
          {scores.map(([label, value]) => (
            <div className="score" key={label}>
              <span>{label}</span>
              <span className="stars">{[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= value ? "on" : ""}>{n}</i>)}</span>
              <span>{value} of 5</span>
            </div>
          ))}
          <label className="field"><span>Written review</span><textarea className="control" defaultValue="Omar explained trade-offs early, delivered clean mobile templates, and left a clear handoff guide for our team." /></label>
          <p className="hint">Your review will appear on Omar’s public profile.</p>
          <button className="btn btn-primary" type="button">Submit review</button>
        </article>
        <article className="panel">
          <span className="tag ok">Project complete</span>
          <h2>Shopify storefront redesign · Completed Jun 29</h2>
          <p>3 of 3 milestones approved. Final payment released.</p>
          <Link className="btn btn-night" to={`${BASE}/contract`}>View completed contract</Link>
        </article>
      </div>
    </ProjectShell>
  );
}

export function ContractDetails() {
  return (
    <ProjectShell active="overview">
      <Head kicker="Project workspace / Overview" title="Contract Details" lede="Contract JBX-CT-108 · Active · Started Jun 8." action={<Link className="btn btn-primary" to={BASE}>Open project workspace</Link>} />
      <div className="brief-layout">
        <div className="stack">
          <article className="panel">
            <h2>Shopify storefront redesign</h2>
            <p>Refresh the Shopify product and collection templates, test mobile checkout, and document handoff. Post-launch maintenance is out of scope.</p>
            <div className="mile"><strong>Contract terms</strong><p>Fixed price · $1,000 total · Jun 8–29. Updates to scope, budget, or dates require both parties to confirm the change.</p></div>
          </article>
          <article className="panel">
            <h2>Deliverables & pricing</h2>
            <div className="mile"><strong>Audit & structure</strong><p className="hint">Jun 8–12 · $250</p></div>
            <div className="mile"><strong>Theme build</strong><p className="hint">Jun 13–22 · $500</p></div>
            <div className="mile"><strong>QA & handoff</strong><p className="hint">Jun 23–29 · $250</p></div>
          </article>
        </div>
        <article className="panel">
          <h2>Participants</h2>
          <div className="mile"><strong>Samira Saleh</strong><p className="hint">Client · Cedar & Co.</p></div>
          <div className="mile"><strong>Omar Nasser</strong><p className="hint">Freelancer · Full-stack developer</p></div>
          <button className="btn btn-night" type="button">View contract terms</button>
          <Link to="/resolution">Request a scope change</Link>
        </article>
      </div>
    </ProjectShell>
  );
}

export function Resolution() {
  return (
    <ProjectShell active="resolution">
      <Head kicker="Project workspace / Support" title="Resolution Center" lede="Share the project details and evidence JOBEX Support needs to review the issue." />
      <div className="brief-layout">
        <article className="panel">
          <h2>Tell us what happened</h2>
          <label className="field"><span>Project</span><select className="control" defaultValue="Shopify storefront redesign"><option>Shopify storefront redesign</option></select></label>
          <label className="field"><span>Issue type</span><select className="control" defaultValue="Milestone or scope disagreement"><option>Milestone or scope disagreement</option><option>Payment</option><option>Shared files</option></select></label>
          <label className="field"><span>Milestone</span><select className="control" defaultValue="Theme build · Due Jun 22"><option>Theme build · Due Jun 22</option><option>Audit & structure</option><option>QA & handoff</option></select></label>
          <label className="field"><span>Describe the issue</span><textarea className="control" placeholder="Explain which deliverable differs from the agreed scope and how you tried to resolve it." /></label>
          <label className="field"><span>Requested outcome</span><input className="control" defaultValue="Clarify next steps for reviewing the collection template." /></label>
          <div className="step-nav-end"><button className="btn btn-night" type="button">Attach evidence</button><Link className="btn btn-primary" to="/support/JBX-204">Submit support request</Link></div>
        </article>
        <article className="panel">
          <h2>Track a request</h2>
          <span className="tag amber">Case #JBX-204 · Awaiting response</span>
          <p>Cedar product catalog files · Opened Jun 9</p>
          <p className="ok-line">Request received</p>
          <p>JOBEX Support reviewing</p>
          <p className="hint">Next steps pending</p>
          <Link to="/support/JBX-204">View case history</Link>
        </article>
      </div>
    </ProjectShell>
  );
}

export function SupportTicket() {
  return (
    <ProjectShell active="resolution">
      <Head kicker="Project workspace / Resolution center" title="Support Ticket Details" lede="Case JBX-204 · Cedar product catalog files · Opened Jun 9." />
      <div className="brief-layout">
        <article className="panel">
          <h2>Conversation history</h2>
          <div className="bubble mine"><strong>Samira Saleh · Jun 9, 9:15 AM</strong><p>Omar is unable to preview the product catalog. Can you check whether the file type is supported?</p></div>
          <div className="bubble"><strong>JOBEX Support · Jun 9, 10:40 AM</strong><p>Please confirm whether Omar can download the file, even if the preview does not open.</p></div>
          <label className="field"><span>Reply to support</span><textarea className="control" placeholder="Type your response..." /></label>
        </article>
        <article className="panel">
          <span className="tag amber">Awaiting your response</span>
          <h2>Case JBX-204</h2>
          <p>Project: Shopify storefront redesign</p>
          <p>Topic: Shared files and access</p>
          <p className="hint">Attachment</p>
          <strong>Catalog preview example.pdf</strong>
          <button className="btn btn-night" type="button">Mark as resolved</button>
        </article>
      </div>
    </ProjectShell>
  );
}
