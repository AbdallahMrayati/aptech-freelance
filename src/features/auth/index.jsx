import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest, saveSession } from "../../api";
import { Logo, useJobex } from "../../shared/ui";

const STEPS = [
  { n: "01", label: "Personal information" },
  { n: "02", label: "Specialization" },
  { n: "03", label: "Skills" },
  { n: "04", label: "Experience" },
  { n: "05", label: "Hourly rate" },
  { n: "06", label: "Portfolio" },
  { n: "07", label: "Availability" },
  { n: "08", label: "Profile preview" }
];

function roleOf() {
  return sessionStorage.getItem("jobex-role") || "client";
}

function Gate({ action, children }) {
  return (
    <div className="gate">
      <header className="gate-bar">
        <div className="gate-bar-inner">
          <div className="gate-brand">
            <Logo />
            <Link to="/">Marketplace</Link>
          </div>
          {action}
        </div>
      </header>
      <main className="gate-main">{children}</main>
      <footer className="gate-foot">
        <div className="gate-foot-inner">
          <span>© JOBEX</span>
          <nav>
            <Link to="/help">Help center</Link>
            <Link to="/terms">Terms</Link>
            <Link to="/privacy">Privacy</Link>
            <span>English</span>
          </nav>
        </div>
      </footer>
    </div>
  );
}

function Pitch({ title, text }) {
  return (
    <aside className="pitch">
      <Logo />
      <h1>{title}</h1>
      <p>{text}</p>
      <p className="pitch-foot">JOBEX / ACCOUNT ACCESS</p>
    </aside>
  );
}

function HeaderButton({ to, children }) {
  return <Link className="gate-btn" to={to}>{children}</Link>;
}

export function SignIn() {
  const nav = useNavigate();
  const { signIn } = useJobex();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    const data = new FormData(e.target);
    const email = String(data.get("email") || "");
    const password = String(data.get("password") || "");
    setError("");
    setBusy(true);
    try {
      const session = await apiRequest("login", { method: "POST", body: { email, password } });
      const user = saveSession(session);
      signIn(user);
      nav(user.role === "freelancer" ? "/freelancer" : "/client");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Gate action={<HeaderButton to="/create-account">Create an account</HeaderButton>}>
      <div className="gate-split">
        <Pitch
          title="Your next project starts here."
          text="A workspace for finding the right people, working in milestones, and moving forward with confidence."
        />
        <form className="sheet" onSubmit={submit}>
          <p className="eyebrow">Account access</p>
          <h1>Sign in to JOBEX</h1>
          <p className="lede">Pick up where you left off in your workspace.</p>
          <label className="field"><span>Email address</span><input className="control" name="email" type="email" defaultValue="samira@cedar.example" required /></label>
          <label className="field"><span>Password</span><input className="control" name="password" type="password" defaultValue="JobexDemo2026!" required /></label>
          <div className="check-row">
            <label className="check"><input type="checkbox" name="remember" /> Remember me</label>
            <Link to="/forgot-password">Forgot password?</Link>
          </div>
          {error ? <p className="field-error">{error}</p> : null}
          <button className="btn btn-primary btn-block" type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
          <p className="fine">New to JOBEX? <Link to="/create-account">Create an account</Link></p>
        </form>
      </div>
    </Gate>
  );
}

