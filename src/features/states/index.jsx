import { Link, useParams } from "react-router-dom";
import { Logo, useJobex } from "../../shared/ui";

function Shell({ label, lang = false, children }) {
  const { toggleLang } = useJobex();
  return (
    <div className="g-page">
      <header className="g-bar">
        <div className="g-bar-in">
          <Logo />
          <span className="g-ctx">{label}</span>
          <Link className="g-help" to="/help">Help center</Link>
        </div>
      </header>
      <main className="g-main">{children}</main>
      <footer className="g-foot">
        <div className="g-bar-in">
          <span>© JOBEX</span>
          <span className="g-foot-links">
            <Link to="/privacy">Privacy</Link>
            <span>·</span>
            <Link to="/terms">Terms</Link>
            <span>·</span>
            <Link to="/help">Help center</Link>
            {lang ? <button type="button" className="g-lang" onClick={toggleLang}>English / Arabic</button> : null}
          </span>
        </div>
      </footer>
    </div>
  );
}

function Ico({ tone = "neutral", children }) {
  return <span className={`g-ico ${tone}`}>{children}</span>;
}

function Check() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path d="M4 9.2 7.2 12.4 14 5.6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function Doc() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path d="M5 2.5h5.2L14 6.2V15.5H5z" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M10 2.8V6.2h3.2" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function Pills({ items }) {
  return (
    <div className="g-pills">
      {items.map(([text, on]) => <span key={text} className={on ? "on" : ""}>{text}</span>)}
    </div>
  );
}

function Meta({ title, detail }) {
  return (
    <div className="g-meta">
      <strong>{title}</strong>
      <span>{detail}</span>
    </div>
  );
}

function Result({ label, lang, tone = "ok", icon, kicker, title, body, meta, actions, note, above }) {
  return (
    <Shell label={label} lang={lang}>
      {above ? <p className="g-above">{above}</p> : null}
      <article className="g-result">
        <Ico tone={tone}>{icon || <Check />}</Ico>
        {kicker}
        <h1>{title}</h1>
        {body ? <p className="muted">{body}</p> : null}
        {meta}
        <div className="g-actions">{actions}</div>
        {note ? <p className="g-note">{note}</p> : null}
      </article>
    </Shell>
  );
}

function SkelCard({ avatar = false }) {
  return (
    <article className="g-skel-card">
      {avatar ? <span className="g-skel-avatar" /> : null}
      <span className="g-bar-line w60" />
      <span className="g-bar-line w90" />
      <span className="g-bar-line w40" />
      <span className="g-chip" />
    </article>
  );
}

function LoadingHome() {
  return (
    <Shell label="Marketplace">
      <div className="g-wrap">
        <h1>Find talent or your next project</h1>
        <p className="muted">Loading the marketplace...</p>
        <div className="g-hero-skel">
          <span className="g-bar-line light w50" />
          <span className="g-bar-line light w36" />
          <span className="g-bar-line light w46" />
        </div>
        <div className="g-skel-row">
          <SkelCard /><SkelCard /><SkelCard />
        </div>
      </div>
    </Shell>
  );
}

function LoadingTalent() {
  return (
    <Shell label="Find talent" lang>
      <div className="g-wrap">
        <p className="label">Marketplace</p>
        <h1>Find talent</h1>
        <p className="muted g-lede">Search independent professionals by skill, category, or availability.</p>
        <label className="g-field-label">Search talent</label>
        <form className="g-search" onSubmit={(e) => e.preventDefault()}>
          <input className="control" defaultValue="Shopify developers" aria-label="Search talent" />
          <button className="btn btn-primary" type="submit">Search</button>
        </form>
        <p className="muted">Loading talent results...</p>
        <div className="g-skel-row">
          <SkelCard avatar /><SkelCard avatar /><SkelCard avatar />
        </div>
      </div>
    </Shell>
  );
}

function LoadingProjects() {
  return (
    <Shell label="Marketplace">
      <div className="g-wrap">
        <h1>Browse projects</h1>
        <p className="muted">Loading the latest open briefs...</p>
        <div className="g-skel-row">
          <SkelCard /><SkelCard /><SkelCard />
        </div>
      </div>
    </Shell>
  );
}

