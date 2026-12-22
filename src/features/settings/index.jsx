import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { apiRequest } from "../../api";
import { Logo, useJobex } from "../../shared/ui";

const NAV = [
  ["/settings", "Account"],
  ["/settings/profile", "Public profile"],
  ["/settings/security", "Security"],
  ["/settings/notifications", "Notifications"],
  ["/settings/payments", "Payment methods"],
  ["/settings/language", "Language & preferences"],
  ["/settings/privacy", "Privacy"]
];

export function SettingsShell({ children, active }) {
  const { user, signOut } = useJobex();
  const [workspaceSlug, setWorkspaceSlug] = useState("");
  useEffect(() => {
    if (!user) return;
    apiRequest("contracts").then(({ data }) => setWorkspaceSlug(data[0]?.projectSlug || "")).catch(() => setWorkspaceSlug(""));
  }, [user]);
  const person = user?.name || "Account";
  const back = user?.role === "freelancer" ? "/freelancer" : "/client";
  return (
    <div className="ws">
      <header className="ws-bar">
        <div className="ws-brand"><Logo /><span>Account & settings</span></div>
        <div className="ws-tools">
          <Link to={workspaceSlug ? `/work/${workspaceSlug}/messages` : back}>Messages</Link>
          <Link to="/notifications">Notifications</Link>
          <span className="who"><i className="who-icon" />{person}</span>
          {user ? <button className="linky" type="button" onClick={signOut}>Sign out</button> : null}
        </div>
      </header>
      <aside className="ws-side set-side">
        <p className="eyebrow">Account & settings</p>
        <nav>
          {NAV.map(([to, label]) => (
            <NavLink key={to} to={to} end className={to === active ? "active" : ""}>{label}</NavLink>
          ))}
        </nav>
        <Link className="back-link" to={back}>← Back to workspace</Link>
        {user ? <button className="back-link" type="button" onClick={signOut}>Sign out</button> : null}
      </aside>
      <main className="ws-main">{children}</main>
    </div>
  );
}

function Head({ kicker, title, lede }) {
  return (
    <div className="ws-head">
      <div>
        <p className="eyebrow">{kicker}</p>
        <h1>{title}</h1>
        {lede ? <p className="lede">{lede}</p> : null}
      </div>
    </div>
  );
}

function useAccountRecord(type, initialValue) {
  const [value, setValue] = useState(initialValue);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    apiRequest("records", { params: { type } })
      .then(({ data }) => {
        const saved = data.find((record) => record.recordKey === "settings");
        if (saved) setValue((current) => ({ ...current, ...saved.payload }));
      })
      .catch((requestError) => setError(requestError.message));
  }, [type]);
  async function save(nextValue = value) {
    setSaving(true);
    setError("");
    try {
      await apiRequest("records", { method: "POST", params: { type }, body: { key: "settings", payload: nextValue } });
      setValue(nextValue);
      return true;
    } catch (requestError) {
      setError(requestError.message);
      return false;
    } finally {
      setSaving(false);
    }
  }
  return { value, setValue, save, saving, error };
}

