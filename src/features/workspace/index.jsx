import { useEffect, useState } from "react";
import { Link, NavLink, useParams } from "react-router-dom";
import { apiRequest } from "../../api";
import { Logo, useJobex } from "../../shared/ui";

const NAV = [
  ["", "Overview", "overview"],
  ["/milestones", "Milestones", "milestones"],
  ["/messages", "Messages", "messages"],
  ["/notifications", "Notifications", "notifications"],
  ["/files", "Shared files", "files"],
  ["/delivery", "Delivery", "delivery"],
  ["/reviews", "Reviews & feedback", "reviews"],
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
  const { id } = useParams();
  const { user, signOut } = useJobex();
  const effectiveRole = user?.role || role;
  const person = user?.name || "Account";
  const back = effectiveRole === "freelancer" ? ["/freelancer", "Freelancer workspace"] : ["/client", "Client workspace"];
  const projectPath = id && !id.startsWith("case-") ? `/work/${id}` : "/client";
  return (
    <div className="ws">
      <header className="ws-bar">
        <div className="ws-brand">
          <Logo />
          <span className="crumb">Project workspace <i>›</i> {id || "Selected project"}</span>
        </div>
        <div className="ws-tools">
          <Link to={`${projectPath}/messages`}><Ico name="messages" /> Messages</Link>
          <Link to="/notifications"><Ico name="notifications" /> Notifications</Link>
          <span className="who"><i className="who-icon"><Ico name="person" /></i> {person}</span>
          {user ? <button className="linky" type="button" onClick={signOut}>Sign out</button> : null}
        </div>
      </header>
      <aside className="ws-side">
        <p className="eyebrow">Project workspace</p>
        <p className="proj-name">{id && !id.startsWith("case-") ? id.replaceAll("-", " ") : "Project workspace"}</p>
        <nav>
          {NAV.map(([to, label, key]) => (
            <NavLink key={label} to={to.startsWith("/") && !to.startsWith("/work") && (to === "/notifications" || to === "/resolution") ? to : `${projectPath}${to}`} end={to === ""} className={key === active ? "active" : ""}>
              <Ico name={key} /> {label} {key === active ? <b className="nav-dot" /> : null}
            </NavLink>
          ))}
        </nav>
        <Link className="back-link" to={back[0]}><Ico name="back" /> {back[1]}</Link>
        <NavLink to="/settings" className="settings-link"><Ico name="settings" /> Settings</NavLink>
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

export function ProjectWorkspace() {
  const { id = "shopify-redesign" } = useParams();
  const { user } = useJobex();
  const [contract, setContract] = useState(null);
  const [steps, setSteps] = useState([]);
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([apiRequest("contracts"), apiRequest("steps", { params: { project: id } }), apiRequest("messages", { params: { project: id } })])
      .then(([contractResponse, stepResponse, messageResponse]) => {
        setContract(contractResponse.data.find((item) => item.projectSlug === id) || null);
        setSteps(stepResponse.data); setMessages(messageResponse.data);
      })
      .catch((requestError) => setError(requestError.message));
  }, [id]);
  const title = contract?.projectTitle || "Project workspace";
  const nextStep = steps.find((step) => !["completed"].includes(step.status));
  return (
    <ProjectShell active="overview" role={user?.role === "freelancer" ? "freelancer" : "client"}>
      <Head kicker="Project workspace / Overview" title={title} lede={contract ? `${contract.status} · ${contract.startedAt || "Start date not set"} · $${Number(contract.amount).toFixed(2)} contract` : "No contract is available for this account and project."} action={<Link className="btn btn-night" to={`/work/${id}/messages`}>Project messages</Link>} />
      {error ? <p className="field-error" role="alert">{error}</p> : null}
      <article className="attn">
        <div className="attn-row">
          <div>
            <p>{nextStep ? `Next milestone · ${steps.indexOf(nextStep) + 1} of ${steps.length}` : "No outstanding milestone"}</p>
            <h2>{nextStep?.title || (contract?.status === "completed" ? "Contract completed" : "No milestone available")}</h2>
            <p>{nextStep ? `${nextStep.status} · Due ${nextStep.dueDate || "not set"} · $${Number(nextStep.amount).toFixed(2)} allocated` : "Add milestones to this active contract to track progress."}</p>
          </div>
          {nextStep ? <Link className="btn btn-primary" to={`/work/${id}/milestones/${nextStep.id}`}>Open milestone</Link> : <Link className="btn btn-primary" to={`/work/${id}/milestones`}>View milestones</Link>}
        </div>
        <div className="fund-bar">{steps.map((step) => <i key={step.id} className={step.status === "completed" ? "ok" : step.status === "inProgress" || step.status === "submitted" ? "amber" : ""} />)}</div>
        <div className="fund-legend">{steps.map((step, index) => <span key={step.id}><b className={step.status === "completed" ? "ok" : step.status === "inProgress" || step.status === "submitted" ? "amber" : ""} />{String(index + 1).padStart(2, "0")} {step.title} · {step.status}</span>)}</div>
      </article>
      <div className="brief-layout" style={{ marginTop: 14 }}>
        <div className="stack">
          <article className="panel">
            <h2>Project timeline</h2>
            {steps.map((step, index) => <div className="mile spread" key={step.id}><div><strong>{String(index + 1).padStart(2, "0")} {step.title}</strong><p className="hint">{step.dueDate || "No due date"} · ${Number(step.amount).toFixed(2)} allocated · {step.status}</p><p>{step.description}</p></div><Link to={`/work/${id}/milestones/${step.id}`}>Open</Link></div>)}
            {steps.length === 0 ? <p className="hint">No milestones saved yet.</p> : null}
          </article>
          <article className="panel">
            <h2>Recent messages</h2>
            {messages.slice(-3).reverse().map((message) => <div className="mile" key={message.id}><strong>{message.senderName} · {message.sentAt}</strong><p>{message.body}</p></div>)}
            {messages.length === 0 ? <p className="hint">No messages have been recorded.</p> : null}
          </article>
        </div>
        <div className="brief-side">
          <article className="panel">
            <h2>Participants</h2>
            <div className="mile"><strong>{user?.role === "freelancer" ? contract?.clientName || "Client" : contract?.freelancerName || "Freelancer"}</strong><p className="hint">Project participant</p></div>
            <div className="mile"><strong>{user?.name || "Signed-in user"}</strong><p className="hint">{user?.role || "Account"}</p></div>
          </article>
          <article className="panel">
            <h2>Shared files</h2>
            <p className="hint">No file-storage service is configured, so no project attachments are available.</p><Link to={`/work/${id}/files`}>View file storage status</Link>
          </article>
        </div>
      </div>
    </ProjectShell>
  );
}