function LoadingDashboard() {
  return (
    <Shell label="Client workspace">
      <div className="g-wrap">
        <h1>Client dashboard</h1>
        <p className="muted">Loading your projects and contracts...</p>
        <div className="g-skel-stats">
          <SkelCard /><SkelCard /><SkelCard /><SkelCard />
        </div>
        <article className="g-skel-wide">
          <span className="g-bar-line w70" />
          <span className="g-bar-line w50" />
          <span className="g-bar-line w40" />
        </article>
      </div>
    </Shell>
  );
}

function EmptySearch() {
  return (
    <Shell label="Browse projects" lang>
      <div className="g-wrap">
        <p className="label">Marketplace</p>
        <h1>Browse projects</h1>
        <p className="muted g-lede">Search open briefs and compare budgets before applying.</p>
        <div className="g-split">
          <section className="g-panel">
            <Pills items={[['Search: "Shopify"', true], ["Budget: under $200", false], ["Duration: under 1 week", false], ["0 results", false]]} />
            <Ico><Doc /></Ico>
            <h2>No projects match these filters</h2>
            <p className="muted">Try a wider budget or remove the duration filter to see more open work.</p>
            <div className="g-actions">
              <Link className="btn btn-primary" to="/projects">Clear filters</Link>
              <Link className="btn btn-night" to="/search">Edit search</Link>
              <Link className="btn btn-night" to="/help">Quick ways to widen your search</Link>
            </div>
          </section>
          <aside className="g-side">
            <h3>Budget</h3>
            <p>Try $200–$1,200.</p>
            <h3>Duration</h3>
            <p>Include projects up to 4 weeks.</p>
          </aside>
        </div>
      </div>
    </Shell>
  );
}

function EmptyClient() {
  return (
    <Shell label="Client workspace" lang>
      <div className="g-wrap">
        <p className="label">Client dashboard</p>
        <h1>Welcome, Samira</h1>
        <p className="muted g-lede">Here’s where you’ll see your projects, proposals, and contracts.</p>
        <div className="g-split">
          <section className="g-panel">
            <Pills items={[["Getting started", true]]} />
            <Ico><Doc /></Ico>
            <h2>No projects yet</h2>
            <p className="muted">Post your first brief to start receiving proposals, or browse profiles to plan your hire.</p>
            <div className="g-actions">
              <Link className="btn btn-primary" to="/client/post">Post a project</Link>
              <Link className="btn btn-night" to="/talent">Browse freelancers</Link>
            </div>
          </section>
          <aside className="g-side">
            <h3>Workspace overview</h3>
            <div className="g-stat"><strong>Projects</strong><span>0 active</span></div>
            <div className="g-stat"><strong>Proposals</strong><span>0 to review</span></div>
            <div className="g-stat"><strong>Contracts</strong><span>0 in progress</span></div>
          </aside>
        </div>
      </div>
    </Shell>
  );
}

function EmptyFreelancer() {
  return (
    <Shell label="Freelancer workspace">
      <div className="g-wrap">
        <h1>Welcome, Omar</h1>
        <p className="muted g-lede">Your proposal and contract activity will appear here.</p>
        <section className="g-panel">
          <Pills items={[["Profile · 40%", true], ["Active contracts · 0", false], ["Open proposals · 0", false]]} />
          <Ico><Doc /></Ico>
          <h2>Start with your public profile</h2>
          <p className="muted">Add a sample that shows what you can deliver. Then find a project that fits your skills.</p>
          <div className="g-actions">
            <Link className="btn btn-primary" to="/freelancer/profile">Complete profile</Link>
            <Link className="btn btn-night" to="/projects">Browse projects</Link>
          </div>
        </section>
      </div>
    </Shell>
  );
}

function EmptyProjects() {
  return (
    <Shell label="Client workspace">
      <div className="g-wrap">
        <h1>My projects</h1>
        <p className="muted g-lede">Create and manage project briefs in one place.</p>
        <section className="g-panel">
          <Pills items={[["All 0", true], ["Active 0", false], ["Draft 0", false], ["Completed 0", false]]} />
          <Ico><Doc /></Ico>
          <h2>You haven’t posted a project yet</h2>
          <p className="muted">Start with a title and scope. The brief builder will guide you through budget, timing, and deliverables.</p>
          <div className="g-actions">
            <Link className="btn btn-primary" to="/client/post">Post a project</Link>
            <Link className="btn btn-night" to="/how-it-works">See how it works</Link>
          </div>
        </section>
      </div>
    </Shell>
  );
}