export function AccountSettings() {
  const [profile, setProfile] = useState({ name: "", email: "", company: "", mobile: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const regional = useAccountRecord("regional_preferences", { language: "English", currency: "USD — US dollar", region: "Jordan", timeZone: "Asia/Amman (UTC+03:00)", dateFormat: "DD MMM YYYY" });
  const [preferencesMessage, setPreferencesMessage] = useState("");
  useEffect(() => { apiRequest("profile").then(({ data }) => setProfile((current) => ({ ...current, ...data }))).catch((requestError) => setError(requestError.message)); }, []);
  async function saveRegionalPreferences() { setPreferencesMessage(await regional.save() ? "Preferences saved." : ""); }
  async function saveAccount(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = `${form.get("firstName")} ${form.get("lastName")}`.trim();
    try {
      await apiRequest("profile", { method: "POST", body: { name, company: form.get("company"), mobile: form.get("mobile") } });
      setProfile((current) => ({ ...current, name, company: form.get("company"), mobile: form.get("mobile") }));
      setMessage("Account details saved."); setError("");
    } catch (requestError) { setMessage(""); setError(requestError.message); }
  }
  return (
    <SettingsShell active="/settings">
      <Head kicker="Account & settings" title="Account settings" lede="Manage your personal details, contact information, and display preferences." />
      <div className="brief-layout">
        <div className="stack">
          <form className="panel" key={profile.email || "account-loading"} onSubmit={saveAccount}>
            <h2>Personal information</h2>
            <p className="hint">Use the name you want clients and freelancers to see.</p>
            <div className="pair">
              <label className="field"><span>First name</span><input className="control" name="firstName" defaultValue={profile.name.split(" ")[0] || ""} required /></label>
              <label className="field"><span>Last name</span><input className="control" name="lastName" defaultValue={profile.name.split(" ").slice(1).join(" ")} /></label>
            </div>
            <label className="field"><span>Company</span><input className="control" name="company" defaultValue={profile.company || ""} /></label>
            <h2>Contact details</h2>
            <p className="hint">JOBEX uses this information for account and project updates.</p>
            <label className="field"><span>Email address</span><input className="control" type="email" value={profile.email || ""} readOnly /></label>
            <label className="field"><span>Phone number</span><input className="control" name="mobile" defaultValue={profile.mobile || ""} placeholder="Add a phone number" /></label>
            {error ? <p className="field-error" role="alert">{error}</p> : null}
            {message ? <p className="ok-line" role="status">{message}</p> : null}
            <div className="step-nav-end"><button className="btn btn-primary" type="submit">Save account changes</button></div>
          </form>
        </div>
        <div className="brief-side">
          <article className="panel">
            <h2>Preferences</h2>
            <p className="hint">These settings apply across your workspace.</p>
            <label className="field"><span>Display language</span><select className="control" value={regional.value.language} onChange={(event) => regional.setValue({ ...regional.value, language: event.target.value })}><option>English</option><option>العربية</option></select></label>
            <p className="hint">Also available: العربية</p>
            <label className="field"><span>Time zone</span><select className="control" value={regional.value.timeZone === "Asia/Amman (UTC+03:00)" ? "(UTC+03:00) Amman" : regional.value.timeZone} onChange={(event) => regional.setValue({ ...regional.value, timeZone: "Asia/Amman (UTC+03:00)" })}><option>(UTC+03:00) Amman</option></select></label>
            <label className="field"><span>Preferred currency</span><select className="control" value={regional.value.currency} onChange={(event) => regional.setValue({ ...regional.value, currency: event.target.value })}><option>USD — US dollar</option></select></label>
            {regional.error ? <p className="field-error" role="alert">{regional.error}</p> : null}{preferencesMessage ? <p className="ok-line" role="status">{preferencesMessage}</p> : null}
            <button className="btn btn-night" type="button" disabled={regional.saving} onClick={saveRegionalPreferences}>{regional.saving ? "Saving…" : "Save preferences"}</button>
          </article>
          <article className="panel">
            <p className="eyebrow">Contact privacy</p>
            <p>Your phone number stays private. Your company name can appear on public project briefs.</p>
          </article>
        </div>
      </div>
    </SettingsShell>
  );
}

export function PublicProfileSettings() {
  const { user } = useJobex();
  const { value, setValue, save, saving, error } = useAccountRecord("profile_preferences", { visibility: "public", availabilityBadge: true, invitations: true });
  const [profile, setProfile] = useState({});
  const [notice, setNotice] = useState("");
  useEffect(() => { apiRequest("profile").then(({ data }) => setProfile(data || {})).catch(() => setProfile({})); }, []);
  async function savePreferences() { setNotice(await save() ? "Profile preferences saved." : ""); }
  return (
    <SettingsShell active="/settings/profile">
      <Head kicker="Account / Profile" title="Public profile preferences" lede="Save your visibility preferences. Search visibility enforcement is not available in the current API." />
      <div className="brief-layout">
        <article className="panel">
          <h2>Profile visibility</h2>
          <p className="hint">Choose where the profile for {profile.name || user?.name || "your account"} is discoverable.</p>
          <label className="field"><span>Public profile visibility</span><select className="control" value={value.visibility} onChange={(event) => setValue({ ...value, visibility: event.target.value })}><option value="public">Public — visible in JOBEX search</option><option value="hidden">Hidden</option></select></label>
          <div className="spread"><div><strong>Availability badge</strong><p className="hint">Show your availability next to your rate and title.</p></div><label className="switch">{value.availabilityBadge ? "On" : "Off"}<input type="checkbox" checked={value.availabilityBadge} onChange={(event) => setValue({ ...value, availabilityBadge: event.target.checked })} /></label></div>
          <div className="spread"><div><strong>Professional preferences</strong><p className="hint">Allow relevant brief invitations based on your saved skills.</p></div><label className="switch">{value.invitations ? "On" : "Off"}<input type="checkbox" checked={value.invitations} onChange={(event) => setValue({ ...value, invitations: event.target.checked })} /></label></div>
          {error ? <p className="field-error" role="alert">{error}</p> : null}{notice ? <p className="ok-line" role="status">{notice}</p> : null}
          <button className="btn btn-primary" type="button" disabled={saving} onClick={savePreferences}>{saving ? "Saving…" : "Save profile settings"}</button>
        </article>
        <article className="panel">
          <h2>Public preview</h2>
          <strong>{profile.name || user?.name || "Your profile"}</strong>
          <p>{profile.title || profile.company || user?.role}{profile.rate ? ` · $${profile.rate}/hr` : ""}</p>
          <p className="hint">{(profile.skills || []).join(" · ") || profile.description || "Profile details load from your account."}</p>
          <Link className="btn btn-night" to={profile.slug ? `/talent/${profile.slug}` : "/settings"}>Preview public profile</Link>
        </article>
      </div>
    </SettingsShell>
  );
}

export function SecuritySettings() {
  const { signIn, signOut } = useJobex();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const currentPassword = String(form.get("currentPassword") || "");
    const newPassword = String(form.get("newPassword") || "");
    const confirmPassword = String(form.get("confirmPassword") || "");
    if (newPassword !== confirmPassword) { setError("The new passwords do not match."); return; }
    setSaving(true); setError(""); setNotice("");
    try {
      const session = await apiRequest("password", { method: "POST", body: { currentPassword, newPassword } });
      localStorage.setItem("jobex-token", session.token);
      localStorage.setItem("jobex-user", JSON.stringify(session.user));
      signIn(session.user);
      setNotice("Password updated.");
      event.currentTarget.reset();
    } catch (requestError) { setError(requestError.message); }
    finally { setSaving(false); }
  }
  return (
    <SettingsShell active="/settings/security">
      <Head kicker="Account & settings" title="Security settings" lede="Update your password, manage sign-ins, and add a second layer of protection." />
      <div className="brief-layout">
        <div className="stack">
          <form className="panel" onSubmit={submit}>
            <h2>Change password</h2>
            <p className="hint">Choose a unique password with at least 12 characters.</p>
            <label className="field"><span>Current password</span><input className="control" name="currentPassword" type="password" autoComplete="current-password" required /></label>
            <div className="pair">
              <label className="field"><span>New password</span><input className="control" name="newPassword" type="password" autoComplete="new-password" minLength={12} placeholder="Enter a new password" required /></label>
              <label className="field"><span>Confirm new password</span><input className="control" name="confirmPassword" type="password" autoComplete="new-password" minLength={12} placeholder="Re-enter password" required /></label>
            </div>
            {error ? <p className="field-error" role="alert">{error}</p> : null}{notice ? <p className="ok-line" role="status">{notice}</p> : null}
            <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? "Saving…" : "Update password"}</button>
          </form>
          <article className="panel">
            <h2>Active sessions</h2>
            <p className="hint">Sign out of this device when you finish using JOBEX.</p>
            <button className="btn btn-night" type="button" onClick={signOut}>Sign out of this session</button>
          </article>
        </div>
        <div className="brief-side">
          <article className="panel">
            <h2>Two-factor authentication</h2>
            <p>Require a one-time code from an authenticator app when you sign in.</p>
            <p className="hint">Current status · Not enabled</p>
            <Link className="btn btn-primary" to="/settings/2fa">Set up two-factor authentication</Link>
          </article>
          <article className="panel">
            <h2>Account protection</h2>
            <p>JOBEX emails you when it detects a new device or an account change.</p>
            <div className="spread"><div><strong>Security alerts</strong><p className="hint">Always sent to your verified email</p></div><label className="switch">On<input type="checkbox" defaultChecked /></label></div>
            <Link className="btn btn-night" to="/settings/identity">Review recent activity</Link>
          </article>
        </div>
      </div>
    </SettingsShell>
  );
}

