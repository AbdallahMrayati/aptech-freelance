import { Navigate, Route, Routes } from "react-router-dom";
import { DesignSystem, Pricing, ScreenMap } from "./pages";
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
      <Route path="/onboarding/client" element={<ClientOnboarding />} />
      <Route path="/onboarding/freelancer/:step" element={<FreelancerOnboarding />} />
      <Route path="/welcome" element={<Welcome />} />

      <Route path="/client" element={<ClientHome />} />
      <Route path="/client/post" element={<PostProject />} />
      <Route path="/client/published" element={<ProjectPublished />} />
      <Route path="/client/projects" element={<MyProjects />} />
      <Route path="/client/projects/:id/edit" element={<EditProject />} />
      <Route path="/client/projects/:id" element={<ManageProject />} />
      <Route path="/client/proposals" element={<Proposals />} />
      <Route path="/client/proposals/:id" element={<ProposalDetail />} />
      <Route path="/client/compare" element={<CompareProposals />} />
      <Route path="/client/talent" element={<CompareFreelancers />} />
      <Route path="/client/saved" element={<SavedFreelancers />} />
      <Route path="/client/invite" element={<InviteFreelancer />} />
      <Route path="/client/hire" element={<HireFreelancer />} />
      <Route path="/client/contracts" element={<ClientContracts />} />
      <Route path="/client/payments" element={<ClientPayments />} />
      <Route path="/client/invoices/:id" element={<InvoiceDetails />} />

      <Route path="/freelancer" element={<FreelancerHome />} />
      <Route path="/freelancer/profile" element={<EditProfile />} />
      <Route path="/freelancer/portfolio" element={<Portfolio />} />
      <Route path="/freelancer/portfolio/new" element={<AddPortfolio />} />
      <Route path="/freelancer/portfolio/:id" element={<PortfolioDetail />} />
      <Route path="/freelancer/recommended" element={<Recommended />} />
      <Route path="/freelancer/proposals/new" element={<SubmitProposal />} />
      <Route path="/freelancer/proposals/submitted" element={<ProposalSubmitted />} />
      <Route path="/freelancer/proposals/:id/edit" element={<EditProposal />} />
      <Route path="/freelancer/proposals" element={<MyProposals />} />
      <Route path="/freelancer/invitations" element={<Invitations />} />
      <Route path="/freelancer/saved" element={<SavedProjects />} />
      <Route path="/freelancer/contracts" element={<FreelancerContracts />} />
      <Route path="/freelancer/earnings" element={<Earnings />} />
      <Route path="/freelancer/withdraw" element={<Withdraw />} />
      <Route path="/freelancer/performance" element={<Performance />} />

      <Route path="/work/:id" element={<ProjectWorkspace />} />
      <Route path="/work/:id/timeline" element={<ProjectTimeline />} />
      <Route path="/work/:id/milestones" element={<MilestoneManagement />} />
      <Route path="/work/:id/milestones/:mid/submit" element={<SubmitMilestone />} />
      <Route path="/work/:id/milestones/:mid/review" element={<ReviewMilestone />} />
      <Route path="/work/:id/milestones/:mid" element={<MilestoneDetail />} />
      <Route path="/work/:id/messages" element={<Messages />} />
      <Route path="/work/:id/files" element={<SharedFiles />} />
      <Route path="/work/:id/delivery" element={<ProjectDelivery />} />
      <Route path="/work/:id/revisions" element={<RequestRevisions />} />
      <Route path="/work/:id/complete" element={<ProjectCompletion />} />
      <Route path="/work/:id/reviews" element={<Reviews />} />
      <Route path="/work/:id/contract" element={<ContractDetails />} />
      <Route path="/resolution" element={<Resolution />} />
      <Route path="/support" element={<SupportTicket />} />
      <Route path="/support/:id" element={<SupportTicket />} />
      <Route path="/notifications" element={<Notifications />} />
      <Route path="/settings" element={<AccountSettings />} />
      <Route path="/settings/profile" element={<PublicProfileSettings />} />
      <Route path="/settings/security" element={<SecuritySettings />} />
      <Route path="/settings/password" element={<ChangePassword />} />
      <Route path="/settings/2fa" element={<TwoFactor />} />
      <Route path="/settings/identity" element={<IdentityVerification />} />
      <Route path="/settings/notifications" element={<NotificationPreferences />} />
      <Route path="/settings/payments" element={<PaymentMethods />} />
      <Route path="/settings/payments/new" element={<AddPaymentMethod />} />
      <Route path="/settings/billing" element={<BillingInformation />} />
      <Route path="/settings/language" element={<LanguagePreferences />} />
      <Route path="/settings/privacy" element={<PrivacySettings />} />
      <Route path="/settings/deactivate" element={<AccountDeactivation />} />
      <Route path="/states/:code" element={<StateRoute />} />
      <Route path="*" element={<Navigate to="/states/not-found" replace />} />
    </Routes>
  );
}