function EmptyProposals() {
  return (
    <Shell label="Freelancer workspace">
      <div className="g-wrap">
        <h1>My proposals</h1>
        <p className="muted g-lede">Track every proposal from submission to decision.</p>
        <section className="g-panel">
          <Pills items={[["All 0", true], ["Submitted 0", false], ["Accepted 0", false]]} />
          <Ico><Doc /></Ico>
          <h2>No proposals submitted</h2>
          <p className="muted">Look for a brief that matches your experience, then send the client a plan and estimate.</p>
          <div className="g-actions">
            <Link className="btn btn-primary" to="/projects">Browse projects</Link>
          </div>
        </section>
      </div>
    </Shell>
  );
}

function EmptyMessages() {
  return (
    <Shell label="Workspace" lang>
      <div className="g-wrap">
        <p className="label">Collaboration</p>
        <h1>Messages</h1>
        <p className="muted g-lede">Keep project conversations and shared files together.</p>
        <div className="g-msg">
          <aside className="g-inbox">
            <h2>Inbox</h2>
            <p className="small">Find a conversation</p>
            <span className="g-search-box">Search by name or project</span>
            <p className="small muted">No conversations</p>
          </aside>
          <section className="g-panel">
            <Pills items={[["No conversations", false]]} />
            <Ico><Doc /></Ico>
            <h2>Start a conversation</h2>
            <p className="muted">Messages from active projects and proposals will appear here. Find a freelancer to get started.</p>
            <div className="g-actions">
              <Link className="btn btn-primary" to="/talent">Find talent</Link>
            </div>
          </section>
        </div>
      </div>
    </Shell>
  );
}

function EmptyNotifications() {
  return (
    <Shell label="Project workspace">
      <div className="g-wrap">
        <h1>Notifications</h1>
        <p className="muted g-lede">View project, payment, and account updates.</p>
        <section className="g-panel">
          <Pills items={[["All activity", true], ["Unread 0", false], ["Projects", false], ["Payments", false]]} />
          <Ico><Doc /></Ico>
          <h2>You’re all caught up</h2>
          <p className="muted">New messages and milestone changes will appear here.</p>
          <div className="g-actions">
            <Link className="btn btn-primary" to="/work/shopify-redesign">Back to workspace</Link>
            <Link className="btn btn-night" to="/settings/notifications">Notification preferences</Link>
          </div>
        </section>
      </div>
    </Shell>
  );
}

function EmptySavedTalent() {
  return (
    <Shell label="Client workspace" lang>
      <div className="g-wrap">
        <p className="label">Your shortlist</p>
        <h1>Saved freelancers</h1>
        <p className="muted g-lede">Keep track of freelancers you want to revisit or compare.</p>
        <div className="g-split">
          <section className="g-panel">
            <Pills items={[["All saved · 0", true], ["Collections · 0", false], ["0 saved", false]]} />
            <Ico><Doc /></Ico>
            <h2>Your shortlist is empty</h2>
            <p className="muted">Save people from search results or profiles. They’ll appear here for comparison and follow-up.</p>
            <div className="g-actions">
              <Link className="btn btn-primary" to="/talent">Find talent</Link>
            </div>
          </section>
          <aside className="g-side">
            <h3>How shortlisting works</h3>
            <div className="g-stat"><strong>Save to a collection</strong><span>Keep candidates grouped by project or skill.</span></div>
            <div className="g-stat"><strong>Compare finalists</strong><span>Compare up to three people side by side.</span></div>
          </aside>
        </div>
      </div>
    </Shell>
  );
}

function EmptySavedProjects() {
  return (
    <Shell label="Freelancer workspace">
      <div className="g-wrap">
        <h1>Saved projects</h1>
        <p className="muted g-lede">Keep promising briefs in one place.</p>
        <section className="g-panel">
          <Pills items={[["All saved 0", true], ["Open 0", false]]} />
          <Ico><Doc /></Ico>
          <h2>No projects saved</h2>
          <p className="muted">Save a project while browsing to come back to its scope, budget, and deadline.</p>
          <div className="g-actions">
            <Link className="btn btn-primary" to="/projects">Browse projects</Link>
          </div>
        </section>
      </div>
    </Shell>
  );
}