export function ProjectTimeline() {
  const { id = "shopify-redesign" } = useParams();
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => { apiRequest("steps", { params: { project: id } }).then(({ data }) => setSteps(data)).catch((requestError) => setError(requestError.message)); }, [id]);
  const completeCount = steps.filter((step) => step.status === "completed").length;
  return (
    <ProjectShell active="overview">
      <Head kicker="Project workspace / Overview" title="Project Timeline" lede={`${completeCount} of ${steps.length} milestones completed.`} action={<Link className="btn btn-primary" to={`/work/${id}/milestones`}>Manage milestones</Link>} />
      {error ? <p className="field-error" role="alert">{error}</p> : null}
      <article className="panel">
        <h2>Milestone timeline</h2>
        <div className="phase-bar">{steps.map((step) => <i key={step.id} className={step.status === "completed" ? "ok" : step.status === "inProgress" || step.status === "submitted" ? "amber" : ""} />)}</div>
        <div className="fund-legend">{steps.map((step) => <span key={step.id}><strong>{step.title}</strong><br />{step.dueDate || "No due date"} · {step.status} · ${Number(step.amount).toFixed(2)}</span>)}</div>
      </article>
      <div className="brief-layout" style={{ marginTop: 14 }}>
        <article className="panel">
          <h2>Milestones</h2>
          {steps.map((step) => <div className="mile" key={step.id}><strong>{step.title}</strong><p className="hint">{step.dueDate || "No due date"} · {step.status} · ${Number(step.amount).toFixed(2)}</p><p>{step.description}</p></div>)}
          {steps.length === 0 ? <p className="hint">No milestones saved yet.</p> : null}
        </article>
        <article className="panel">
          <h2>Next checkpoint</h2>
          <p>{steps.find((step) => step.status !== "completed")?.title || "No outstanding milestone."}</p>
          <Link className="btn btn-primary" to={`/work/${id}/messages`}>Open project messages</Link>
        </article>
      </div>
    </ProjectShell>
  );
}

export function MilestoneManagement() {
  const { id = "shopify-redesign" } = useParams();
  const [rows, setRows] = useState([]);
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", amount: "", dueDate: "" });
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  async function loadSteps() {
    try { setRows((await apiRequest("steps", { params: { project: id } })).data); setError(""); }
    catch (requestError) { setError(requestError.message); }
  }
  useEffect(() => { loadSteps(); }, [id]);
  const statuses = ["All", ...new Set(rows.map((row) => row.status))];
  const filtered = rows.filter((row) => filter === "All" || row.status === filter);
  async function addMilestone(event) {
    event.preventDefault();
    try {
      await apiRequest("steps", { method: "POST", body: { projectSlug: id, ...form, amount: Number(form.amount) } });
      setForm({ title: "", description: "", amount: "", dueDate: "" }); setShowForm(false); setNotice("Milestone saved. This does not fund or process a payment."); setError(""); await loadSteps();
    } catch (requestError) { setError(requestError.message); setNotice(""); }
  }
  return (
    <ProjectShell active="milestones">
      <Head kicker="Project workspace / Milestones" title="Milestone Management" lede="Track contract milestones. Approving work does not process a payment." action={<button className="btn btn-primary" type="button" onClick={() => setShowForm((open) => !open)}>{showForm ? "Cancel" : "Add milestone"}</button>} />
      {error ? <p className="field-error" role="alert">{error}</p> : null}{notice ? <p className="ok-line" role="status">{notice}</p> : null}
      {showForm ? <form className="panel" onSubmit={addMilestone}><h2>New milestone</h2><label className="field"><span>Title</span><input className="control" required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></label><label className="field"><span>Description</span><textarea className="control" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label><div className="pair"><label className="field"><span>Amount allocated</span><input className="control" type="number" min="0.01" step="0.01" required value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} /></label><label className="field"><span>Due date</span><input className="control" type="date" value={form.dueDate} onChange={(event) => setForm({ ...form, dueDate: event.target.value })} /></label></div><button className="btn btn-primary" type="submit">Save milestone</button></form> : null}
      <div className="filter-pills">
        {statuses.map((status) => (
          <button key={status} type="button" className={filter === status ? "on" : ""} onClick={() => setFilter(status)}>{status} ({status === "All" ? rows.length : rows.filter((row) => row.status === status).length})</button>
        ))}
      </div>
      <div className="brief-layout">
        <div className="stack">
          {filtered.map((row) => (
            <article className="panel" key={row.id}>
              <div className="spread"><h2>{row.title}</h2><span className={`tag ${row.status === "completed" ? "ok" : row.status === "inProgress" || row.status === "submitted" ? "amber" : ""}`}>{row.status}</span></div>
              <p>{row.description}</p>
              {row.submissionNotes ? <p><strong>Submission:</strong> {row.submissionNotes}</p> : null}{row.reviewFeedback ? <p><strong>Review feedback:</strong> {row.reviewFeedback}</p> : null}
              <div className="spread"><span className="hint">{row.dueDate || "No due date"} · ${Number(row.amount).toFixed(2)} allocated</span><Link to={`/work/${id}/milestones/${row.id}`}>View milestone</Link></div>
            </article>
          ))}
          {filtered.length === 0 ? <p className="panel">No milestones found.</p> : null}
        </div>
        <article className="panel">
          <h2>Milestone workflow</h2>
          <p>Freelancers can submit notes for review; clients can approve completion or request revisions. No files are uploaded and no payment is released by these actions.</p>
        </article>
      </div>
    </ProjectShell>
  );
}