export function CreateAccount() {
  const nav = useNavigate();
  const { signIn } = useJobex();
  const [role, setRole] = useState("client");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    const data = new FormData(e.target);
    setError("");
    setBusy(true);
    try {
      const session = await apiRequest("register", {
        method: "POST",
        body: {
          name: `${data.get("first")} ${data.get("last")}`.trim(),
          email: data.get("email"),
          password: data.get("password"),
          role
        }
      });
      const user = saveSession(session);
      signIn(user);
      nav(user.role === "freelancer" ? "/onboarding/freelancer/1" : "/onboarding/client");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Gate action={<HeaderButton to="/sign-in">Sign in</HeaderButton>}>
      <div className="gate-split">
        <Pitch
          title="Good work starts with the right match."
          text="Set up as a client or freelancer. You can choose a different path as your work evolves."
        />
        <form className="sheet" onSubmit={submit}>
          <p className="eyebrow">New account</p>
          <h1>Create your JOBEX account</h1>
          <p className="lede">Choose the workspace you want to start with.</p>
          <div className="role-cards">
            <button type="button" className={role === "client" ? "role-card on" : "role-card"} onClick={() => setRole("client")}>
              <strong><i className="dot-radio" /> Client</strong>
              <span>Hire independent professionals.</span>
            </button>
            <button type="button" className={role === "freelancer" ? "role-card on" : "role-card"} onClick={() => setRole("freelancer")}>
              <strong><i className="dot-radio" /> Freelancer</strong>
              <span>Find projects and offer services.</span>
            </button>
          </div>
          <div className="pair">
            <label className="field"><span>First name</span><input className="control" name="first" defaultValue="Samira" required /></label>
            <label className="field"><span>Last name</span><input className="control" name="last" defaultValue="Saleh" required /></label>
          </div>
          <label className="field"><span>Email address</span><input className="control" name="email" type="email" defaultValue="samira@cedar.example" required /></label>
          <label className="field"><span>Password</span><input className="control" name="password" type="password" minLength={12} placeholder="Create a password" required /></label>
          <p className="hint">Use at least 12 characters.</p>
          <label className="check"><input type="checkbox" required /> I agree to the <Link to="/terms">Terms of Service</Link> and <Link to="/privacy">Privacy Policy</Link>.</label>
          {error ? <p className="field-error">{error}</p> : null}
          <button className="btn btn-primary btn-block" type="submit" disabled={busy}>{busy ? "Creating account…" : "Create account"}</button>
          <p className="fine">Already registered? <Link to="/sign-in">Sign in</Link></p>
        </form>
      </div>
    </Gate>
  );
}

export function VerifyEmail() {
  const nav = useNavigate();
  const account = JSON.parse(sessionStorage.getItem("jobex-account") || "null");
  const email = account?.email || "samira@cedar.example";
  const next = roleOf() === "freelancer" ? "/onboarding/freelancer/1" : "/onboarding/client";
  const after = roleOf() === "freelancer"
    ? "Email verified. Continue to your freelancer profile setup."
    : "Email verified. Continue to your client account setup.";
  return (
    <Gate action={<HeaderButton to="/sign-in">Sign in</HeaderButton>}>
      <div className="gate-split">
        <Pitch
          title="Keep your account yours."
          text="A quick email check protects your access to your projects, messages, and payments."
        />
        <form className="sheet" onSubmit={(e) => { e.preventDefault(); nav(next); }}>
          <p className="eyebrow">Account security</p>
          <h1>Verify your email</h1>
          <p className="lede">Enter the six-digit code sent to {email}. The code expires after 10 minutes.</p>
          <label className="field">
            <span>Verification code</span>
            <span className="code-row">
              {["c1", "c2", "c3", "c4", "c5", "c6"].map((name) => (
                <input key={name} name={name} className="code" inputMode="numeric" maxLength={1} defaultValue="0" aria-label="Digit" />
              ))}
            </span>
          </label>
          <button className="btn btn-primary btn-block" type="submit">Verify email</button>
          <div className="check-row">
            <button className="text-btn" type="button">Resend code</button>
            <Link to="/create-account">Change email address</Link>
          </div>
          <div className="note">
            <strong>After successful verification</strong>
            <p>{after}</p>
          </div>
        </form>
      </div>
    </Gate>
  );
}

export function Forgot() {
  return (
    <Gate action={<HeaderButton to="/sign-in">Sign in</HeaderButton>}>
      <div className="gate-split">
        <Pitch
          title="A fresh start for your account."
          text="Recover access securely using the email address associated with your JOBEX account."
        />
        <form className="sheet" onSubmit={(e) => e.preventDefault()}>
          <p className="eyebrow">Account recovery</p>
          <h1>Forgot your password?</h1>
          <p className="lede">Enter the email address associated with your JOBEX account.</p>
          <label className="field"><span>Email address</span><input className="control" type="email" defaultValue="samira@cedar.example" required /></label>
          <button className="btn btn-primary btn-block" type="submit">Send recovery link</button>
          <div className="note">
            <strong>Check your inbox after sending</strong>
            <p>If an account matches this address, you’ll receive a reset link. Check your spam folder before requesting another link.</p>
          </div>
          <Link to="/sign-in">Back to sign in</Link>
        </form>
      </div>
    </Gate>
  );
}