function EmptyPortfolio() {
  return (
    <Shell label="Freelancer workspace">
      <div className="g-wrap">
        <h1>Portfolio management</h1>
        <p className="muted g-lede">Add work samples that show how you solve clients’ problems.</p>
        <section className="g-panel">
          <Pills items={[["Published 0", true], ["Drafts 0", false]]} />
          <Ico><Doc /></Ico>
          <h2>Your portfolio is empty</h2>
          <p className="muted">Start with one project. Describe your role, the outcome, and the skills you used.</p>
          <div className="g-actions">
            <Link className="btn btn-primary" to="/freelancer/portfolio/new">Add portfolio project</Link>
            <Link className="btn btn-night" to="/talent/omar">Preview profile</Link>
          </div>
        </section>
      </div>
    </Shell>
  );
}

function Validation() {
  return (
    <Shell label="Client workspace" lang>
      <div className="g-wrap">
        <p className="label">Post a project · Brief details</p>
        <h1>Review two required fields</h1>
        <p className="muted g-lede">Your draft hasn’t been lost. Fix the highlighted fields to continue.</p>
        <div className="g-split">
          <form className="g-panel g-form" onSubmit={(e) => e.preventDefault()}>
            <div className="g-alert">
              <strong>2 fields need attention</strong>
              <span>Add a project title and a description before reviewing your brief.</span>
            </div>
            <label>Project title *
              <input className="control bad" placeholder="Enter a descriptive title" />
              <em>Enter a project title.</em>
            </label>
            <label>Category *
              <select className="control" defaultValue="Web development">
                <option>Web development</option>
              </select>
            </label>
            <label>Description *
              <textarea className="control bad" rows="4" placeholder="Describe the scope and the work you need" />
              <em>Enter a description of at least 30 characters.</em>
            </label>
            <div className="g-actions">
              <button className="btn btn-primary" type="submit">Review brief</button>
              <Link className="btn btn-night" to="/client/projects">Save draft</Link>
            </div>
          </form>
          <aside className="g-side">
            <h3>Draft retained</h3>
            <div className="g-stat">
              <strong>Your category and budget are saved</strong>
              <span>Web development · $500–$1,200.</span>
            </div>
            <div className="g-stat">
              <strong>Tip</strong>
              <span>Use a title that names the outcome, such as “Shopify storefront redesign”.</span>
            </div>
          </aside>
        </div>
      </div>
    </Shell>
  );
}

function FormSuccess() {
  return (
    <Result
      label="Support"
      kicker={<p className="g-kicker ok">Request received</p>}
      title="Your message was sent"
      body="We’ll reply to the email in your request. Keep the reference number for follow-up."
      meta={<Meta title="Request JBX-204" detail="Project files · Awaiting support response" />}
      actions={<>
        <Link className="btn btn-primary" to="/support/JBX-204">View support request</Link>
        <Link className="btn btn-night" to="/help">Return to help center</Link>
      </>}
    />
  );
}

function Registered() {
  return (
    <Result
      label="Account access"
      lang
      kicker={<p className="g-kicker ok">Registration complete</p>}
      title="Your JOBEX account is ready"
      body="Welcome, Samira. Verify the email we sent to samira@example.com before completing your setup."
      meta={<Meta title="Selected role" detail="Client · You’ll be able to post a project after setup." />}
      actions={<>
        <Link className="btn btn-primary" to="/states/verify-pending">Continue to verification</Link>
        <Link className="btn btn-night" to="/sign-in">Back to sign in</Link>
      </>}
    />
  );
}

function ProfileUpdated() {
  return (
    <Result
      label="Freelancer workspace"
      kicker={<p className="g-kicker ok">Profile updated</p>}
      title="Your changes are live"
      body="Clients can now see the new skills, rate, and availability on your public profile."
      meta={<Meta title="Omar Nasser" detail="$70/hr · Shopify, Liquid, React" />}
      actions={<>
        <Link className="btn btn-primary" to="/talent/omar">View public profile</Link>
        <Link className="btn btn-night" to="/freelancer">Back to dashboard</Link>
      </>}
    />
  );
}