export function ChangePassword() {
  const { signIn } = useJobex();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const currentPassword = String(form.get("currentPassword") || "");
    const newPassword = String(form.get("newPassword") || "");
    const confirmPassword = String(form.get("confirmPassword") || "");
    if (newPassword !== confirmPassword) { setError("The new passwords do not match."); return; }
    setSaving(true); setError(""); setNotice("");
    try {
      const session = await apiRequest("password", { method: "POST", body: { currentPassword, newPassword } });
      localStorage.setItem("jobex-token", session.token);
      localStorage.setItem("jobex-user", JSON.stringify(session.user));
      signIn(session.user);
      setNotice("Password updated.");
      event.currentTarget.reset();
    } catch (requestError) { setError(requestError.message); }
    finally { setSaving(false); }
  }
  return (
    <SettingsShell active="/settings/security">
      <Head kicker="Security / Password" title="Change password" lede="Update the password you use to sign in to JOBEX." />
      <div className="brief-layout">
        <form className="panel" onSubmit={submit}>
          <h2>Update password</h2>
          <label className="field"><span>Current password</span><input className="control" name="currentPassword" type="password" autoComplete="current-password" required /></label>
          <label className="field"><span>New password</span><input className="control" name="newPassword" type="password" autoComplete="new-password" minLength={12} required /></label>
          <label className="field"><span>Confirm new password</span><input className="control" name="confirmPassword" type="password" autoComplete="new-password" minLength={12} required /></label>
          {error ? <p className="field-error" role="alert">{error}</p> : null}{notice ? <p className="ok-line" role="status">{notice}</p> : null}
          <div className="step-nav-end"><button className="btn btn-primary" type="submit" disabled={saving}>{saving ? "Saving…" : "Save password"}</button><Link className="btn btn-night" to="/settings/security">Cancel</Link></div>
        </form>
        <div className="brief-side">
          <article className="panel">
            <p className="eyebrow">After a successful update</p>
            <p>Your password has been changed. You may be asked to sign in again on other devices.</p>
          </article>
          <article className="panel">
            <h2>Forgot the current password?</h2>
            <p>Send a recovery link to your verified email instead.</p>
            <Link className="btn btn-night" to="/forgot-password">Start password recovery</Link>
          </article>
        </div>
      </div>
    </SettingsShell>
  );
}

