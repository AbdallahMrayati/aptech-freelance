import { Link, NavLink } from "react-router-dom";
import { Logo } from "../../shared/ui";

const NAV = [
  ["/settings", "Account"],
  ["/settings/profile", "Public profile"],
  ["/settings/security", "Security"],
  ["/settings/notifications", "Notifications"],
  ["/settings/payments", "Payment methods"],
  ["/settings/language", "Language & preferences"],
  ["/settings/privacy", "Privacy"]
];

export function SettingsShell({ children, active, who = "samira" }) {
  const person = who === "omar" ? "Omar Nasser" : "Samira Saleh";
  const back = who === "omar" ? "/freelancer" : "/client";
  return (
    <div className="ws">
      <header className="ws-bar">
        <div className="ws-brand"><Logo /><span>Account & settings</span></div>
        <div className="ws-tools">
          <Link to="/work/shopify-redesign/messages">Messages</Link>
          <Link to="/notifications">Notifications</Link>
          <span className="who"><i className="who-icon" />{person}</span>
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

export function AccountSettings() {
  return (
    <SettingsShell active="/settings">
      <Head kicker="Account & settings" title="Account settings" lede="Manage your personal details, contact information, and display preferences." />
      <div className="brief-layout">
        <div className="stack">
          <article className="panel">
            <h2>Personal information</h2>
            <p className="hint">Use the name you want clients and freelancers to see.</p>
            <div className="pair">
              <label className="field"><span>First name</span><input className="control" defaultValue="Samira" /></label>
              <label className="field"><span>Last name</span><input className="control" defaultValue="Saleh" /></label>
            </div>
            <label className="field"><span>Company</span><input className="control" defaultValue="Cedar & Co." /></label>
          </article>
          <article className="panel">
            <h2>Contact details</h2>
            <p className="hint">JOBEX uses this information for account and project updates.</p>
            <label className="field"><span>Email address</span><input className="control" defaultValue="samira@cedar.example" /></label>
            <span className="tag ok">Verified</span>
            <label className="field"><span>Phone number</span><input className="control" placeholder="Add a phone number" /></label>
            <div className="step-nav-end"><button className="btn btn-primary" type="button">Save account changes</button><button className="btn btn-night" type="button">Cancel</button></div>
          </article>
        </div>
        <div className="brief-side">
          <article className="panel">
            <h2>Preferences</h2>
            <p className="hint">These settings apply across your workspace.</p>
            <label className="field"><span>Display language</span><select className="control" defaultValue="English"><option>English</option><option>العربية</option></select></label>
            <p className="hint">Also available: العربية</p>
            <label className="field"><span>Time zone</span><select className="control" defaultValue="(UTC+03:00) Amman"><option>(UTC+03:00) Amman</option></select></label>
            <label className="field"><span>Preferred currency</span><select className="control" defaultValue="USD — US dollar"><option>USD — US dollar</option></select></label>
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
  return (
    <SettingsShell active="/settings/profile" who="omar">
      <Head kicker="Account / Profile" title="Public profile settings" lede="Choose what clients and visitors can see and how you appear in marketplace search." />
      <div className="brief-layout">
        <article className="panel">
          <h2>Profile visibility</h2>
          <p className="hint">Choose where the profile for Omar Nasser is discoverable.</p>
          <label className="field"><span>Public profile visibility</span><select className="control" defaultValue="Public — visible in JOBEX search"><option>Public — visible in JOBEX search</option><option>Hidden</option></select></label>
          <div className="spread"><div><strong>Availability badge</strong><p className="hint">Show your availability next to your rate and title.</p></div><label className="switch">On<input type="checkbox" defaultChecked /></label></div>
          <div className="spread"><div><strong>Professional preferences</strong><p className="hint">Allow relevant brief invitations based on Shopify and e-commerce skills.</p></div><label className="switch">On<input type="checkbox" defaultChecked /></label></div>
          <button className="btn btn-primary" type="button">Save profile settings</button>
        </article>
        <article className="panel">
          <h2>Public preview</h2>
          <strong>Omar Nasser</strong>
          <p>Full-stack developer · $70/hr · 4.9 (34 reviews)</p>
          <p className="hint">Shopify · Liquid · React · Available Jun 8</p>
          <Link className="btn btn-night" to="/talent/omar">Preview public profile</Link>
        </article>
      </div>
    </SettingsShell>
  );
}

export function SecuritySettings() {
  return (
    <SettingsShell active="/settings/security">
      <Head kicker="Account & settings" title="Security settings" lede="Update your password, manage sign-ins, and add a second layer of protection." />
      <div className="brief-layout">
        <div className="stack">
          <article className="panel">
            <h2>Change password</h2>
            <p className="hint">Choose a unique password with at least 12 characters.</p>
            <label className="field"><span>Current password</span><input className="control" type="password" defaultValue="password1234" /></label>
            <div className="pair">
              <label className="field"><span>New password</span><input className="control" type="password" placeholder="Enter a new password" /></label>
              <label className="field"><span>Confirm new password</span><input className="control" type="password" placeholder="Re-enter password" /></label>
            </div>
            <Link className="btn btn-primary" to="/settings/password">Update password</Link>
          </article>
          <article className="panel">
            <h2>Active sessions</h2>
            <p className="hint">Sign out of any device you no longer use.</p>
            <div className="mile spread"><div><strong>Chrome on macOS</strong><p className="hint">Amman, Jordan · Active now</p></div><span className="tag ok">Current session</span></div>
            <div className="mile spread"><div><strong>Safari on iPhone</strong><p className="hint">Amman, Jordan · Last active Jun 13</p></div><button className="text-amber" type="button">Sign out</button></div>
            <button className="btn btn-night" type="button">Sign out all other sessions</button>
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
  return (
    <SettingsShell active="/settings/security">
      <Head kicker="Security / Password" title="Change password" lede="Update the password you use to sign in to JOBEX." />
      <div className="brief-layout">
        <article className="panel">
          <h2>Update password</h2>
          <label className="field"><span>Current password</span><input className="control" type="password" defaultValue="password1234" /></label>
          <label className="field"><span>New password</span><input className="control" type="password" defaultValue="password12345" /></label>
          <p className="ok-line">At least 12 characters</p>
          <label className="field"><span>Confirm new password</span><input className="control" type="password" defaultValue="password12345" /></label>
          <p className="ok-line">Passwords match</p>
          <div className="step-nav-end"><button className="btn btn-primary" type="button">Save new password</button><Link className="btn btn-night" to="/settings/security">Cancel</Link></div>
        </article>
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
          <strong>01 Add a JOBEX account</strong>
          <p>In your authenticator, scan the setup code or enter the setup key manually.</p>
          <div className="qr-box">
            <p className="eyebrow">Authenticator setup code</p>
            <p>[QR code placeholder — setup only]</p>
          </div>
          <button className="btn btn-night" type="button">Enter setup key instead</button>
          <strong>02 Enter the current code</strong>
          <p>Use the one-time code shown in your authenticator app.</p>
          <p className="hint">Six-digit verification code</p>
          <div className="otp">{[0, 0, 0, 0, 0, 0].map((n, i) => <input key={i} className="control" defaultValue={n} maxLength={1} />)}</div>
          <button className="btn btn-primary" type="button">Verify & turn on 2FA</button>
        </article>
        <div className="brief-side">
          <article className="panel">
            <h2>03 Save recovery codes</h2>
            <p>Store one-time recovery codes somewhere you can access if you lose your device. Codes appear after verification.</p>
            <button className="btn btn-night" type="button">Recovery options</button>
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
          <h2>Upload an identity document</h2>
          <p>Use an unexpired, readable government-issued ID. Don’t include documents in project messages.</p>
          <label className="field"><span>Issuing country</span><select className="control" defaultValue="Jordan"><option>Jordan</option></select></label>
          <label className="field"><span>Document type</span><select className="control" defaultValue="Passport"><option>Passport</option><option>National ID</option></select></label>
          <div className="qr-box">
            <p className="eyebrow">Document upload</p>
            <p>Drag a document here, or choose a file. JPG, PNG, or PDF · up to 10 MB.</p>
            <button className="btn btn-night" type="button">Choose file</button>
          </div>
          <button className="btn btn-primary" type="button">Submit for verification</button>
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
              <label className="switch">{fixed ? "On · fixed" : email ? "On" : "Off"}<input type="checkbox" defaultChecked={email} disabled={fixed} /></label>
              <label className="switch">{fixed ? "On · fixed" : inbox ? "On" : "Off"}<input type="checkbox" defaultChecked={inbox} disabled={fixed} /></label>
            </div>
          ))}
          <div className="step-nav-end"><button className="btn btn-primary" type="button">Save preferences</button><button className="btn btn-night" type="button">Cancel</button></div>
        </article>
        <div className="brief-side">
          <article className="panel">
            <h2>Email delivery</h2>
            <p>Control when non-urgent activity emails arrive.</p>
            <label className="field"><span>Non-urgent updates</span><select className="control" defaultValue="Daily summary"><option>Daily summary</option><option>Instant</option><option>Weekly</option></select></label>
            <p className="hint">Account security notices and important payment updates are sent as they happen.</p>
          </article>
          <article className="panel">
            <p className="eyebrow">Take a break from non-urgent alerts</p>
            <p>Pause optional email and JOBEX notifications without changing your individual preferences.</p>
            <button className="btn btn-night" type="button">Pause optional alerts</button>
          </article>
        </div>
      </div>
    </SettingsShell>
  );
}

export function PaymentMethods() {
  return (
    <SettingsShell active="/settings/payments">
      <Head kicker="Account & settings" title="Payment methods" lede="Manage saved cards and the billing information used for Cedar & Co. invoices." />
      <div className="brief-layout">
        <div className="stack">
          <article className="panel">
            <h2>Saved payment methods</h2>
            <p className="hint">Your default card is used when you fund a milestone.</p>
            <div className="mile spread"><div><strong>Visa ending in 4242</strong><p className="hint">Expires 08/29 · Samira Saleh</p></div><span className="tag">Default</span></div>
            <div className="mile spread"><div><strong>Mastercard ending in 1881</strong><p className="hint">Expires 11/28 · Samira Saleh</p></div><span className="step-nav-end"><button className="btn btn-night" type="button">Make default</button><button className="text-danger" type="button">Remove</button></span></div>
          </article>
          <article className="panel">
            <h2>Add a card</h2>
            <p className="hint">Only the last four digits will be shown after the card is saved.</p>
            <label className="field"><span>Name on card</span><input className="control" placeholder="Name as shown on card" /></label>
            <label className="field"><span>Card number</span><input className="control" defaultValue="0000 0000 0000 0000" /></label>
            <div className="pair">
              <label className="field"><span>Expiration date</span><input className="control" placeholder="MM / YY" /></label>
              <label className="field"><span>Security code</span><input className="control" placeholder="CVC" /></label>
            </div>
            <label className="check"><input type="checkbox" /> Make this my default payment method</label>
            <div className="step-nav-end"><Link className="btn btn-primary" to="/settings/payments/new">Save card</Link><button className="btn btn-night" type="button">Cancel</button></div>
          </article>
        </div>
        <div className="brief-side">
          <article className="panel">
            <h2>Billing information</h2>
            <p className="hint">These details appear on your invoices.</p>
            <label className="field"><span>Billing name</span><input className="control" defaultValue="Cedar & Co." /></label>
            <label className="field"><span>Billing email</span><input className="control" defaultValue="billing@cedar.example" /></label>
            <label className="field"><span>Billing address</span><input className="control" defaultValue="Amman, Jordan" /></label>
            <Link className="btn btn-night" to="/settings/billing">Save billing details</Link>
          </article>
          <article className="panel danger-box">
            <p className="eyebrow">Confirmation state</p>
            <h2>Remove Mastercard ending in 1881?</h2>
            <p>Visa ending in 4242 will remain your default. Past invoices won’t change.</p>
            <div className="step-nav-end"><button className="btn btn-night" type="button">Cancel</button><button className="text-danger" type="button">Remove card</button></div>
          </article>
        </div>
      </div>
    </SettingsShell>
  );
}

export function AddPaymentMethod() {
  return (
    <SettingsShell active="/settings/payments">
      <Head kicker="Payments / Add method" title="Add payment method" lede="Add a card for milestone funding and other client payments." />
      <div className="brief-layout">
        <div className="stack">
          <article className="panel">
            <h2>Card details</h2>
            <label className="field"><span>Cardholder name</span><input className="control" defaultValue="Samira Saleh" /></label>
            <label className="field"><span>Card number</span><input className="control" defaultValue="**** **** **** 4242" /></label>
            <p className="hint">Enter the full card number before saving.</p>
            <div className="pair">
              <label className="field"><span>Expiry date</span><input className="control" placeholder="MM / YY" /></label>
              <label className="field"><span>Security code</span><input className="control" placeholder="CVC" /></label>
            </div>
          </article>
          <article className="panel">
            <h2>Billing address</h2>
            <label className="field"><span>Address line 1</span><input className="control" defaultValue="14 Market Street" /></label>
            <div className="pair">
              <label className="field"><span>City</span><input className="control" defaultValue="Amman" /></label>
              <label className="field"><span>Postal code</span><input className="control" defaultValue="11118" /></label>
            </div>
            <label className="field"><span>Country</span><select className="control" defaultValue="Jordan"><option>Jordan</option></select></label>
            <label className="check"><input type="checkbox" defaultChecked /> Use as the default payment method</label>
            <button className="btn btn-primary" type="button">Save payment method</button>
          </article>
        </div>
        <article className="panel">
          <p className="eyebrow">After saving</p>
          <p>Visa ending in 4242 is available for future payments. Adding a method does not fund a project.</p>
        </article>
      </div>
    </SettingsShell>
  );
}

export function BillingInformation() {
  return (
    <SettingsShell active="/settings/payments">
      <Head kicker="Payments / Billing" title="Billing information" lede="Set the information JOBEX uses on receipts and invoices." />
      <div className="brief-layout">
        <div className="stack">
          <article className="panel">
            <h2>Invoice details</h2>
            <label className="field"><span>Billing type</span><select className="control" defaultValue="Company"><option>Company</option><option>Individual</option></select></label>
            <label className="field"><span>Legal name</span><input className="control" defaultValue="Cedar & Co." /></label>
            <label className="field"><span>Invoice email</span><input className="control" defaultValue="billing@cedar.example" /></label>
            <label className="field"><span>Company tax ID (optional)</span><input className="control" placeholder="Enter a tax ID" /></label>
          </article>
          <article className="panel">
            <h2>Billing address</h2>
            <label className="field"><span>Address line 1</span><input className="control" defaultValue="14 Market Street" /></label>
            <label className="field"><span>Address line 2 (optional)</span><input className="control" defaultValue="Suite 202" /></label>
            <div className="pair">
              <label className="field"><span>City</span><input className="control" defaultValue="Amman" /></label>
              <label className="field"><span>Postal code</span><input className="control" defaultValue="11118" /></label>
            </div>
            <label className="field"><span>Country</span><select className="control" defaultValue="Jordan"><option>Jordan</option></select></label>
            <button className="btn btn-primary" type="button">Save billing information</button>
          </article>
        </div>
        <article className="panel">
          <h2>Invoice preferences</h2>
          <div className="spread"><div><strong>Email a copy of new invoices</strong><p className="hint">Send copies to billing@cedar.example.</p></div><label className="switch">On<input type="checkbox" defaultChecked /></label></div>
          <div className="spread"><div><strong>Include legal company information</strong><p className="hint">Applies to future invoices.</p></div><label className="switch">On<input type="checkbox" defaultChecked /></label></div>
        </article>
      </div>
    </SettingsShell>
  );
}

export function LanguagePreferences() {
  return (
    <SettingsShell active="/settings/language">
      <Head kicker="Account / Regional settings" title="Language & preferences" lede="Choose the language, currency, and regional formats you prefer." />
      <div className="brief-layout">
        <article className="panel">
          <h2>Regional formats</h2>
          <label className="field"><span>Display language</span><select className="control" defaultValue="English"><option>English</option><option>العربية</option></select></label>
          <label className="field"><span>Preferred currency</span><select className="control" defaultValue="USD — US dollar"><option>USD — US dollar</option></select></label>
          <label className="field"><span>Country or region</span><select className="control" defaultValue="Jordan"><option>Jordan</option></select></label>
          <div className="pair">
            <label className="field"><span>Time zone</span><select className="control" defaultValue="Asia/Amman (UTC+03:00)"><option>Asia/Amman (UTC+03:00)</option></select></label>
            <label className="field"><span>Date format</span><select className="control" defaultValue="DD MMM YYYY"><option>DD MMM YYYY</option></select></label>
          </div>
          <button className="btn btn-primary" type="button">Save language & preferences</button>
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
  return (
    <SettingsShell active="/settings/privacy">
      <Head kicker="Account / Privacy" title="Privacy settings" lede="Manage who can see your information and how JOBEX can use it." />
      <div className="brief-layout">
        <article className="panel">
          <h2>Profile and communication</h2>
          <div className="mile spread"><div><strong>Profile visibility</strong><p className="hint">Control whether marketplace visitors can find your public profile.</p></div><span className="tag">Public</span></div>
          <div className="mile spread"><div><strong>Direct messages</strong><p className="hint">Allow messages from verified clients and existing collaborators.</p></div><span className="tag">Limited</span></div>
          <div className="spread"><div><strong>Marketplace news</strong><p className="hint">Allow optional communications about new services.</p></div><label className="switch">Off<input type="checkbox" /></label></div>
          <button className="btn btn-primary" type="button">Save privacy settings</button>
        </article>
        <article className="panel">
          <h2>Account data</h2>
          <div className="spread"><div><strong>Export a copy</strong><p>Request your profile, messages, and account records.</p></div><button className="btn btn-night" type="button">Request</button></div>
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
          <h2>Before deactivating</h2>
          <p>You’ll lose access to your workspace. Existing contract records and invoices will be retained as required.</p>
          <div className="danger-box">
            <strong>Active work comes first</strong>
            <p>You have an active Shopify storefront redesign contract. Close or resolve it before you can deactivate.</p>
          </div>
          <label className="field"><span>Reason for deactivation</span><select className="control" defaultValue="Taking a break"><option>Taking a break</option><option>No longer need JOBEX</option></select></label>
          <label className="field"><span>Additional context (optional)</span><textarea className="control" placeholder="Tell us what could have improved your experience." /></label>
          <label className="check"><input type="checkbox" /> I understand I will no longer be able to access my workspace.</label>
          <div className="step-nav-end"><button className="btn btn-primary" type="button">Keep account</button><button className="btn btn-night" type="button" disabled>Deactivate account</button></div>
          <p className="field-error">Deactivation is unavailable while you have an active contract.</p>
        </article>
        <div className="brief-side">
          <article className="panel">
            <h2>Contract to resolve</h2>
            <strong>Shopify storefront redesign</strong>
            <p className="hint">Omar Nasser · Active · Jun 8–29</p>
            <Link className="btn btn-night" to="/work/shopify-redesign/contract">View active contract</Link>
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