function Published() {
  return (
    <Result
      label="Client workspace"
      lang
      kicker={<><p className="g-soft">Published</p><p className="g-kicker ok">Post a project</p></>}
      title="Your project is live"
      body="Freelancers can now find your brief and submit proposals."
      meta={<Meta title="Shopify storefront redesign" detail="Web development · $800–$1,200 · Open for proposals" />}
      actions={<>
        <Link className="btn btn-primary" to="/projects/shopify-redesign">View project</Link>
        <Link className="btn btn-night" to="/client/projects">Go to My Projects</Link>
      </>}
    />
  );
}

function ProposalSent() {
  return (
    <Result
      label="Freelancer workspace"
      lang
      kicker={<><p className="g-soft">Submitted</p><p className="g-kicker ok">Proposal sent</p></>}
      title="Your proposal was submitted"
      body="Samira Saleh at Cedar & Co. can now review your proposal."
      meta={<Meta title="Shopify storefront redesign" detail="Omar Nasser · $1,000 fixed price · 3 weeks" />}
      actions={<>
        <Link className="btn btn-primary" to="/freelancer/proposals">View my proposal</Link>
        <Link className="btn btn-night" to="/projects">Browse more projects</Link>
      </>}
    />
  );
}

function Hired() {
  return (
    <Result
      label="Client workspace"
      kicker={<p className="g-kicker ok">Contract started</p>}
      title="You hired Omar Nasser"
      body="Your first milestone is funded. Use the project workspace to share files and agree on the kickoff."
      meta={<Meta title="Shopify storefront redesign" detail="$1,000 fixed · 3 milestones · $250 funded" />}
      actions={<>
        <Link className="btn btn-primary" to="/work/shopify-redesign">Open project workspace</Link>
        <Link className="btn btn-night" to="/work/shopify-redesign/contract">View contract</Link>
      </>}
    />
  );
}

function Paid() {
  return (
    <Result
      label="Client payments"
      kicker={<p className="g-kicker ok">Payment complete</p>}
      title="$250 payment released"
      body="Omar Nasser has been notified. The receipt is ready to view."
      meta={<Meta title="Audit & structure" detail="Shopify storefront redesign · Paid Jun 12 · Ref. JBX-INV-0241" />}
      actions={<>
        <Link className="btn btn-primary" to="/client/invoices/JBX-INV-0241">View receipt</Link>
        <Link className="btn btn-night" to="/client/payments">Back to payments</Link>
      </>}
    />
  );
}

function PaymentFailed() {
  return (
    <Result
      label="Client payments"
      lang
      tone="bad"
      icon={<Doc />}
      kicker={<><p className="g-soft bad">Payment failed</p><p className="g-kicker bad">Payment not completed</p></>}
      title="We couldn’t process this payment"
      body="Your card was not charged. Confirm your payment details or try another method."
      meta={<Meta title="Shopify storefront redesign" detail="$300.00 USD · Milestone 1 deposit · Still pending" />}
      actions={<>
        <Link className="btn btn-primary" to="/client/payments">Try again</Link>
        <Link className="btn btn-night" to="/settings/payments">Change payment method</Link>
      </>}
      note={<Link to="/contact">Still having trouble? Contact support</Link>}
    />
  );
}

function WithdrawConfirm() {
  return (
    <Result
      label="Freelancer earnings"
      icon={<Doc />}
      kicker={<p className="g-kicker">Withdrawal requested</p>}
      title="$250 withdrawal requested"
      body="Track it in Earnings. We’ll notify you when the transfer is complete."
      meta={<Meta title="Bank transfer · ending 1082" detail="Jun 16 · Estimated arrival in 2–3 business days" />}
      actions={<>
        <Link className="btn btn-primary" to="/freelancer/earnings">View transaction</Link>
        <Link className="btn btn-night" to="/freelancer/earnings">Back to earnings</Link>
      </>}
    />
  );
}