export function TwoFactor() {
  return (
    <SettingsShell active="/settings/security">
      <Head kicker="Security / Two-factor authentication" title="Two-factor authentication" lede="Add a second sign-in step in case someone learns your password." />
      <div className="brief-layout">
        <article className="panel">
          <h2>Set up an authenticator app</h2>
          <strong>Two-factor setup is not available</strong>
          <p>The backend does not currently support secret generation, code verification, or recovery codes. No setup code has been generated.</p>
          <div className="qr-box">
            <p className="eyebrow">Authenticator setup code</p>
            <p>[QR code placeholder — setup only]</p>
          </div>
          <button className="btn btn-night" type="button" disabled>Enter setup key unavailable</button>
          <p className="hint">Verification cannot be completed until secure 2FA endpoints are implemented.</p>
          <button className="btn btn-primary" type="button" disabled>Turn on 2FA unavailable</button>
        </article>
        <div className="brief-side">
          <article className="panel">
            <h2>Recovery codes unavailable</h2>
            <p>No recovery codes are created or stored by the current application.</p>
            <button className="btn btn-night" type="button" disabled>Recovery options unavailable</button>
          </article>
          <article className="panel">
            <p className="eyebrow">Current status</p>
            <p>Two-factor authentication is off until the first code is verified.</p>
          </article>
        </div>
      </div>
    </SettingsShell>
  );
}