export function Reset() {
  const nav = useNavigate();
  return (
    <Gate action={<HeaderButton to="/sign-in">Sign in</HeaderButton>}>
      <div className="gate-split">
        <Pitch
          title="Make your next sign-in secure."
          text="Choose a unique passphrase you do not use elsewhere."
        />
        <form className="sheet" onSubmit={(e) => { e.preventDefault(); nav("/sign-in"); }}>
          <p className="eyebrow">Account recovery</p>
          <h1>Set a new password</h1>
          <p className="lede">Choose a password you haven’t used on JOBEX.</p>
          <label className="field"><span>New password</span><input className="control" type="password" minLength={12} defaultValue="cedaraccess12" required /></label>
          <p className="ok">✓ At least 12 characters</p>
          <label className="field"><span>Confirm new password</span><input className="control" type="password" minLength={12} defaultValue="cedaraccess12" required /></label>
          <p className="ok">✓ Passwords match</p>
          <button className="btn btn-primary btn-block" type="submit">Update password</button>
          <div className="note">
            <strong>After a successful reset</strong>
            <p>Password updated. Use your new password the next time you sign in.</p>
          </div>
        </form>
      </div>
    </Gate>
  );
}

export function ClientOnboarding() {
  const nav = useNavigate();
  function submit(e) {
    e.preventDefault();
    nav("/welcome");
  }
  return (
    <Gate action={<HeaderButton to="/">Save & exit</HeaderButton>}>
      <form className="sheet center-sheet" onSubmit={submit}>
        <p className="eyebrow">Client onboarding · 1 of 1</p>
        <h1>Set up your client account</h1>
        <p className="lede">Tell JOBEX who you are and what you’re hiring for. You can update your answers later.</p>
        <h2>Personal information</h2>
        <div className="pair">
          <label className="field"><span>Full name</span><input className="control" name="name" defaultValue="Samira Saleh" required /></label>
          <label className="field"><span>Role</span><input className="control" defaultValue="E-commerce lead" required /></label>
        </div>
        <h2>Company details</h2>
        <div className="pair">
          <label className="field"><span>Hiring as</span>
            <select className="control" defaultValue="Company"><option>Company</option><option>Individual</option></select>
          </label>
          <label className="field"><span>Company name</span><input className="control" defaultValue="Cedar & Co." required /></label>
        </div>
        <h2>Hiring needs</h2>
        <label className="field"><span>What do you need help with?</span><input className="control" defaultValue="E-commerce development · Shopify" required /></label>
        <label className="field"><span>Hiring timeline</span>
          <select className="control" defaultValue="Within the next month">
            <option>Within the next month</option>
            <option>This week</option>
            <option>In 2–3 months</option>
          </select>
        </label>
        <div className="form-end">
          <p className="hint">Your account is ready after this step.</p>
          <button className="btn btn-primary" type="submit">Complete client setup</button>
        </div>
      </form>
    </Gate>
  );
}

function Stepper({ index }) {
  return (
    <aside className="stepper">
      <p className="eyebrow light">Step {index} of 8</p>
      <h2>Profile setup</h2>
      <div className="dash" aria-hidden="true"><i style={{ width: `${(index / 8) * 100}%` }} /></div>
      <ol>
        {STEPS.map((step, i) => {
          const n = i + 1;
          if (n === index) return <li key={step.n} className="on">{step.n} {step.label}</li>;
          if (n < index) return <li key={step.n}><Link to={`/onboarding/freelancer/${n}`}>✓ {step.label}</Link></li>;
          return <li key={step.n}><Link to={`/onboarding/freelancer/${n}`}>{step.n} {step.label}</Link></li>;
        })}
      </ol>
    </aside>
  );
}

function OnboardShell({ index, children, onSubmit }) {
  return (
    <Gate action={<HeaderButton to="/">Save & exit</HeaderButton>}>
      <form className="setup" onSubmit={onSubmit}>
        <Stepper index={index} />
        <div className="sheet">{children}</div>
      </form>
    </Gate>
  );
}

function Why({ text }) {
  return <div className="note"><strong>Why this matters</strong><p>{text}</p></div>;
}

function StepNav({ back, next, skip, submit }) {
  return (
    <div className="step-nav">
      {back ? <Link className="btn btn-dark" to={back}>Back</Link> : <span />}
      <span className="step-nav-end">
        {skip ? <Link className="btn btn-dark" to={skip}>Skip for now</Link> : null}
        <button className="btn btn-primary" type="submit">{submit || "Continue"}</button>
      </span>
    </div>
  );
}