function UploadProgress() {
  return (
    <Shell label="Project workspace">
      <div className="g-wrap">
        <h1>Shared files</h1>
        <p className="muted g-lede">You can keep working while the upload runs.</p>
        <section className="g-panel">
          <div className="g-file">
            <Ico><Doc /></Ico>
            <strong>Collection templates v2.pdf</strong>
            <span>65%</span>
          </div>
          <div className="g-progress" aria-hidden="true"><i style={{ width: "65%" }} /></div>
          <p className="small muted">1.2 MB of 1.8 MB · Uploading to Theme files</p>
          <div className="g-actions">
            <Link className="btn btn-primary" to="/work/shopify-redesign/files">Cancel upload</Link>
          </div>
        </section>
      </div>
    </Shell>
  );
}

function UploadFailed() {
  return (
    <Result
      label="Project workspace"
      tone="bad"
      icon={<Doc />}
      kicker={<p className="g-kicker bad">Upload interrupted</p>}
      title="This file couldn’t be uploaded"
      body="Check the connection, then retry. The file has not been added to the project."
      meta={<Meta title="Collection templates v2.pdf" detail="1.8 MB · Theme files" />}
      actions={<>
        <Link className="btn btn-primary" to="/states/upload">Retry upload</Link>
        <Link className="btn btn-night" to="/work/shopify-redesign/files">Remove from queue</Link>
      </>}
    />
  );
}

function DeleteConfirm() {
  return (
    <Result
      label="Freelancer workspace"
      lang
      above="Portfolio management / Cedar checkout concept"
      tone="bad"
      icon={<Doc />}
      kicker={<><p className="g-soft bad">Confirm deletion</p><p className="g-kicker bad">Permanent action</p></>}
      title="Delete this portfolio project?"
      body={'“Cedar checkout concept” will be removed from your public profile. This can’t be undone.'}
      actions={<>
        <Link className="btn btn-night" to="/freelancer/portfolio">Cancel</Link>
        <Link className="btn btn-danger" to="/states/empty-portfolio">Delete project</Link>
      </>}
    />
  );
}

function Unsaved() {
  return (
    <Result
      label="Client workspace"
      tone="bad"
      icon={<Doc />}
      kicker={<p className="g-kicker">Unsaved changes</p>}
      title="Leave without saving?"
      body="The changes you made to the project description won’t appear in the draft unless you save them."
      meta={<Meta title="Shopify storefront redesign" detail="Post a project · Description" />}
      actions={<>
        <Link className="btn btn-night" to="/client/post">Keep editing</Link>
        <Link className="btn btn-danger" to="/client">Discard changes</Link>
      </>}
    />
  );
}

function Session() {
  return (
    <Result
      label="Account access"
      icon={<Doc />}
      kicker={<p className="g-kicker">Sign-in required</p>}
      title="Your session expired"
      body="To protect your account, sign in again. We’ll take you back to the page you were using."
      actions={<>
        <Link className="btn btn-primary" to="/sign-in">Sign in again</Link>
        <Link className="btn btn-night" to="/">Return to homepage</Link>
      </>}
    />
  );
}

function VerifyPending() {
  return (
    <Shell label="Account access" lang>
      <article className="g-result g-form">
        <Ico><Doc /></Ico>
        <p className="g-soft">Verification pending</p>
        <p className="g-kicker">Verify your account</p>
        <h1>Check your inbox</h1>
        <p className="muted">Enter the 6-digit code sent to samira@example.com to verify your email.</p>
        <form onSubmit={(e) => e.preventDefault()}>
          <label>Verification code *
            <input className="control" defaultValue="000000" />
          </label>
          <p className="small muted">The code expires in 10 minutes.</p>
          <div className="g-actions">
            <Link className="btn btn-primary" to="/states/verify-success">Verify email</Link>
            <button className="btn btn-night" type="button">Resend code</button>
          </div>
          <p className="g-note"><Link to="/settings">Wrong address? Change email</Link></p>
        </form>
      </article>
    </Shell>
  );
}

function VerifySuccess() {
  return (
    <Result
      label="Account access"
      kicker={<p className="g-kicker ok">Verification complete</p>}
      title="Your account is verified"
      body="You can continue setup. Your verification status is also available in Settings."
      meta={<Meta title="Email verified" detail="samira@cedar.example" />}
      actions={<>
        <Link className="btn btn-primary" to="/welcome">Continue setup</Link>
        <Link className="btn btn-night" to="/settings">View account settings</Link>
      </>}
    />
  );
}