export function IdentityVerification() {
  return (
    <SettingsShell active="/settings/security">
      <Head kicker="Security / Verification" title="Identity verification" lede="Verify your identity to help keep the marketplace safe." />
      <div className="brief-layout">
        <article className="panel">
          <h2>Identity verification unavailable</h2>
          <p>Secure document storage and verification review are not configured. Do not submit identity documents through this app.</p>
          <label className="field"><span>Issuing country</span><select className="control" defaultValue="Jordan"><option>Jordan</option></select></label>
          <label className="field"><span>Document type</span><select className="control" defaultValue="Passport"><option>Passport</option><option>National ID</option></select></label>
          <div className="qr-box">
            <p className="eyebrow">Document upload</p>
            <p>Drag a document here, or choose a file. JPG, PNG, or PDF · up to 10 MB.</p>
            <button className="btn btn-night" type="button" disabled>Upload unavailable</button>
          </div>
          <button className="btn btn-primary" type="button" disabled>Submit unavailable</button>
        </article>
        <div className="brief-side">
          <article className="panel">
            <h2>Verification progress</h2>
            <div className="mile"><strong>01 Enter document details</strong><p className="hint">In progress</p></div>
            <div className="mile"><strong>02 Submit for review</strong><p className="hint">Not started</p></div>
            <div className="mile"><strong>03 Receive a decision</strong><p className="hint">Pending submission</p></div>
          </article>
          <article className="panel">
            <p className="eyebrow">Who can see the document?</p>
            <p>ID documents are only used for account verification and aren’t shown on your public profile.</p>
          </article>
        </div>
      </div>
    </SettingsShell>
  );
}

const CHANNELS = [
  ["Project activity", "Proposals, milestone updates, and delivery reviews", true, true, false],
  ["Messages", "New conversations and replies", false, true, false],
  ["Account activity", "Changes to your profile or billing settings", true, true, false],
  ["Account security", "Sign-ins, verification, and password changes", true, true, true],
  ["JOBEX news", "Marketplace tips and product updates", false, false, false]
];

export function NotificationPreferences() {
  const defaultValue = { channels: Object.fromEntries(CHANNELS.map(([title, , email, inbox]) => [title, { email, inbox }])), digest: "Daily summary", paused: false };
  const { value, setValue, save, saving, error } = useAccountRecord("notification_preferences", defaultValue);
  const [notice, setNotice] = useState("");
  async function savePreferences(nextValue = value) { setNotice(await save(nextValue) ? "Preferences saved. Email and inbox delivery rules are not yet enforced." : ""); }
  function setChannel(title, field, checked) {
    setValue((current) => ({ ...current, channels: { ...current.channels, [title]: { ...current.channels?.[title], [field]: checked } } }));
  }
  return (
    <SettingsShell active="/settings/notifications">
      <Head kicker="Account & settings" title="Notification preferences" lede="Choose what JOBEX sends you by email and what appears in your notification inbox." />
      <div className="brief-layout">
        <article className="panel">
          <h2>Notification channels</h2>
          <p className="hint">Set each channel separately. Essential security notices always stay on.</p>
          <div className="chan head"><span>Notification type</span><span>Email</span><span>On JOBEX</span></div>
          {CHANNELS.map(([title, hint, email, inbox, fixed]) => (
            <div className="chan" key={title}>
              <div><strong>{title}</strong><p className="hint">{hint}</p></div>
              <label className="switch">{fixed ? "On · fixed" : value.channels?.[title]?.email ? "On" : "Off"}<input type="checkbox" checked={fixed || Boolean(value.channels?.[title]?.email)} onChange={(event) => setChannel(title, "email", event.target.checked)} disabled={fixed} /></label>
              <label className="switch">{fixed ? "On · fixed" : value.channels?.[title]?.inbox ? "On" : "Off"}<input type="checkbox" checked={fixed || Boolean(value.channels?.[title]?.inbox)} onChange={(event) => setChannel(title, "inbox", event.target.checked)} disabled={fixed} /></label>
            </div>
          ))}
          {error ? <p className="field-error" role="alert">{error}</p> : null}{notice ? <p className="ok-line" role="status">{notice}</p> : null}
          <div className="step-nav-end"><button className="btn btn-primary" type="button" disabled={saving} onClick={() => savePreferences()}>{saving ? "Saving…" : "Save preferences"}</button><button className="btn btn-night" type="button" onClick={() => window.location.reload()}>Reload saved preferences</button></div>
        </article>
        <div className="brief-side">
          <article className="panel">
            <h2>Email delivery</h2>
            <p>Control when non-urgent activity emails arrive.</p>
            <label className="field"><span>Non-urgent updates</span><select className="control" value={value.digest} onChange={(event) => setValue({ ...value, digest: event.target.value })}><option>Daily summary</option><option>Instant</option><option>Weekly</option></select></label>
            <p className="hint">Account security notices and important payment updates are sent as they happen.</p>
          </article>
          <article className="panel">
            <p className="eyebrow">Take a break from non-urgent alerts</p>
            <p>Pause optional email and JOBEX notifications without changing your individual preferences.</p>
            <button className="btn btn-night" type="button" disabled={saving} onClick={() => savePreferences({ ...value, paused: !value.paused, channels: Object.fromEntries(Object.entries(value.channels || {}).map(([title, channel]) => [title, ["Account security"].includes(title) ? channel : { email: false, inbox: false }])) })}>{value.paused ? "Resume optional alerts" : "Pause optional alerts"}</button>
          </article>
        </div>
      </div>
    </SettingsShell>
  );
}

