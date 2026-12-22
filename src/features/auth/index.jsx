import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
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
  const location = useLocation();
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
      const fallback = user.role === "freelancer" ? "/freelancer" : "/client";
      const requested = location.state?.from;
      const allowed = typeof requested === "string" && (
        requested.startsWith("/settings") ||
        requested.startsWith("/work/") ||
        requested.startsWith("/notifications") ||
        requested.startsWith("/resolution") ||
        requested.startsWith("/support") ||
        (user.role === "client" && requested.startsWith("/client")) ||
        (user.role === "freelancer" && requested.startsWith("/freelancer"))
      );
      nav(allowed ? requested : fallback);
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
          <label className="field"><span>Email address</span><input className="control" name="email" type="email" required /></label>
          <label className="field"><span>Password</span><input className="control" name="password" type="password" required /></label>
          <p className="hint">Demo client: samira@cedar.example · Demo freelancer: omar@jobex.example · Password: JobexDemo2026!</p>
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
            <label className="field"><span>First name</span><input className="control" name="first" required /></label>
            <label className="field"><span>Last name</span><input className="control" name="last" required /></label>
          </div>
          <label className="field"><span>Email address</span><input className="control" name="email" type="email" required /></label>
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
  const email = account?.email || "your email address";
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
          <label className="field"><span>Email address</span><input className="control" type="email" required /></label>
          <p className="hint">Password recovery email is not configured. Sign in and change your password from account settings.</p>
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
          <label className="field"><span>New password</span><input className="control" type="password" minLength={12} required /></label>
          <p className="ok">✓ At least 12 characters</p>
          <label className="field"><span>Confirm new password</span><input className="control" type="password" minLength={12} required /></label>
          <p className="hint">Use Change password in account settings after signing in. Email reset is not configured.</p>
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
  const { user } = useJobex();
  const [profile, setProfile] = useState({ name: "", company: "", description: "" });
  const [error, setError] = useState("");
  useEffect(() => { apiRequest("profile").then(({ data }) => setProfile({ name: data.name || user?.name || "", company: data.company || "", description: data.description || "" })).catch((requestError) => setError(requestError.message)); }, [user]);
  async function submit(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    try {
      await apiRequest("profile", { method: "POST", body: { name: form.get("name"), company: form.get("company"), description: form.get("needs") } });
      nav("/welcome");
    } catch (requestError) { setError(requestError.message); }
  }
  return (
    <Gate action={<HeaderButton to="/">Save & exit</HeaderButton>}>
      <form className="sheet center-sheet" onSubmit={submit}>
        <p className="eyebrow">Client onboarding · 1 of 1</p>
        <h1>Set up your client account</h1>
        <p className="lede">Tell JOBEX who you are and what you’re hiring for. You can update your answers later.</p>
        <h2>Personal information</h2>
        <div className="pair">
          <label className="field"><span>Full name</span><input className="control" name="name" value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} required /></label>
          <label className="field"><span>Role</span><input className="control" name="role" placeholder="Your role" /></label>
        </div>
        <h2>Company details</h2>
        <div className="pair">
          <label className="field"><span>Hiring as</span>
            <select className="control" defaultValue="Company"><option>Company</option><option>Individual</option></select>
          </label>
          <label className="field"><span>Company name</span><input className="control" name="company" value={profile.company} onChange={(event) => setProfile({ ...profile, company: event.target.value })} required /></label>
        </div>
        <h2>Hiring needs</h2>
        <label className="field"><span>What do you need help with?</span><input className="control" name="needs" value={profile.description} onChange={(event) => setProfile({ ...profile, description: event.target.value })} required /></label>
        <label className="field"><span>Hiring timeline</span>
          <select className="control" defaultValue="Within the next month">
            <option>Within the next month</option>
            <option>This week</option>
            <option>In 2–3 months</option>
          </select>
        </label>
        {error ? <p className="field-error" role="alert">{error}</p> : null}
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
  const { user } = useJobex();
  const next = index === 8 ? "/welcome" : `/onboarding/freelancer/${index + 1}`;
  const [profile, setProfile] = useState({ name: "", title: "", bio: "", rate: "", city: "", availability: "available", skills: [] });
  const [skillDraft, setSkillDraft] = useState("");
  const [portfolio, setPortfolio] = useState({ title: "", description: "" });
  const [error, setError] = useState("");
  useEffect(() => {
    apiRequest("profile").then(({ data }) => setProfile({
      name: data.name || user?.name || "",
      title: data.title || "",
      bio: data.bio || "",
      rate: data.rate ?? "",
      city: data.city || "",
      availability: data.availability || "available",
      skills: data.skills || []
    })).catch((requestError) => setError(requestError.message));
  }, [user]);
  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      await apiRequest("profile", { method: "POST", body: profile });
      if (index === 6 && portfolio.title.trim()) {
        await apiRequest("portfolio", { method: "POST", body: { title: portfolio.title, description: portfolio.description } });
      }
      nav(next);
    } catch (requestError) { setError(requestError.message); }
  }
  return (
    <OnboardShell index={index} onSubmit={submit}>
      {error ? <p className="field-error" role="alert">{error}</p> : null}
      {index === 1 && (
        <>
          <p className="eyebrow">Freelancer onboarding</p>
          <h1>Add your personal information</h1>
          <p className="lede">Use the name you want clients to see. Your contact email stays private.</p>
          <label className="field"><span>Public display name</span><input className="control" value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} required /></label>
          <label className="field"><span>Location</span><input className="control" value={profile.city} onChange={(event) => setProfile({ ...profile, city: event.target.value })} /></label>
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
          <label className="field"><span>Professional title</span><input className="control" value={profile.title} onChange={(event) => setProfile({ ...profile, title: event.target.value })} required /></label>
          <label className="field"><span>Profile introduction</span><textarea className="control" value={profile.bio} onChange={(event) => setProfile({ ...profile, bio: event.target.value })} /></label>
          <Why text="A focused headline helps clients understand the kind of brief you can take on." />
          <StepNav back="/onboarding/freelancer/1" />
        </>
      )}
      {index === 3 && (
        <>
          <p className="eyebrow">Freelancer onboarding</p>
          <h1>Add the skills you use</h1>
          <div className="row"><input className="control" value={skillDraft} onChange={(event) => setSkillDraft(event.target.value)} placeholder="Add a skill saved in the catalog" /><button className="btn btn-dark" type="button" onClick={() => { const skill = skillDraft.trim(); if (skill && !profile.skills.includes(skill)) setProfile({ ...profile, skills: [...profile.skills, skill] }); setSkillDraft(""); }}>Add</button></div>
          <div className="chips">{profile.skills.map((skill) => <button className="chip" key={skill} type="button" onClick={() => setProfile({ ...profile, skills: profile.skills.filter((item) => item !== skill) })}>{skill} ×</button>)}</div>
          <Why text="Skills help JOBEX match you with open projects." />
          <StepNav back="/onboarding/freelancer/2" />
        </>
      )}
      {index === 4 && (
        <>
          <p className="eyebrow">Freelancer onboarding</p>
          <h1>Show your professional experience</h1>
          <label className="field"><span>Experience summary</span><textarea className="control" value={profile.bio} onChange={(event) => setProfile({ ...profile, bio: event.target.value })} /></label>
          <Why text="This summary is stored on your public profile." />
          <StepNav back="/onboarding/freelancer/3" />
        </>
      )}
      {index === 5 && (
        <>
          <p className="eyebrow">Freelancer onboarding</p>
          <h1>Set your hourly rate</h1>
          <label className="field"><span>Hourly rate</span><input className="control" value={profile.rate} onChange={(event) => setProfile({ ...profile, rate: event.target.value })} required /></label>
          <Why text="Clients see this rate in search. A fixed-price proposal can still use milestone pricing." />
          <StepNav back="/onboarding/freelancer/4" />
        </>
      )}
      {index === 6 && (
        <>
          <p className="eyebrow">Freelancer onboarding</p>
          <h1>Add a portfolio project</h1>
          <label className="field"><span>Project title</span><input className="control" value={portfolio.title} onChange={(event) => setPortfolio({ ...portfolio, title: event.target.value })} /></label>
          <label className="field"><span>Your contribution</span><textarea className="control" value={portfolio.description} onChange={(event) => setPortfolio({ ...portfolio, description: event.target.value })} /></label>
          <Why text="Use work you have permission to share. A portfolio sample is optional for now." />
          <StepNav back="/onboarding/freelancer/5" skip="/onboarding/freelancer/7" />
        </>
      )}
      {index === 7 && (
        <>
          <p className="eyebrow">Freelancer onboarding</p>
          <h1>Tell clients when you’re available</h1>
          <label className="field"><span>Availability</span><select className="control" value={profile.availability} onChange={(event) => setProfile({ ...profile, availability: event.target.value })}><option value="available">Available</option><option value="busy">Busy</option></select></label>
          <Why text="JOBEX uses this information to surface projects that fit your schedule." />
          <StepNav back="/onboarding/freelancer/6" />
        </>
      )}
      {index === 8 && (
        <>
          <p className="eyebrow">Freelancer onboarding</p>
          <h1>Review your public profile</h1>
          <div className="note preview-card">
            <h2>{profile.name || "Your name"}</h2>
            <p>{profile.title || "Professional title"} · {profile.city || "Location not set"}</p>
            <p>${profile.rate || "—"}/hour · {profile.availability}</p>
            <p>{(profile.skills || []).join(", ") || "No skills saved yet"}</p>
          </div>
          <Link className="btn btn-dark" to="/onboarding/freelancer/1">Edit profile details</Link>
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
            <p>Your client profile is ready. Post your first brief or shortlist talent.</p>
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
