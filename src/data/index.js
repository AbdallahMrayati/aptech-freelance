export const categories = [
  { id: "design", index: "01", name: "Design & creative", blurb: "Brand identity, UX design, illustration" },
  { id: "web", index: "02", name: "Web development", blurb: "Shopify, CMS, responsive sites, integrations" },
  { id: "writing", index: "03", name: "Writing & translation", blurb: "Copywriting, editing, Arabic localization" },
  { id: "marketing", index: "04", name: "Digital marketing", blurb: "SEO, paid ads, email campaigns" },
  { id: "video", index: "05", name: "Video & animation", blurb: "Editing, motion, explainers" },
  { id: "data", index: "06", name: "Data & analytics", blurb: "Dashboards, research, reporting" },
  { id: "business", index: "07", name: "Business support", blurb: "Admin, operations, bookkeeping" },
  { id: "mobile", index: "08", name: "Mobile development", blurb: "iOS, Android, cross-platform apps" }
];

export const freelancers = [
  {
    id: "maya",
    name: "Maya Haddad",
    role: "Product designer",
    category: "design",
    skills: ["UX research", "Prototyping", "Figma"],
    rating: 4.9,
    reviews: 22,
    availability: "Available next week",
    rate: 65,
    city: "Amman",
    photo: "/images/maya.png",
    summary: "Designs product flows that stay clear from the first brief through the handoff."
  },
  {
    id: "omar",
    name: "Omar Nasser",
    role: "Full-stack developer",
    category: "web",
    skills: ["Shopify", "Liquid", "React"],
    rating: 4.9,
    reviews: 34,
    availability: "Available now",
    rate: 70,
    city: "Dubai",
    photo: "/images/omar.png",
    summary: "I build Shopify storefronts and React apps for small teams. My process starts with a storefront audit, then uses a staging theme so clients can review before launch."
  },
  {
    id: "lina",
    name: "Lina Mansour",
    role: "Arabic copywriter",
    category: "writing",
    skills: ["Localization", "UX writing", "SEO"],
    rating: 4.8,
    reviews: 21,
    availability: "Available this week",
    rate: 45,
    city: "Cairo",
    photo: "/images/lina.png",
    summary: "Writes Arabic and English product copy with a short path from brief to published lines."
  },
  {
    id: "amira",
    name: "Amira Haddad",
    role: "Brand & UI designer",
    category: "design",
    skills: ["Figma", "Branding", "Arabic UI"],
    rating: 5,
    reviews: 16,
    availability: "Available from next week",
    rate: 80,
    city: "Beirut",
    summary: "Brand systems and product UI for early-stage startups, in English and Arabic."
  }
];

export const projects = [
  {
    id: "shopify-redesign",
    title: "Shopify storefront redesign",
    category: "web",
    budget: "$800–$1,200",
    timing: "3 weeks",
    place: "Remote",
    status: "Open",
    skills: ["Shopify", "Liquid", "Checkout"],
    summary: "Refresh product pages and simplify checkout for a specialty store.",
    client: "Specialty goods",
    image: "/images/storefront.png"
  },
  {
    id: "arabic-onboarding",
    title: "Arabic onboarding copy",
    category: "writing",
    budget: "$250–$400",
    timing: "1 week",
    place: "Remote",
    status: "Open",
    skills: ["Arabic localization", "UX writing"],
    summary: "Adapt a mobile app's onboarding and help text for Arabic-speaking users.",
    client: "Product team"
  },
  {
    id: "sales-dashboard",
    title: "Monthly sales dashboard",
    category: "data",
    budget: "$450–$700",
    timing: "2 weeks",
    place: "Remote",
    status: "Closing soon",
    skills: ["Dashboards", "Reporting"],
    summary: "Combine sales exports into a dashboard the team can update each month.",
    client: "Wholesale team"
  },
  {
    id: "shopify-migration",
    title: "Shopify catalog migration",
    category: "web",
    budget: "$600–$900",
    timing: "3 weeks",
    place: "Remote",
    status: "Open",
    skills: ["Shopify", "Catalog", "Redirects"],
    summary: "Move product records and redirects to a new Shopify store.",
    client: "Retail team"
  },
  {
    id: "fintech-identity",
    title: "Brand identity for a fintech app",
    category: "design",
    budget: "$3,000–$5,000",
    timing: "2 weeks",
    place: "Remote",
    status: "Proposal window open",
    skills: ["Branding", "Figma", "Motion"],
    summary: "Shape a clear, confident identity for a personal finance app.",
    client: "Northline"
  }
];