export function FreelancerOnboarding() {
  const { step = "1" } = useParams();
  const index = Math.min(8, Math.max(1, Number(step) || 1));
  const nav = useNavigate();
  const next = index === 8 ? "/welcome" : `/onboarding/freelancer/${index + 1}`;
  function submit(e) {
    e.preventDefault();
    nav(next);
  }
  return (
    <OnboardShell index={index} onSubmit={submit}>
      {index === 1 && (
        <>
          <p className="eyebrow">Freelancer onboarding</p>
          <h1>Add your personal information</h1>
          <p className="lede">Use the name you want clients to see. Your contact email stays private.</p>
          <div className="pair">
            <label className="field"><span>First name</span><input className="control" defaultValue="Omar" required /></label>
            <label className="field"><span>Last name</span><input className="control" defaultValue="Nasser" required /></label>
          </div>
          <label className="field"><span>Public display name</span><input className="control" defaultValue="Omar Nasser" required /></label>
          <div className="pair">
            <label className="field"><span>Location</span>
              <select className="control" defaultValue="Amman, Jordan"><option>Amman, Jordan</option><option>Dubai, UAE</option><option>Remote</option></select>
            </label>
            <label className="field"><span>Contact email</span><input className="control" type="email" defaultValue="omar@studio.example" required /></label>
          </div>
          <Why text="Clients will see your display name and location, not your private contact details." />
          <div className="step-nav">
            <Link className="btn btn-dark" to="/create-account">Back to role selection</Link>
            <button className="btn btn-primary" type="submit">Continue</button>
          </div>
        </>
      )}
      {index === 2 && (
        <>
          <p className="eyebrow">Freelancer onboarding</p>
          <h1>Choose your specialization</h1>
          <p className="lede">Show up in the right searches with a clear professional title and one primary service category.</p>
          <label className="field"><span>Professional title</span><input className="control" defaultValue="Full-stack developer" required /></label>
          <div className="pair">
            <label className="field"><span>Service category</span>
              <select className="control" defaultValue="Web development"><option>Web development</option><option>Product design</option><option>Writing & translation</option></select>
            </label>
            <label className="field"><span>Specialization</span>
              <select className="control" defaultValue="Shopify and e-commerce"><option>Shopify and e-commerce</option><option>Web applications</option><option>Content sites</option></select>
            </label>
          </div>
          <label className="field"><span>Profile introduction</span>
            <textarea className="control" defaultValue="I build Shopify storefronts and web applications with a focus on performance and accessible checkout." />
          </label>
          <Why text="A focused headline helps clients understand the kind of brief you can take on." />
          <StepNav back="/onboarding/freelancer/1" />
        </>
      )}
      {index === 3 && (
        <>
          <p className="eyebrow">Freelancer onboarding</p>
          <h1>Add the skills you use</h1>
          <p className="lede">Choose up to ten searchable skills. Lead with the skills you want to be hired for.</p>
          <label className="field"><span>Search skills</span>
            <input className="control" placeholder="Search or add a skill" />
          </label>
          <div className="chips">
            {["Shopify", "Liquid", "React", "Node.js", "JavaScript", "Checkout QA"].map((skill) => <span className="chip" key={skill}>{skill} ×</span>)}
          </div>
          <p className="hint">6 of 10 skills added</p>
          <Why text="Skills help JOBEX match you with projects such as Shopify storefront redesign." />
          <StepNav back="/onboarding/freelancer/2" />
        </>
      )}
      {index === 4 && (
        <>
          <p className="eyebrow">Freelancer onboarding</p>
          <h1>Show your professional experience</h1>
          <p className="lede">Add a role or recent client project that illustrates the kind of work you can do.</p>
          <label className="field"><span>Role</span><input className="control" defaultValue="Full-stack developer" required /></label>
          <label className="field"><span>Organization</span><input className="control" defaultValue="Northline Studio" required /></label>
          <div className="pair">
            <label className="field"><span>Period</span><input className="control" defaultValue="2021–present" required /></label>
            <label className="field"><span>Relevant experience</span><input className="control" defaultValue="7 years" required /></label>
          </div>
          <label className="field"><span>Responsibilities</span>
            <textarea className="control" defaultValue="Built and maintained e-commerce sites, including product discovery and mobile checkout improvements." />
          </label>
          <button className="btn btn-dark" type="button">Add another role</button>
          <Why text="Specific outcomes make it easier for clients to assess your experience." />
          <StepNav back="/onboarding/freelancer/3" />
        </>
      )}
      {index === 5 && (
        <>
          <p className="eyebrow">Freelancer onboarding</p>
          <h1>Set your hourly rate</h1>
          <p className="lede">Set a public starting rate. You can propose a different price for a specific brief.</p>
          <div className="pair">
            <label className="field"><span>Hourly rate</span><input className="control" defaultValue="$70.00" required /></label>
            <label className="field"><span>Currency</span>
              <select className="control" defaultValue="USD"><option>USD</option><option>EUR</option><option>AED</option></select>
            </label>
          </div>
          <div className="note">
            <strong>Public display</strong>
            <p>$70/hour · Fixed-price bids can be priced independently.</p>
          </div>
          <Why text="Clients see this rate in search. A fixed-price proposal can still use milestone pricing." />
          <StepNav back="/onboarding/freelancer/4" />
        </>
      )}
      {index === 6 && (
        <>
          <p className="eyebrow">Freelancer onboarding</p>
          <h1>Add a portfolio project</h1>
          <p className="lede">Include a relevant sample and describe exactly what you contributed.</p>
          <label className="field"><span>Project title</span><input className="control" defaultValue="Northline Shopify rebuild" /></label>
          <label className="field"><span>Your contribution</span>
            <textarea className="control" defaultValue="Rebuilt product templates, improved collections, and tested the checkout on mobile." />
          </label>
          <div className="note">
            <p className="eyebrow">Portfolio media</p>
            <p>Drop an image or browse to add a screenshot. JPG, PNG, or PDF.</p>
            <button className="btn btn-dark" type="button">Choose media</button>
          </div>
          <Why text="Use work you have permission to share. A portfolio sample is optional for now." />
          <StepNav back="/onboarding/freelancer/5" skip="/onboarding/freelancer/7" />
        </>
      )}
      {index === 7 && (
        <>
          <p className="eyebrow">Freelancer onboarding</p>
          <h1>Tell clients when you’re available</h1>
          <p className="lede">Set your next start date and weekly capacity so clients can plan realistically.</p>
          <div className="pair">
            <label className="field"><span>Weekly availability</span>
              <select className="control" defaultValue="Up to 20 hours/week">
                <option>Up to 20 hours/week</option>
                <option>Up to 10 hours/week</option>
                <option>30+ hours/week</option>
              </select>
            </label>
            <label className="field"><span>Available from</span><input className="control" defaultValue="Jun 8" required /></label>
          </div>
          <label className="field"><span>Preferred engagement</span>
            <select className="control" defaultValue="Fixed-price or hourly"><option>Fixed-price or hourly</option><option>Fixed price</option><option>Hourly</option></select>
          </label>
          <label className="field"><span>Time zone</span>
            <select className="control" defaultValue="Asia/Amman (UTC+03:00)"><option>Asia/Amman (UTC+03:00)</option><option>Asia/Dubai (UTC+04:00)</option><option>UTC</option></select>
          </label>
          <Why text="JOBEX uses this information to surface projects that fit your schedule." />
          <StepNav back="/onboarding/freelancer/6" />
        </>
      )}
      {index === 8 && (
        <>
          <p className="eyebrow">Freelancer onboarding</p>
          <h1>Review your public profile</h1>
          <p className="lede">Check how clients will see your profile before you publish it.</p>
          <div className="note preview-card">
            <h2>Omar Nasser</h2>
            <p>Full-stack developer · Amman, Jordan · Available Jun 8</p>
            <p>$70/hour · Up to 20 hours/week</p>
            <p>Shopify, Liquid, React, Node.js, JavaScript, checkout QA</p>
            <hr />
            <p><strong>Portfolio: Northline Shopify rebuild</strong></p>
            <p>Profile details complete. Review your portfolio sample before publishing.</p>
          </div>
          <Link className="btn btn-dark" to="/onboarding/freelancer/1">Edit profile details</Link>
          <Why text="You can return to any step to edit it. Private contact and account details aren’t shown here." />
          <StepNav back="/onboarding/freelancer/7" submit="Publish profile" />
        </>
      )}
    </OnboardShell>
  );
}

export function Welcome() {
  const { user } = useJobex();
  return (
    <Gate action={<HeaderButton to="/help">Help center</HeaderButton>}>
      <section className="sheet center-sheet welcome-sheet">
        <p className="ok pill-ok">✓ Email verified</p>
        <p className="eyebrow">Account created</p>
        <h1>Welcome to JOBEX</h1>
        <p className="lede">Your email is verified and your account is ready to use.</p>
        <div className="welcome-grid">
          <article className="note">
            <h2>For clients</h2>
            <p>Your Cedar & Co. profile is ready. Post your first brief or shortlist Shopify talent.</p>
            {user?.role === "client" ? <Link className="btn btn-primary" to="/client">Open client dashboard</Link> : null}
          </article>
          <article className="note">
            <h2>For freelancers</h2>
            <p>Your profile is complete. Browse projects that match your skills and availability.</p>
            {user?.role === "freelancer" ? <Link className="btn btn-primary" to="/freelancer">Open freelancer dashboard</Link> : null}
          </article>
        </div>
      </section>
    </Gate>
  );
}