function useProjectMilestone() {
  const { id = "shopify-redesign", mid } = useParams();
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  async function reload() {
    setLoading(true);
    try { setSteps((await apiRequest("steps", { params: { project: id } })).data); setError(""); }
    catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { reload(); }, [id]);
  return { id, mid, step: steps.find((item) => String(item.id) === String(mid)), steps, error, loading, reload };
}

export function MilestoneDetail() {
  const { id, step, error, loading } = useProjectMilestone();
  const { user } = useJobex();
  const path = `/work/${id}`;
  return (
    <ProjectShell active="milestones" role={user?.role === "freelancer" ? "freelancer" : "client"}>
      <Head kicker="Project workspace / Milestones" title={step?.title || "Milestone Details"} lede={step ? `${step.status} · ${step.dueDate || "No due date"} · $${Number(step.amount).toFixed(2)} allocated` : "Milestone details from the active project."} action={step?.status === "submitted" && user?.role !== "freelancer" ? <Link className="btn btn-primary" to={`${path}/milestones/${step.id}/review`}>Open review</Link> : null} />
      {error ? <p className="field-error" role="alert">{error}</p> : null}
      {loading ? <p className="panel">Loading milestone…</p> : null}
      {!loading && !step ? <p className="panel">Milestone not found for this project.</p> : null}
      {step ? <>
      <div className="brief-layout">
        <div className="stack">
          <article className="panel">
            <span className="tag amber">{step.status}</span>
            <h2>{step.title}</h2>
            <p>{step.description || "No milestone description provided."}</p>
            <div className="mile"><strong>Due date</strong><p className="hint">{step.dueDate || "Not set"}</p></div>
            <div className="mile"><strong>Allocated amount</strong><p className="hint">${Number(step.amount).toFixed(2)} · Payment status: {step.paymentStatus} (approval does not charge or release funds)</p></div>
            {step.submissionNotes ? <div className="mile"><strong>Submission notes</strong><p>{step.submissionNotes}</p><p className="hint">Submitted {step.submittedAt || ""}</p></div> : null}
            {step.reviewFeedback ? <div className="mile"><strong>Review feedback</strong><p>{step.reviewFeedback}</p><p className="hint">Reviewed {step.reviewedAt || ""}</p></div> : null}
          </article>
        </div>
        <article className="panel">
          <h2>Available actions</h2>
          {user?.role === "freelancer" && ["inProgress", "revisionRequested"].includes(step.status) ? <Link className="btn btn-primary" to={`${path}/milestones/${step.id}/submit`}>Submit work notes</Link> : null}
          {user?.role !== "freelancer" && step.status === "submitted" ? <Link className="btn btn-primary" to={`${path}/milestones/${step.id}/review`}>Review submission</Link> : null}
          <p className="hint">File uploads and real payment processing are not configured.</p>
          <Link className="btn btn-night" to={`${path}/messages`}>Open project messages</Link>
        </article>
      </div>
      </> : null}
    </ProjectShell>
  );
}

export function SubmitMilestone() {
  const { id, mid, step, error: loadError, loading, reload } = useProjectMilestone();
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  useEffect(() => { if (step?.submissionNotes) setNotes(step.submissionNotes); }, [step]);
  async function submit(event) {
    event.preventDefault(); setSaving(true); setError(""); setNotice("");
    try {
      await apiRequest("steps", { method: "PATCH", body: { projectSlug: id, id: mid, operation: "submit", notes } });
      await reload(); setNotice("Milestone notes submitted for client review. No files or payment were transferred.");
    } catch (requestError) { setError(requestError.message); }
    finally { setSaving(false); }
  }
  return (
    <ProjectShell active="milestones" role="freelancer">
      <Head kicker="Project workspace / Milestones" title={step ? `Submit: ${step.title}` : "Submit milestone"} lede="Submit notes for the client. Secure file uploads are not configured." />
      {loadError ? <p className="field-error" role="alert">{loadError}</p> : null}{error ? <p className="field-error" role="alert">{error}</p> : null}{notice ? <p className="ok-line" role="status">{notice}</p> : null}
      {loading ? <p className="panel">Loading milestone…</p> : !step ? <p className="panel">Milestone not found.</p> : <form className="panel" onSubmit={submit}>
        <h2>{step.title}</h2><span className="tag amber">{step.status} · ${Number(step.amount).toFixed(2)} allocated</span>
        <label className="field"><span>Completion notes</span><textarea className="control" required value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Describe work completed and relevant links (do not enter secrets)." /></label>
        <p className="hint">This submission stores notes only. Attachments and payment transfers are not supported.</p>
        <button className="btn btn-primary" type="submit" disabled={saving || step.status === "submitted" || step.status === "completed"}>{saving ? "Submitting…" : step.status === "submitted" ? "Awaiting review" : "Submit for review"}</button>
      </form>}
    </ProjectShell>
  );
}