export function PaymentMethods() {
  return (
    <SettingsShell active="/settings/payments">
      <Head kicker="Account & settings" title="Payment methods" lede="Payment-provider integration is not configured for this application." />
      <article className="panel"><h2>No saved payment methods</h2><p className="hint">Cards cannot be added or charged until a payment processor with hosted/tokenized fields is connected. Never enter card numbers or CVC into JOBEX forms.</p><Link className="btn btn-night" to="/settings/billing">Manage billing information</Link></article>
    </SettingsShell>
  );
}

export function AddPaymentMethod() {
  return (
    <SettingsShell active="/settings/payments">
      <Head kicker="Payments / Add method" title="Add payment method" lede="This feature is unavailable until a secure payment provider is configured." />
      <article className="panel"><h2>Card entry disabled</h2><p className="hint">This application does not accept or store payment card details. No card has been saved. A provider-hosted tokenization flow is required before enabling this feature.</p><Link className="btn btn-night" to="/settings/payments">Back to payment methods</Link></article>
    </SettingsShell>
  );
}

export function BillingInformation() {
  const { value, setValue, save, saving, error } = useAccountRecord("billing_information", { type: "Company", legalName: "", email: "", taxId: "", address1: "", address2: "", city: "", postalCode: "", country: "Jordan", emailInvoices: true, includeLegal: true });
  const [notice, setNotice] = useState("");
  function update(field, fieldValue) { setValue((current) => ({ ...current, [field]: fieldValue })); }
  async function saveBilling() { setNotice(await save() ? "Billing information saved." : ""); }
  return (
    <SettingsShell active="/settings/payments">
      <Head kicker="Payments / Billing" title="Billing information" lede="Set the information JOBEX uses on receipts and invoices." />
      <div className="brief-layout">
        <div className="stack">
          <article className="panel">
            <h2>Invoice details</h2>
            <label className="field"><span>Billing type</span><select className="control" value={value.type} onChange={(event) => update("type", event.target.value)}><option>Company</option><option>Individual</option></select></label>
            <label className="field"><span>Legal name</span><input className="control" value={value.legalName} onChange={(event) => update("legalName", event.target.value)} /></label>
            <label className="field"><span>Invoice email</span><input className="control" type="email" value={value.email} onChange={(event) => update("email", event.target.value)} /></label>
            <label className="field"><span>Company tax ID (optional)</span><input className="control" value={value.taxId} onChange={(event) => update("taxId", event.target.value)} /></label>
          </article>
          <article className="panel">
            <h2>Billing address</h2>
            <label className="field"><span>Address line 1</span><input className="control" value={value.address1} onChange={(event) => update("address1", event.target.value)} /></label>
            <label className="field"><span>Address line 2 (optional)</span><input className="control" value={value.address2} onChange={(event) => update("address2", event.target.value)} /></label>
            <div className="pair">
              <label className="field"><span>City</span><input className="control" value={value.city} onChange={(event) => update("city", event.target.value)} /></label>
              <label className="field"><span>Postal code</span><input className="control" value={value.postalCode} onChange={(event) => update("postalCode", event.target.value)} /></label>
            </div>
            <label className="field"><span>Country</span><select className="control" value={value.country} onChange={(event) => update("country", event.target.value)}><option>Jordan</option></select></label>
            {error ? <p className="field-error" role="alert">{error}</p> : null}{notice ? <p className="ok-line" role="status">{notice}</p> : null}
            <button className="btn btn-primary" type="button" disabled={saving} onClick={saveBilling}>{saving ? "Saving…" : "Save billing information"}</button>
          </article>
        </div>
        <article className="panel">
          <h2>Invoice preferences</h2>
          <div className="spread"><div><strong>Email a copy of new invoices</strong><p className="hint">Send copies to the invoice email above.</p></div><label className="switch">{value.emailInvoices ? "On" : "Off"}<input type="checkbox" checked={value.emailInvoices} onChange={(event) => update("emailInvoices", event.target.checked)} /></label></div>
          <div className="spread"><div><strong>Include legal company information</strong><p className="hint">Applies to future invoices.</p></div><label className="switch">{value.includeLegal ? "On" : "Off"}<input type="checkbox" checked={value.includeLegal} onChange={(event) => update("includeLegal", event.target.checked)} /></label></div>
        </article>
      </div>
    </SettingsShell>
  );
}