function Denied() {
  return (
    <Result
      label="Project workspace"
      tone="bad"
      icon={<Doc />}
      kicker={<p className="g-kicker bad">Access restricted</p>}
      title="You don’t have access to this project"
      body="Only invited project participants can open this workspace. Check that you’re signed in to the right account."
      actions={<>
        <Link className="btn btn-primary" to="/sign-in">Switch account</Link>
        <Link className="btn btn-night" to="/client">Back to workspace</Link>
      </>}
    />
  );
}

function Offline() {
  return (
    <Result
      label="Project workspace"
      tone="bad"
      icon={<Doc />}
      kicker={<p className="g-kicker bad">Offline</p>}
      title="Connection lost"
      body="Check your internet connection and retry. Don’t resubmit a payment until its status has refreshed."
      actions={<>
        <Link className="btn btn-primary" to="/states/offline">Retry connection</Link>
        <Link className="btn btn-night" to="/work/shopify-redesign">Back to workspace</Link>
      </>}
    />
  );
}

function SystemError() {
  return (
    <Result
      label="Support"
      tone="bad"
      icon={<Doc />}
      kicker={<p className="g-kicker bad">Something went wrong</p>}
      title="JOBEX couldn’t load this page"
      body="Try again. If the issue persists, share the reference below with Support."
      meta={<Meta title="Error reference" detail="JBX-ERR-402 · No changes were made" />}
      actions={<>
        <Link className="btn btn-primary" to="/">Try again</Link>
        <Link className="btn btn-night" to="/contact">Contact support</Link>
      </>}
    />
  );
}

function NotFound() {
  return (
    <Shell label="Marketplace" lang>
      <article className="g-missing">
        <p className="g-404">404</p>
        <h1>This page isn’t available</h1>
        <p>The link may be outdated or the page may have moved. You can return to JOBEX or look for open projects.</p>
        <div className="g-actions">
          <Link className="btn btn-primary" to="/">Back to homepage</Link>
          <Link className="btn btn-ghost" to="/projects">Browse projects</Link>
        </div>
      </article>
    </Shell>
  );
}

function Maintenance() {
  return (
    <Result
      label="Marketplace"
      icon={<Doc />}
      kicker={<p className="g-kicker">Scheduled maintenance</p>}
      title="JOBEX is temporarily unavailable"
      body="We’re completing routine maintenance. Check the status page for updates or try again later."
      meta={<Meta title="Planned maintenance window" detail="Jun 30 · 02:00–03:00 UTC" />}
      actions={<>
        <Link className="btn btn-primary" to="/help">Check service status</Link>
        <Link className="btn btn-night" to="/help">Help center</Link>
      </>}
    />
  );
}

const screens = {
  "empty-search": EmptySearch,
  "empty-client": EmptyClient,
  "empty-freelancer": EmptyFreelancer,
  "empty-projects": EmptyProjects,
  "empty-proposals": EmptyProposals,
  "empty-messages": EmptyMessages,
  "empty-notifications": EmptyNotifications,
  "empty-saved-freelancers": EmptySavedTalent,
  "empty-saved-projects": EmptySavedProjects,
  "empty-portfolio": EmptyPortfolio,
  loading: LoadingHome,
  "loading-home": LoadingHome,
  "loading-talent": LoadingTalent,
  "loading-projects": LoadingProjects,
  "loading-dashboard": LoadingDashboard,
  validation: Validation,
  success: FormSuccess,
  registered: Registered,
  "profile-updated": ProfileUpdated,
  published: Published,
  "proposal-sent": ProposalSent,
  hired: Hired,
  paid: Paid,
  "payment-failed": PaymentFailed,
  "withdraw-confirm": WithdrawConfirm,
  upload: UploadProgress,
  "upload-failed": UploadFailed,
  delete: DeleteConfirm,
  unsaved: Unsaved,
  session: Session,
  "verify-pending": VerifyPending,
  "verify-success": VerifySuccess,
  denied: Denied,
  offline: Offline,
  error: SystemError,
  "not-found": NotFound,
  maintenance: Maintenance
};

export function StateRoute() {
  const { code } = useParams();
  const Screen = screens[code] || NotFound;
  return <Screen />;
}