export function ReviewMilestone() {
  const { id, mid, step, error: loadError, loading, reload } = useProjectMilestone();
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  async function review(operation) {
    if (!feedback.trim()) { setError("Enter review feedback before choosing an action."); return; }
    setSaving(true); setError(""); setNotice("");
    try {
      const { data } = await apiRequest("steps", { method: "PATCH", body: { projectSlug: id, id: mid, operation, notes: feedback } });
      await reload(); setNotice(operation === "approve" ? `Milestone marked ${data.status}. No payment was processed.` : "Revision request saved; no payment was processed.");
    } catch (requestError) { setError(requestError.message); }
    finally { setSaving(false); }
  }
  return (
    <ProjectShell active="milestones">
      <Head kicker="Project workspace / Milestones" title={step ? `Review: ${step.title}` : "Review milestone"} lede="Review the freelancer’s saved submission and choose a status. Approval does not release funds." />
      {loadError ? <p className="field-error" role="alert">{loadError}</p> : null}{error ? <p className="field-error" role="alert">{error}</p> : null}{notice ? <p className="ok-line" role="status">{notice}</p> : null}
      {loading ? <p className="panel">Loading milestone…</p> : !step ? <p className="panel">Milestone not found.</p> : <div className="brief-layout">
        <article className="panel"><span className="tag amber">{step.status}</span><h2>{step.title}</h2><p>{step.description}</p><div className="mile"><strong>Submission notes</strong><p>{step.submissionNotes || "No submission notes saved."}</p><p className="hint">Submitted {step.submittedAt || "—"}</p></div><label className="field"><span>Feedback to freelancer</span><textarea className="control" value={feedback} onChange={(event) => setFeedback(event.target.value)} placeholder="Required for approval or revision request." /></label></article>
        <article className="panel"><h2>Review decision</h2><p>Milestone amount: ${Number(step.amount).toFixed(2)}. The database status will change only; no charge, release, or payout occurs.</p><button className="btn btn-primary" type="button" disabled={saving || step.status !== "submitted"} onClick={() => review("approve")}>{saving ? "Saving…" : "Approve milestone"}</button><button className="btn btn-night" type="button" disabled={saving || step.status !== "submitted"} onClick={() => review("revise")}>Request revisions</button></article>
      </div>}
    </ProjectShell>
  );
}