export function LanguagePreferences() {
  const { value, setValue, save, saving, error } = useAccountRecord("regional_preferences", { language: "English", currency: "USD — US dollar", region: "Jordan", timeZone: "Asia/Amman (UTC+03:00)", dateFormat: "DD MMM YYYY" });
  const [notice, setNotice] = useState("");
  async function savePreferences() { setNotice(await save() ? "Language and regional preferences saved." : ""); }
  return (
    <SettingsShell active="/settings/language">
      <Head kicker="Account / Regional settings" title="Language & preferences" lede="Choose the language, currency, and regional formats you prefer." />
      <div className="brief-layout">
        <article className="panel">
          <h2>Regional formats</h2>
          <label className="field"><span>Display language</span><select className="control" value={value.language} onChange={(event) => setValue({ ...value, language: event.target.value })}><option>English</option><option>العربية</option></select></label>
          <label className="field"><span>Preferred currency</span><select className="control" value={value.currency} onChange={(event) => setValue({ ...value, currency: event.target.value })}><option>USD — US dollar</option></select></label>
          <label className="field"><span>Country or region</span><select className="control" value={value.region} onChange={(event) => setValue({ ...value, region: event.target.value })}><option>Jordan</option></select></label>
          <div className="pair">
            <label className="field"><span>Time zone</span><select className="control" value={value.timeZone} onChange={(event) => setValue({ ...value, timeZone: event.target.value })}><option>Asia/Amman (UTC+03:00)</option></select></label>
            <label className="field"><span>Date format</span><select className="control" value={value.dateFormat} onChange={(event) => setValue({ ...value, dateFormat: event.target.value })}><option>DD MMM YYYY</option></select></label>
          </div>
          {error ? <p className="field-error" role="alert">{error}</p> : null}{notice ? <p className="ok-line" role="status">{notice}</p> : null}
          <button className="btn btn-primary" type="button" disabled={saving} onClick={savePreferences}>{saving ? "Saving…" : "Save language & preferences"}</button>
        </article>
        <div className="brief-side">
          <article className="panel">
            <h2>Arabic language support</h2>
            <p>Arabic is a future right-to-left display option. When enabled, navigation and form alignment will follow the selected language.</p>
            <p className="eyebrow">Layout direction</p>
            <p>English: left to right</p>
            <p>Arabic: right to left</p>
          </article>
          <article className="panel">
            <p className="eyebrow">Currency display</p>
            <p>Project payments stay in the currency agreed in each contract.</p>
          </article>
        </div>
      </div>
    </SettingsShell>
  );
}