export const messages = [
  { id: 1, from: "Northline", text: "The first milestone is the logo system and the app icon.", time: "2h" },
  { id: 2, from: "Maya Haddad", text: "I can share two directions by Thursday.", time: "1h" }
];

export const clientProjects = [
  { name: "Brand identity", status: "In review", tone: "slate" },
  { name: "Checkout redesign", status: "In progress", tone: "night" },
  { name: "Website copy", status: "Completed", tone: "success" }
];

export const onboardingSteps = [
  "Personal information",
  "Professional specialization",
  "Skills",
  "Experience",
  "Hourly rate",
  "Portfolio",
  "Availability",
  "Profile preview"
];

export const briefSteps = [
  "Title & category",
  "Description",
  "Required skills",
  "Deliverables",
  "Budget & pricing",
  "Timeline & experience",
  "Review & publication"
];

export const map = [
  {
    id: "A",
    name: "Public Marketplace",
    items: [
      ["/", "Homepage"],
      ["/talent", "Find talent"],
      ["/talent/omar", "Freelancer profile"],
      ["/projects", "Browse projects"],
      ["/projects/shopify-redesign", "Project details"],
      ["/categories", "Service categories"],
      ["/categories/web", "Category details"],
      ["/search?q=shopify", "Search results"],
      ["/how-it-works", "How JOBEX works"],
      ["/about", "About JOBEX"],
      ["/trust", "Trust & safety"],
      ["/help", "Help center"],
      ["/help/milestones", "Help article"],
      ["/contact", "Contact us"],
      ["/terms", "Terms of service"],
      ["/privacy", "Privacy policy"],
      ["/pricing", "Pricing"]
    ]
  },
  {
    id: "B",
    name: "Authentication & Onboarding",
    items: [
      ["/sign-in", "Sign in"],
      ["/create-account", "Create account"],
      ["/verify-email", "Email verification"],
      ["/forgot-password", "Forgot password"],
      ["/reset-password", "Reset password"],
      ["/onboarding/client", "Client onboarding"],
      ["/onboarding/freelancer/1", "01 Personal information"],
      ["/onboarding/freelancer/2", "02 Professional specialization"],
      ["/onboarding/freelancer/3", "03 Skills"],
      ["/onboarding/freelancer/4", "04 Experience"],
      ["/onboarding/freelancer/5", "05 Hourly rate"],
      ["/onboarding/freelancer/6", "06 Portfolio"],
      ["/onboarding/freelancer/7", "07 Availability"],
      ["/onboarding/freelancer/8", "08 Profile preview"],
      ["/welcome", "Welcome & account completion"]
    ]
  },
  {
    id: "C",
    name: "Client Workspace",
    items: [
      ["/client", "Client dashboard"],
      ["/client/post", "Post a project"],
      ["/client/projects", "My projects"],
      ["/client/projects/shopify-redesign", "Manage project"],
      ["/client/proposals", "Received proposals"],
      ["/client/proposals/maya", "Proposal details"],
      ["/client/compare", "Compare proposals"],
      ["/client/talent", "Compare freelancers"],
      ["/client/saved", "Saved freelancers"],
      ["/client/invite", "Invite freelancer"],
      ["/client/hire", "Hire freelancer"],
      ["/client/contracts", "Client contracts"],
      ["/client/payments", "Client payments"],
      ["/client/invoices/1008", "Invoice details"]
    ]
  },
  {
    id: "D",
    name: "Freelancer Workspace",
    items: [
      ["/freelancer", "Freelancer dashboard"],
      ["/freelancer/profile", "Edit profile"],
      ["/freelancer/portfolio", "Portfolio management"],
      ["/freelancer/portfolio/new", "Add portfolio project"],
      ["/freelancer/recommended", "Recommended projects"],
      ["/freelancer/proposals/new", "Submit proposal"],
      ["/freelancer/proposals", "My proposals"],
      ["/freelancer/invitations", "Project invitations"],
      ["/freelancer/saved", "Saved projects"],
      ["/freelancer/contracts", "My contracts"],
      ["/freelancer/earnings", "Freelancer earnings"],
      ["/freelancer/withdraw", "Withdraw funds"],
      ["/freelancer/performance", "Freelancer performance"]
    ]
  },
  {
    id: "E",
    name: "Collaboration & Project Management",
    items: [
      ["/work/shopify-redesign", "Project workspace"],
      ["/work/shopify-redesign/timeline", "Project timeline"],
      ["/work/shopify-redesign/milestones", "Milestone management"],
      ["/work/shopify-redesign/milestones/1", "Milestone details"],
      ["/work/shopify-redesign/submit", "Submit milestone"],
      ["/work/shopify-redesign/review", "Review milestone"],
      ["/work/shopify-redesign/messages", "Messages"],
      ["/work/shopify-redesign/files", "Shared files"],
      ["/work/shopify-redesign/delivery", "Project delivery"],
      ["/work/shopify-redesign/revisions", "Request revisions"],
      ["/work/shopify-redesign/complete", "Project completion"],
      ["/work/shopify-redesign/reviews", "Reviews & feedback"],
      ["/work/shopify-redesign/contract", "Contract details"],
      ["/resolution", "Resolution center"],
      ["/support", "Support"],
      ["/notifications", "Notifications"]
    ]
  },
  {
    id: "F",
    name: "Account & Settings",
    items: [
      ["/settings", "Account settings"],
      ["/settings/profile", "Public profile settings"],
      ["/settings/security", "Security settings"],
      ["/settings/password", "Change password"],
      ["/settings/2fa", "Two-factor authentication"],
      ["/settings/identity", "Identity verification"],
      ["/settings/notifications", "Notification preferences"],
      ["/settings/payments", "Payment methods"],
      ["/settings/payments/new", "Add payment method"],
      ["/settings/billing", "Billing information"],
      ["/settings/language", "Language & preferences"],
      ["/settings/privacy", "Privacy settings"],
      ["/settings/deactivate", "Account deactivation"]
    ]
  },
  {
    id: "G",
    name: "System States",
    items: [
      ["/states/empty-search", "Empty search results"],
      ["/states/empty-client", "Empty client dashboard"],
      ["/states/empty-freelancer", "Empty freelancer dashboard"],
      ["/states/empty-projects", "Empty projects"],
      ["/states/empty-proposals", "Empty proposals"],
      ["/states/empty-messages", "Empty messages"],
      ["/states/empty-notifications", "Empty notifications"],
      ["/states/empty-saved-freelancers", "Empty saved freelancers"],
      ["/states/empty-saved-projects", "Empty saved projects"],
      ["/states/empty-portfolio", "Empty portfolio"],
      ["/states/loading-dashboard", "Loading skeleton — Dashboard"],
      ["/states/loading-projects", "Loading skeleton — Project cards"],
      ["/states/loading-talent", "Loading skeleton — Freelancer cards"],
      ["/states/loading", "Loading skeleton — Homepage"],
      ["/states/validation", "Form validation errors"],
      ["/states/success", "Successful form submission"],
      ["/states/registered", "Successful registration"],
      ["/states/profile-updated", "Successful profile update"],
      ["/states/published", "Successful project publication"],
      ["/states/proposal-sent", "Successful proposal submission"],
      ["/states/hired", "Successful hiring"],
      ["/states/paid", "Successful payment"],
      ["/states/payment-failed", "Payment failure"],
      ["/states/withdraw-confirm", "Withdrawal confirmation"],
      ["/states/upload", "File upload progress"],
      ["/states/upload-failed", "File upload failure"],
      ["/states/delete", "Delete confirmation"],
      ["/states/unsaved", "Unsaved changes warning"],
      ["/states/session", "Session expired"],
      ["/states/verify-pending", "Account verification pending"],
      ["/states/verify-success", "Account verification successful"],
      ["/states/denied", "Access denied"],
      ["/states/offline", "Network connection error"],
      ["/states/error", "General system error"],
      ["/states/not-found", "404"],
      ["/states/maintenance", "Maintenance"]
    ]
  }
];