export function Messages() {
  const { id = "shopify-redesign" } = useParams();
  const { user } = useJobex();
  const [messages, setMessages] = useState([]);
  const [reply, setReply] = useState("");
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  async function loadMessages() {
    try { setMessages((await apiRequest("messages", { params: { project: id } })).data); setError(""); }
    catch (requestError) { setError(requestError.message); }
  }
  useEffect(() => { loadMessages(); }, [id]);
  async function sendMessage() {
    if (!reply.trim()) return;
    try {
      await apiRequest("messages", { method: "POST", body: { projectSlug: id, body: reply.trim() } });
      setReply(""); await loadMessages();
    } catch (requestError) { setError(requestError.message); }
  }
  const visibleMessages = messages.filter((message) => `${message.senderName} ${message.body}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <ProjectShell active="messages">
      <Head kicker="Project workspace / Communication" title="Project messages" lede="Messages shown here are loaded from the project database." />
      <div className="msg-layout">
        <article className="panel">
          <h2>Conversation</h2>
          <p className="hint">Project: {id}</p>
          <label className="field"><span>Search messages</span><input className="control" placeholder="Search this conversation" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
          <p className="hint">{messages.length} message(s) loaded</p>
        </article>
        <article className="panel">
          <div className="spread">
            <div><strong>Project participants</strong><p className="hint">{id}</p></div>
            <Link to={`/work/${id}`}>View project</Link>
          </div>
          {visibleMessages.map((message) => <div className={`bubble ${Number(message.senderId) === Number(user?.id) ? "mine" : ""}`} key={message.id}><strong>{message.senderName} · {message.sentAt}</strong><p>{message.body}</p></div>)}
          {visibleMessages.length === 0 ? <p className="hint">No database messages match this conversation.</p> : null}
          <label className="field"><span>Reply</span><input className="control" placeholder="Write a message..." value={reply} onChange={(event) => setReply(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); sendMessage(); } }} /></label>
          {error ? <p className="field-error">{error}</p> : null}
          <div className="step-nav-end"><button className="btn btn-night" type="button" disabled title="Secure project file uploads are not configured">Attachments unavailable</button><button className="btn btn-primary" type="button" onClick={sendMessage} disabled={!reply.trim()}>Send message</button></div>
        </article>
      </div>
    </ProjectShell>
  );
}

export function Notifications() {
  const { user } = useJobex();
  const [filter, setFilter] = useState("All activity");
  const [notifications, setNotifications] = useState([]);
  const [workspaceSlug, setWorkspaceSlug] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    apiRequest("notifications").then(({ data }) => setNotifications(data)).catch(() => setNotifications([]));
    apiRequest("contracts").then(({ data }) => setWorkspaceSlug(data[0]?.projectSlug || "")).catch(() => setWorkspaceSlug(""));
  }, []);
  const unreadCount = notifications.filter((item) => !item.readAt).length;
  const rows = notifications.map((item) => [item.readAt ? "earlier" : "new", item.readAt ? "Read" : "Unread", item.title, item.body || "", workspaceSlug ? `/work/${workspaceSlug}` : (user?.role === "freelancer" ? "/freelancer" : "/client")]);
  const visibleRows = rows.filter((row) => {
    if (filter.startsWith("All")) return true;
    if (filter.startsWith("Unread")) return row[1] === "Unread";
    if (filter === "Projects") return /project|proposal|preview|approved/i.test(`${row[2]} ${row[3]}`);
    if (filter === "Messages") return /message/i.test(`${row[2]} ${row[3]}`);
    if (filter === "Payments") return /payment|milestone|fund/i.test(`${row[2]} ${row[3]}`);
    return /account|email|password|profile/i.test(`${row[2]} ${row[3]}`);
  });
  return (
    <ProjectShell active="notifications">
      <Head kicker="Project workspace / Activity" title="Notifications" lede="Catch up on project, payment, and account updates." action={<button className="btn btn-primary" type="button" onClick={() => apiRequest("notifications", { method: "PATCH" }).then(() => apiRequest("notifications")).then(({ data }) => setNotifications(data)).catch((requestError) => setError(requestError.message))}>Mark all as read</button>} />
      {error ? <p className="field-error">{error}</p> : null}
      <div className="filter-pills">
        {[`All activity`, `Unread ${unreadCount}`, "Projects", "Messages", "Payments", "Account"].map((label) => (
          <button key={label} type="button" className={filter === label ? "on" : ""} onClick={() => setFilter(label)}>{label}</button>
        ))}
      </div>
      {["new", "earlier"].map((group) => {
        const items = visibleRows.filter((row) => row[0] === group);
        if (!items.length) return null;
        return (
          <article className="panel" key={group} style={{ marginBottom: 14 }}>
            <h2>{group === "new" ? "New" : "Earlier"}</h2>
            {items.map((row) => (
              <div className="mile spread" key={row[2]}>
                <div><strong>{row[1] === "Unread" ? "Unread · " : ""}{row[2]}</strong><p className="hint">{row[3]}</p></div>
                <Link to={row[4]}>Open</Link>
              </div>
            ))}
          </article>
        );
      })}
    </ProjectShell>
  );
}

export function SharedFiles() {
  const { id = "shopify-redesign" } = useParams();
  return (
    <ProjectShell active="files">
      <Head kicker="Project workspace / Documents" title="Shared Files" lede={`Project ${id} · Secure project file storage is not configured.`} />
      <article className="panel"><h2>No project files are stored</h2><p className="hint">The app currently has no authorized upload, download, or deletion service. File names shown in earlier demo screens were examples, not stored attachments. Do not send sensitive documents through messages.</p><button className="btn btn-primary" type="button" disabled>Upload unavailable</button></article>
    </ProjectShell>
  );
}

export function ProjectDelivery() {
  const { id = "shopify-redesign" } = useParams();
  const { user } = useJobex();
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => { apiRequest("steps", { params: { project: id } }).then(({ data }) => setSteps(data)).catch((requestError) => setError(requestError.message)); }, [id]);
  return (
    <ProjectShell active="delivery" role={user?.role === "freelancer" ? "freelancer" : "client"}>
      <Head kicker="Project workspace / Delivery" title="Project Delivery" lede="Delivery status from your project milestones. File attachments are unavailable." />
      {error ? <p className="field-error" role="alert">{error}</p> : null}
      <article className="panel"><h2>Milestone delivery status</h2>{steps.map((step) => <div className="mile spread" key={step.id}><div><strong>{step.title}</strong><p className="hint">{step.status} · due {step.dueDate || "not set"} · ${Number(step.amount).toFixed(2)} allocated</p>{step.submissionNotes ? <p>{step.submissionNotes}</p> : null}</div>{user?.role === "freelancer" && ["notStarted", "inProgress", "revisionRequested"].includes(step.status) ? <Link className="btn btn-primary" to={`/work/${id}/milestones/${step.id}/submit`}>Submit notes</Link> : step.status === "submitted" && user?.role !== "freelancer" ? <Link className="btn btn-primary" to={`/work/${id}/milestones/${step.id}/review`}>Review</Link> : null}</div>)}{steps.length === 0 ? <p className="hint">No milestones are associated with this project.</p> : null}<p className="hint">No upload or payment transfer is initiated from this screen.</p></article>
    </ProjectShell>
  );
}

export function RequestRevisions() {
  const { id = "shopify-redesign" } = useParams();
  const [steps, setSteps] = useState([]);
  const [stepId, setStepId] = useState("");
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  async function loadSteps() {
    try { const { data } = await apiRequest("steps", { params: { project: id } }); setSteps(data); if (!stepId) setStepId(String(data.find((step) => step.status === "submitted")?.id || "")); setError(""); }
    catch (requestError) { setError(requestError.message); }
  }
  useEffect(() => { loadSteps(); }, [id]);
  async function requestRevision(event) {
    event.preventDefault(); setSaving(true); setError(""); setNotice("");
    try {
      await apiRequest("steps", { method: "PATCH", body: { projectSlug: id, id: stepId, operation: "revise", notes: feedback } });
      setNotice("Revision request saved. No payment was processed."); await loadSteps();
    } catch (requestError) { setError(requestError.message); }
    finally { setSaving(false); }
  }
  return (
    <ProjectShell active="milestones">
      <Head kicker="Project workspace / Milestones" title="Request Revisions" lede="Save feedback against a submitted milestone. This action does not change payment status." />
      {error ? <p className="field-error" role="alert">{error}</p> : null}{notice ? <p className="ok-line" role="status">{notice}</p> : null}
      <form className="panel" onSubmit={requestRevision}><label className="field"><span>Submitted milestone</span><select className="control" value={stepId} onChange={(event) => setStepId(event.target.value)} required><option value="">Select milestone</option>{steps.filter((step) => step.status === "submitted").map((step) => <option key={step.id} value={step.id}>{step.title}</option>)}</select></label><label className="field"><span>Revision details</span><textarea className="control" required value={feedback} onChange={(event) => setFeedback(event.target.value)} placeholder="Describe requested changes within the agreed scope." /></label><p className="hint">Attachments are not supported. The feedback and milestone status will be saved.</p><button className="btn btn-primary" type="submit" disabled={saving || !stepId}>{saving ? "Saving…" : "Save revision request"}</button></form>
    </ProjectShell>
  );
}

export function ProjectCompletion() {
  const { id = "shopify-redesign" } = useParams();
  const { user } = useJobex();
  const [steps, setSteps] = useState([]);
  const [contract, setContract] = useState(null);
  const [payments, setPayments] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([apiRequest("steps", { params: { project: id } }), apiRequest("contracts"), apiRequest("payments")])
      .then(([stepResponse, contractResponse, paymentResponse]) => {
        setSteps(stepResponse.data);
        setContract(contractResponse.data.find((item) => item.projectSlug === id) || null);
        setPayments(paymentResponse.data);
      })
      .catch((requestError) => setError(requestError.message));
  }, [id]);
  const completed = Boolean(contract && contract.status === "completed");
  const successfulPayments = payments.filter((payment) => payment.status === "succeeded");
  const paidTotal = successfulPayments.reduce((total, payment) => total + Number(payment.amount), 0);
  return (
    <ProjectShell active="delivery" role={user?.role === "freelancer" ? "freelancer" : "client"}>
      <Head kicker="Project workspace / Delivery" title="Project status" lede={contract ? `${contract.projectTitle} · ${contract.status}` : "No contract is linked to this project for the current account."} action={completed ? <Link className="btn btn-primary" to={`/work/${id}/reviews`}>Leave a review</Link> : null} />
      {error ? <p className="field-error" role="alert">{error}</p> : null}
      <div className="brief-layout">
        <div className="stack">
          <article className="panel">
            <span className={`tag ${completed ? "ok" : "amber"}`}>{contract?.status || "Not available"}</span>
            <h2>{completed ? "All contract milestones approved" : "Milestone progress"}</h2>
            {steps.map((step) => <div className="mile" key={step.id}><strong>{step.title}</strong><p className="hint">{step.status} · ${Number(step.amount).toFixed(2)} allocated · payment status: {step.paymentStatus}</p></div>)}
            {steps.length === 0 ? <p className="hint">No milestones are recorded for this project.</p> : null}
          </article>
        </div>
        <article className="attn">
          <h2>${paidTotal.toFixed(2)} recorded as successful</h2>
          <p>Only confirmed successful payment rows are included. Milestone completion does not transfer funds.</p>
          {completed ? <Link className="btn btn-primary" to={`/work/${id}/reviews`}>Leave a review</Link> : null}
          <Link className="btn btn-secondary" to={user?.role === "freelancer" ? "/freelancer/earnings" : "/client/payments"}>View payment records</Link>
        </article>
      </div>
    </ProjectShell>
  );
}

export function Reviews() {
  const { id = "shopify-redesign" } = useParams();
  const { user } = useJobex();
  const [contract, setContract] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  async function loadReviews() {
    try {
      const [contractsResponse, reviewsResponse] = await Promise.all([apiRequest("contracts"), apiRequest("reviews", { params: { project: id } })]);
      setContract(contractsResponse.data.find((item) => item.projectSlug === id) || null);
      setReviews(reviewsResponse.data);
      setError("");
    } catch (requestError) { setError(requestError.message); }
  }
  useEffect(() => { loadReviews(); }, [id]);
  const ownReview = reviews.find((review) => review.reviewerName === user?.name);
  async function submitReview(event) {
    event.preventDefault(); setSaving(true); setError(""); setNotice("");
    try {
      await apiRequest("reviews", { method: "POST", body: { contractId: contract.id, rating, comment } });
      setNotice("Review saved."); await loadReviews();
    } catch (requestError) { setError(requestError.message); }
    finally { setSaving(false); }
  }
  return (
    <ProjectShell active="reviews">
      <Head kicker="Project workspace / Contract review" title="Reviews & Feedback" lede="Reviews are available for completed contracts and are saved to the database." />
      <div className="brief-layout">
        {contract?.status === "completed" && !ownReview ? <form className="panel" onSubmit={submitReview}>
          <h2>Leave a review</h2>
          <label className="field"><span>Rating</span><select className="control" value={rating} onChange={(event) => setRating(Number(event.target.value))}>{[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} of 5</option>)}</select></label>
          <label className="field"><span>Written review</span><textarea className="control" required value={comment} onChange={(event) => setComment(event.target.value)} maxLength={4000} placeholder="Describe your experience working together." /></label>
          <p className="hint">One review per participant. Review text will be visible to project participants.</p>
          {error ? <p className="field-error" role="alert">{error}</p> : null}{notice ? <p className="ok-line" role="status">{notice}</p> : null}
          <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? "Saving…" : "Submit review"}</button>
        </form> : <article className="panel"><h2>{ownReview ? "Your review" : "Review not available"}</h2><p>{ownReview ? "You already submitted a review for this completed contract." : "Both parties can leave one review after every milestone is completed."}</p>{error ? <p className="field-error" role="alert">{error}</p> : null}</article>}
        <article className="panel">
          <h2>Reviews for this project</h2>
          {reviews.map((review) => <div className="mile" key={review.id}><strong>{review.reviewerName} → {review.revieweeName} · {review.rating}/5</strong><p>{review.comment}</p><p className="hint">{review.createdAt}</p></div>)}
          {reviews.length === 0 ? <p className="hint">No reviews have been submitted.</p> : null}
          <Link className="btn btn-night" to={`/work/${id}/contract`}>View contract</Link>
        </article>
      </div>
    </ProjectShell>
  );
}

export function ContractDetails() {
  const { id = "shopify-redesign" } = useParams();
  const { user } = useJobex();
  const [contract, setContract] = useState(null);
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([apiRequest("contracts"), apiRequest("steps", { params: { project: id } })])
      .then(([contractResponse, stepResponse]) => {
        setContract(contractResponse.data.find((item) => item.projectSlug === id) || null);
        setSteps(stepResponse.data);
      })
      .catch((requestError) => setError(requestError.message));
  }, [id]);
  return (
    <ProjectShell active="overview" role={user?.role === "freelancer" ? "freelancer" : "client"}>
      <Head kicker="Project workspace / Overview" title="Contract Details" lede={contract ? `${contract.projectTitle} · ${contract.status} · Started ${contract.startedAt || "—"}.` : "No contract is available for this project and account."} action={<Link className="btn btn-primary" to={`/work/${id}`}>Open project workspace</Link>} />
      {error ? <p className="field-error" role="alert">{error}</p> : null}
      <div className="brief-layout">
        <div className="stack">
          <article className="panel">
            <h2>{contract?.projectTitle || "Project"}</h2>
            <p>Contract status and total are loaded from the project database. Scope changes must be agreed by the participants.</p>
            <div className="mile"><strong>Contract terms</strong><p>{contract ? `${contract.status} · $${Number(contract.amount).toFixed(2)} total · ${contract.startedAt || "Start date not set"}` : "Contract not found."}</p></div>
          </article>
          <article className="panel">
            <h2>Deliverables & pricing</h2>
            {steps.map((step) => <div className="mile" key={step.id}><strong>{step.title}</strong><p className="hint">{step.dueDate || "No due date"} · ${Number(step.amount).toFixed(2)} allocated · {step.status}</p><p>{step.description}</p></div>)}
            {steps.length === 0 ? <p className="hint">No milestones are stored for this contract.</p> : null}
          </article>
        </div>
        <article className="panel">
          <h2>Participants</h2>
          <div className="mile"><strong>{contract?.clientName || (user?.role === "client" ? user.name : "Client")}</strong><p className="hint">Client</p></div>
          <div className="mile"><strong>{contract?.freelancerName || (user?.role === "freelancer" ? user.name : "Freelancer")}</strong><p className="hint">Freelancer</p></div>
          <button className="btn btn-night" type="button">View contract terms</button>
          <Link to="/resolution">Request a scope change</Link>
        </article>
      </div>
    </ProjectShell>
  );
}

export function Resolution() {
  const { user } = useJobex();
  const [projects, setProjects] = useState([]);
  const [steps, setSteps] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [form, setForm] = useState({ projectSlug: "", stepId: "", issueType: "Milestone or scope disagreement", description: "", requestedOutcome: "" });
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  async function loadTickets() {
    try { setTickets((await apiRequest("records", { params: { type: "support_ticket" } })).data); }
    catch (requestError) { setError(requestError.message); }
  }
  useEffect(() => {
    const request = user?.role === "freelancer"
      ? apiRequest("contracts").then(({ data }) => data.map((contract) => ({ id: contract.id, slug: contract.projectSlug, title: contract.projectTitle })))
      : apiRequest("projects", { params: { mine: "1" } }).then(({ data }) => data);
    request.then((data) => {
      setProjects(data); if (data[0]) setForm((current) => ({ ...current, projectSlug: data[0].slug }));
    }).catch((requestError) => setError(requestError.message));
    loadTickets();
  }, []);
  useEffect(() => {
    if (form.projectSlug) apiRequest("steps", { params: { project: form.projectSlug } }).then(({ data }) => setSteps(data)).catch((requestError) => setError(requestError.message));
    else setSteps([]);
  }, [form.projectSlug]);
  async function createTicket(event) {
    event.preventDefault(); setSaving(true); setError(""); setNotice("");
    const key = `case-${Date.now()}`;
    const payload = { ...form, status: "open", createdAt: new Date().toISOString(), replies: [] };
    try {
      await apiRequest("records", { method: "POST", params: { type: "support_ticket" }, body: { key, payload } });
      setNotice("Support request saved to your account. It has not been sent to a staffed support queue."); await loadTickets();
    } catch (requestError) { setError(requestError.message); }
    finally { setSaving(false); }
  }
  return (
    <ProjectShell active="resolution">
      <Head kicker="Project workspace / Support" title="Resolution Center" lede="Save a support case to your account. Live support triage and evidence uploads are not configured." />
      <div className="brief-layout">
        <form className="panel" onSubmit={createTicket}>
          <h2>Tell us what happened</h2>
          <label className="field"><span>Project</span><select className="control" required value={form.projectSlug} onChange={(event) => setForm({ ...form, projectSlug: event.target.value, stepId: "" })}><option value="">Select a project</option>{projects.map((project) => <option key={project.slug} value={project.slug}>{project.title}</option>)}</select></label>
          <label className="field"><span>Issue type</span><select className="control" value={form.issueType} onChange={(event) => setForm({ ...form, issueType: event.target.value })}><option>Milestone or scope disagreement</option><option>Payment</option><option>Shared files</option><option>Other</option></select></label>
          <label className="field"><span>Milestone</span><select className="control" value={form.stepId} onChange={(event) => setForm({ ...form, stepId: event.target.value })}><option value="">General project issue</option>{steps.map((step) => <option key={step.id} value={step.id}>{step.title}</option>)}</select></label>
          <label className="field"><span>Describe the issue</span><textarea className="control" required value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
          <label className="field"><span>Requested outcome</span><input className="control" value={form.requestedOutcome} onChange={(event) => setForm({ ...form, requestedOutcome: event.target.value })} /></label>
          <p className="hint">Attachments are disabled. Do not include passwords, payment-card details, or sensitive documents.</p>
          {error ? <p className="field-error" role="alert">{error}</p> : null}{notice ? <p className="ok-line" role="status">{notice}</p> : null}
          <button className="btn btn-primary" type="submit" disabled={saving || !projects.length}>{saving ? "Saving…" : "Save support request"}</button>
        </form>
        <article className="panel">
          <h2>Your saved requests</h2>
          {tickets.map((ticket) => <div className="mile spread" key={ticket.recordKey}><div><strong>{ticket.payload.issueType}</strong><p className="hint">{ticket.payload.status} · {ticket.payload.createdAt}</p></div><Link to={`/support/${ticket.recordKey}`}>View details</Link></div>)}
          {tickets.length === 0 ? <p className="hint">No support requests have been saved.</p> : null}
        </article>
      </div>
    </ProjectShell>
  );
}

export function SupportTicket() {
  const { id } = useParams();
  const [ticket, setTicket] = useState(null);
  const [reply, setReply] = useState("");
  const [error, setError] = useState("");
  async function loadTicket() {
    try { const { data } = await apiRequest("records", { params: { type: "support_ticket", key: id } }); setTicket(data[0] || null); setError(""); }
    catch (requestError) { setError(requestError.message); }
  }
  useEffect(() => { loadTicket(); }, [id]);
  async function updateTicket(patch) {
    if (!ticket) return;
    const payload = { ...ticket.payload, ...patch };
    try { await apiRequest("records", { method: "POST", params: { type: "support_ticket" }, body: { key: ticket.recordKey, payload } }); await loadTicket(); setReply(""); }
    catch (requestError) { setError(requestError.message); }
  }
  return (
    <ProjectShell active="resolution">
      <Head kicker="Project workspace / Resolution center" title="Support Request" lede={ticket ? `${ticket.payload.issueType} · ${ticket.payload.status} · ${ticket.payload.createdAt}` : "Saved support request details."} />
      {error ? <p className="field-error" role="alert">{error}</p> : null}
      <div className="brief-layout">
        <article className="panel">
          <h2>Request details</h2>
          {ticket ? <><p><strong>Project:</strong> {ticket.payload.projectSlug}</p><p><strong>Milestone:</strong> {ticket.payload.stepId || "General"}</p><p>{ticket.payload.description}</p><p><strong>Requested outcome:</strong> {ticket.payload.requestedOutcome || "Not specified"}</p>{(ticket.payload.replies || []).map((item, index) => <div className="bubble mine" key={`${item.createdAt}-${index}`}><strong>{item.createdAt}</strong><p>{item.body}</p></div>)}</> : <p className="hint">Request not found for this account.</p>}
          <label className="field"><span>Private note</span><textarea className="control" placeholder="Add a note to this saved request..." value={reply} onChange={(event) => setReply(event.target.value)} /></label>
          <button className="btn btn-primary" type="button" disabled={!ticket || !reply.trim()} onClick={() => updateTicket({ replies: [...(ticket?.payload.replies || []), { body: reply.trim(), createdAt: new Date().toISOString() }] })}>Save note</button>
        </article>
        <article className="panel">
          <span className="tag amber">{ticket?.payload.status || "Not found"}</span>
          <h2>Saved case</h2>
          <p>This request is stored in your account; it has not been sent to a live support queue.</p>
          {ticket?.payload.status !== "resolved" ? <button className="btn btn-night" type="button" disabled={!ticket} onClick={() => updateTicket({ status: "resolved", resolvedAt: new Date().toISOString() })}>Mark as resolved</button> : <p className="ok-line">Resolved on your account.</p>}
        </article>
      </div>
    </ProjectShell>
  );
}