export function PrivacySettings() {
  const { user } = useJobex();
  const { value, setValue, save, saving, error } = useAccountRecord("privacy_preferences", { visibility: "public", directMessages: "limited", marketplaceNews: false });
  const [notice, setNotice] = useState("");
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");
  async function savePreferences() { setNotice(await save() ? "Privacy preferences saved." : ""); }
  async function exportAccountData() {
    setExporting(true); setExportError("");
    try {
      const actions = ["profile", ...(user?.role === "client" ? ["projects"] : []), "proposals", "contracts", "payments", "saved", "notifications"];
      const responses = await Promise.all(actions.map((action) => apiRequest(action, { params: action === "projects" ? { mine: "1" } : {} })));
      const data = Object.fromEntries(actions.map((action, index) => [action, responses[index].data]));
      for (const type of ["regional_preferences", "notification_preferences", "privacy_preferences", "billing_information", "support_ticket", "withdrawal_request"]) {
        const { data: records } = await apiRequest("records", { params: { type } });
        data[type] = records;
      }
      const link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), data }, null, 2)], { type: "application/json" }));
      link.download = "jobex-account-export.json"; link.click(); URL.revokeObjectURL(link.href);
    } catch (requestError) { setExportError(requestError.message); }
    finally { setExporting(false); }
  }
  return (
    <SettingsShell active="/settings/privacy">
      <Head kicker="Account / Privacy" title="Privacy settings" lede="Manage who can see your information and how JOBEX can use it." />
      <div className="brief-layout">
        <article className="panel">
          <h2>Profile and communication</h2>
          <div className="mile spread"><div><strong>Profile visibility</strong><p className="hint">Control whether marketplace visitors can find your public profile.</p></div><select className="control" value={value.visibility} onChange={(event) => setValue({ ...value, visibility: event.target.value })}><option value="public">Public</option><option value="hidden">Hidden</option></select></div>
          <div className="mile spread"><div><strong>Direct messages</strong><p className="hint">Allow messages from verified clients and existing collaborators.</p></div><select className="control" value={value.directMessages} onChange={(event) => setValue({ ...value, directMessages: event.target.value })}><option value="limited">Limited</option><option value="all">All users</option><option value="none">Nobody</option></select></div>
          <div className="spread"><div><strong>Marketplace news</strong><p className="hint">Allow optional communications about new services.</p></div><label className="switch">{value.marketplaceNews ? "On" : "Off"}<input type="checkbox" checked={value.marketplaceNews} onChange={(event) => setValue({ ...value, marketplaceNews: event.target.checked })} /></label></div>
          {error ? <p className="field-error" role="alert">{error}</p> : null}{notice ? <p className="ok-line" role="status">{notice}</p> : null}
          <button className="btn btn-primary" type="button" disabled={saving} onClick={savePreferences}>{saving ? "Saving…" : "Save privacy settings"}</button>
        </article>
        <article className="panel">
          <h2>Account data</h2>
          <div className="spread"><div><strong>Export a copy</strong><p>Download your profile, projects, proposals, contracts, payments, saved items, notifications, and supported account records.</p></div><button className="btn btn-night" type="button" disabled={exporting} onClick={exportAccountData}>{exporting ? "Preparing…" : "Download export"}</button></div>
          {exportError ? <p className="field-error" role="alert">{exportError}</p> : null}
          <p>To restrict account access, review deactivation options.</p>
          <Link className="btn btn-night" to="/settings/deactivate">Review deactivation</Link>
        </article>
      </div>
    </SettingsShell>
  );
}

export function AccountDeactivation() {
  return (
    <SettingsShell active="/settings/privacy">
      <Head kicker="Account / Deactivation" title="Account deactivation" lede="Review the consequences before temporarily closing access to your JOBEX account." />
      <div className="brief-layout">
        <article className="panel">
          <h2>Deactivation unavailable</h2>
          <p>The current API cannot close an account or disable sign-in. This page will not submit a deactivation request.</p>
          <div className="danger-box">
            <strong>Your account remains active</strong>
            <p>Existing profile, project, message, and contract data remain unchanged.</p>
          </div>
          <Link className="btn btn-primary" to="/settings/privacy">Keep account</Link>
        </article>
        <div className="brief-side">
          <article className="panel">
            <h2>Need account closure?</h2>
            <p className="hint">Contact the application administrator; this UI cannot deactivate accounts.</p>
          </article>
          <article className="panel">
            <p className="eyebrow">Need a temporary break?</p>
            <p>Pause nonessential notifications instead of closing your account.</p>
          </article>
        </div>
      </div>
    </SettingsShell>
  );
}
