import { Navigate, Route, Routes } from "react-router-dom";
import { DesignSystem, Pricing, ScreenMap } from "./pages";
import { RequireAccess } from "./shared/RequireAccess";
import {
  ClientOnboarding, CreateAccount, Forgot, FreelancerOnboarding, Reset, SignIn, VerifyEmail, Welcome
} from "./features/auth";
import {
  ClientContracts, ClientHome, ClientPayments, CompareFreelancers, CompareProposals,
  EditProject, HireFreelancer, InviteFreelancer, InvoiceDetails, ManageProject,
  MyProjects, PostProject, ProjectPublished, ProposalDetail, Proposals, SavedFreelancers
} from "./features/client";
import {
  AddPortfolio, Earnings, EditProfile, EditProposal, FreelancerContracts, FreelancerHome,
  Invitations, MyProposals, Performance, Portfolio, PortfolioDetail, ProposalSubmitted,
  Recommended, SavedProjects, SubmitProposal, Withdraw
} from "./features/freelancer";
import {
  About, Categories, Category, Contact, Help, HelpArticle, Home, How, Privacy, Profile,
  ProjectDetail, Projects, SearchPage, Talent, Terms, Trust
} from "./features/public";
import {
  ContractDetails, Messages, MilestoneDetail, MilestoneManagement, Notifications,
  ProjectCompletion, ProjectDelivery, ProjectTimeline, ProjectWorkspace, RequestRevisions,
  Resolution, ReviewMilestone, Reviews, SharedFiles, SubmitMilestone, SupportTicket
} from "./features/workspace";
import {
  AccountDeactivation, AccountSettings, AddPaymentMethod, BillingInformation, ChangePassword,
  IdentityVerification, LanguagePreferences, NotificationPreferences, PaymentMethods,
  PrivacySettings, PublicProfileSettings, SecuritySettings, TwoFactor
} from "./features/settings";
import { StateRoute } from "./features/states";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/talent" element={<Talent />} />
      <Route path="/talent/:id" element={<Profile />} />
      <Route path="/projects" element={<Projects />} />
      <Route path="/projects/:id" element={<ProjectDetail />} />
      <Route path="/categories" element={<Categories />} />
      <Route path="/categories/:id" element={<Category />} />
      <Route path="/search" element={<SearchPage />} />
      <Route path="/how-it-works" element={<How />} />
      <Route path="/about" element={<About />} />
      <Route path="/trust" element={<Trust />} />
      <Route path="/help" element={<Help />} />
      <Route path="/help/milestones" element={<HelpArticle />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/pricing" element={<Pricing />} />
      <Route path="/design-system" element={<DesignSystem />} />
      <Route path="/map" element={<ScreenMap />} />

      <Route path="/sign-in" element={<SignIn />} />
      <Route path="/create-account" element={<CreateAccount />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/forgot-password" element={<Forgot />} />
      <Route path="/reset-password" element={<Reset />} />
      <Route path="/onboarding/client" element={<RequireAccess role="client"><ClientOnboarding /></RequireAccess>} />
      <Route path="/onboarding/freelancer/:step" element={<RequireAccess role="freelancer"><FreelancerOnboarding /></RequireAccess>} />
      <Route path="/welcome" element={<RequireAccess><Welcome /></RequireAccess>} />

      <Route path="/client" element={<RequireAccess role="client"><ClientHome /></RequireAccess>} />
      <Route path="/client/post" element={<RequireAccess role="client"><PostProject /></RequireAccess>} />
      <Route path="/client/published" element={<RequireAccess role="client"><ProjectPublished /></RequireAccess>} />
      <Route path="/client/projects" element={<RequireAccess role="client"><MyProjects /></RequireAccess>} />
      <Route path="/client/projects/:id/edit" element={<RequireAccess role="client"><EditProject /></RequireAccess>} />
      <Route path="/client/projects/:id" element={<RequireAccess role="client"><ManageProject /></RequireAccess>} />
      <Route path="/client/proposals" element={<RequireAccess role="client"><Proposals /></RequireAccess>} />
      <Route path="/client/proposals/:id" element={<RequireAccess role="client"><ProposalDetail /></RequireAccess>} />
      <Route path="/client/compare" element={<RequireAccess role="client"><CompareProposals /></RequireAccess>} />
      <Route path="/client/talent" element={<RequireAccess role="client"><CompareFreelancers /></RequireAccess>} />
      <Route path="/client/saved" element={<RequireAccess role="client"><SavedFreelancers /></RequireAccess>} />
      <Route path="/client/invite" element={<RequireAccess role="client"><InviteFreelancer /></RequireAccess>} />
      <Route path="/client/hire" element={<RequireAccess role="client"><HireFreelancer /></RequireAccess>} />
      <Route path="/client/contracts" element={<RequireAccess role="client"><ClientContracts /></RequireAccess>} />
      <Route path="/client/payments" element={<RequireAccess role="client"><ClientPayments /></RequireAccess>} />
      <Route path="/client/invoices/:id" element={<RequireAccess role="client"><InvoiceDetails /></RequireAccess>} />

      <Route path="/freelancer" element={<RequireAccess role="freelancer"><FreelancerHome /></RequireAccess>} />
      <Route path="/freelancer/profile" element={<RequireAccess role="freelancer"><EditProfile /></RequireAccess>} />
      <Route path="/freelancer/portfolio" element={<RequireAccess role="freelancer"><Portfolio /></RequireAccess>} />
      <Route path="/freelancer/portfolio/new" element={<RequireAccess role="freelancer"><AddPortfolio /></RequireAccess>} />
      <Route path="/freelancer/portfolio/:id" element={<RequireAccess role="freelancer"><PortfolioDetail /></RequireAccess>} />
      <Route path="/freelancer/recommended" element={<RequireAccess role="freelancer"><Recommended /></RequireAccess>} />
      <Route path="/freelancer/proposals/new" element={<RequireAccess role="freelancer"><SubmitProposal /></RequireAccess>} />
      <Route path="/freelancer/proposals/submitted" element={<RequireAccess role="freelancer"><ProposalSubmitted /></RequireAccess>} />
      <Route path="/freelancer/proposals/:id/edit" element={<RequireAccess role="freelancer"><EditProposal /></RequireAccess>} />
      <Route path="/freelancer/proposals" element={<RequireAccess role="freelancer"><MyProposals /></RequireAccess>} />
      <Route path="/freelancer/invitations" element={<RequireAccess role="freelancer"><Invitations /></RequireAccess>} />
      <Route path="/freelancer/saved" element={<RequireAccess role="freelancer"><SavedProjects /></RequireAccess>} />
      <Route path="/freelancer/contracts" element={<RequireAccess role="freelancer"><FreelancerContracts /></RequireAccess>} />
      <Route path="/freelancer/earnings" element={<RequireAccess role="freelancer"><Earnings /></RequireAccess>} />
      <Route path="/freelancer/withdraw" element={<RequireAccess role="freelancer"><Withdraw /></RequireAccess>} />
      <Route path="/freelancer/performance" element={<RequireAccess role="freelancer"><Performance /></RequireAccess>} />

      <Route path="/work/:id" element={<RequireAccess><ProjectWorkspace /></RequireAccess>} />
      <Route path="/work/:id/timeline" element={<RequireAccess><ProjectTimeline /></RequireAccess>} />
      <Route path="/work/:id/milestones" element={<RequireAccess><MilestoneManagement /></RequireAccess>} />
      <Route path="/work/:id/milestones/:mid/submit" element={<RequireAccess><SubmitMilestone /></RequireAccess>} />
      <Route path="/work/:id/milestones/:mid/review" element={<RequireAccess><ReviewMilestone /></RequireAccess>} />
      <Route path="/work/:id/milestones/:mid" element={<RequireAccess><MilestoneDetail /></RequireAccess>} />
      <Route path="/work/:id/messages" element={<RequireAccess><Messages /></RequireAccess>} />
      <Route path="/work/:id/files" element={<RequireAccess><SharedFiles /></RequireAccess>} />
      <Route path="/work/:id/delivery" element={<RequireAccess><ProjectDelivery /></RequireAccess>} />
      <Route path="/work/:id/revisions" element={<RequireAccess><RequestRevisions /></RequireAccess>} />
      <Route path="/work/:id/complete" element={<RequireAccess><ProjectCompletion /></RequireAccess>} />
      <Route path="/work/:id/reviews" element={<RequireAccess><Reviews /></RequireAccess>} />
      <Route path="/work/:id/contract" element={<RequireAccess><ContractDetails /></RequireAccess>} />
      <Route path="/resolution" element={<RequireAccess><Resolution /></RequireAccess>} />
      <Route path="/support" element={<RequireAccess><SupportTicket /></RequireAccess>} />
      <Route path="/support/:id" element={<RequireAccess><SupportTicket /></RequireAccess>} />
      <Route path="/notifications" element={<RequireAccess><Notifications /></RequireAccess>} />
      <Route path="/settings" element={<RequireAccess><AccountSettings /></RequireAccess>} />
      <Route path="/settings/profile" element={<RequireAccess><PublicProfileSettings /></RequireAccess>} />
      <Route path="/settings/security" element={<RequireAccess><SecuritySettings /></RequireAccess>} />
      <Route path="/settings/password" element={<RequireAccess><ChangePassword /></RequireAccess>} />
      <Route path="/settings/2fa" element={<RequireAccess><TwoFactor /></RequireAccess>} />
      <Route path="/settings/identity" element={<RequireAccess><IdentityVerification /></RequireAccess>} />
      <Route path="/settings/notifications" element={<RequireAccess><NotificationPreferences /></RequireAccess>} />
      <Route path="/settings/payments" element={<RequireAccess><PaymentMethods /></RequireAccess>} />
      <Route path="/settings/payments/new" element={<RequireAccess><AddPaymentMethod /></RequireAccess>} />
      <Route path="/settings/billing" element={<RequireAccess><BillingInformation /></RequireAccess>} />
      <Route path="/settings/language" element={<RequireAccess><LanguagePreferences /></RequireAccess>} />
      <Route path="/settings/privacy" element={<RequireAccess><PrivacySettings /></RequireAccess>} />
      <Route path="/settings/deactivate" element={<RequireAccess><AccountDeactivation /></RequireAccess>} />
      <Route path="/states/:code" element={<StateRoute />} />
      <Route path="*" element={<Navigate to="/states/not-found" replace />} />
    </Routes>
  );
}
