import { Link } from "react-router-dom";
import { ArrowLeft, ChevronRight, FileText, ShieldCheck } from "lucide-react";

import nembloLogo from "../assets/nemblo-logo.png";

const PRIVACY_SECTIONS = [
  {
    id: "introduction",
    title: "Introduction",
    content: (
      <>
        <p>
          Nemblo HR is an internal web application used by [Company Name]
          ("the Company", "we", "us") to manage employee records,
          attendance, leave and company assets. This policy explains what
          personal data we collect, why we collect it, how we protect it, and
          what rights you have.
        </p>
        <p>
          Nemblo HR is for authorised staff only. There is no public sign-up.
          Accounts are created by an HR/Admin user.
        </p>
      </>
    ),
  },
  {
    id: "who-this-applies-to",
    title: "Who this policy applies to",
    content: (
      <ul>
        <li>Employees: staff who use the Employee Portal.</li>
        <li>HR/Admin users: staff who manage records through the Admin Portal.</li>
      </ul>
    ),
  },
  {
    id: "data-we-collect",
    title: "Data we collect",
    content: (
      <>
        <div className="overflow-x-auto rounded-[10px] border border-[#E2E8F0]">
          <table className="w-full min-w-[580px] text-left text-[13px]">
            <thead className="bg-[#F8FAFC] text-[#334155]">
              <tr>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Examples</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-[#475569]">
              <tr><td className="px-4 py-3 font-medium text-[#1E293B]">Identity and contact details</td><td className="px-4 py-3">Full name, work email, phone number, address, employee ID, job title and department.</td></tr>
              <tr><td className="px-4 py-3 font-medium text-[#1E293B]">Account and security data</td><td className="px-4 py-3">Username, system-generated temporary password (stored securely, never in plain text), login times and IP address.</td></tr>
              <tr><td className="px-4 py-3 font-medium text-[#1E293B]">Attendance data</td><td className="px-4 py-3">Clock-in and clock-out times and attendance history.</td></tr>
              <tr><td className="px-4 py-3 font-medium text-[#1E293B]">Leave data</td><td className="px-4 py-3">Leave requests, leave type, dates, balances, and approval or decline decisions.</td></tr>
              <tr><td className="px-4 py-3 font-medium text-[#1E293B]">Asset data</td><td className="px-4 py-3">Company assets assigned to you, assignment dates and your feedback on assets.</td></tr>
              <tr><td className="px-4 py-3 font-medium text-[#1E293B]">Technical data</td><td className="px-4 py-3">Browser type, device type and error logs.</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          We do not intentionally collect sensitive data, such as health,
          religion or biometric data, in the MVP. If a leave reason contains
          such information, please share only what is necessary.
        </p>
      </>
    ),
  },
  {
    id: "why-we-use-data",
    title: "Why we use your data",
    content: <BulletList items={["To create and manage your employee account.", "To record attendance and calculate working time.", "To process leave requests and keep leave balances accurate.", "To track company assets and who is responsible for them.", "To keep the system secure and prevent unauthorised access.", "To meet legal, tax and employment obligations.", "To improve Nemblo HR."]} />,
  },
  {
    id: "legal-basis",
    title: "Legal basis",
    content: <p>We process your data because it is necessary to manage your employment contract, to comply with legal obligations, and for the Company&apos;s legitimate interest in running HR operations. Where the law requires your consent, we will ask for it separately. We handle personal data in line with the Nigeria Data Protection Act 2023 and other applicable laws. [Legal to confirm the applicable laws.]</p>,
  },
  {
    id: "who-can-see-data",
    title: "Who can see your data",
    content: <BulletList items={["You can see your own profile, attendance, leave and assigned assets.", "HR/Admin users can see and manage employee records based on their role.", "Technical staff may access data only when needed to maintain or support the system, under confidentiality duties.", "Service providers such as hosting, email and SMS vendors process data on our behalf under written agreements.", "We do not sell your personal data. We disclose it to third parties only when required by law or by a valid legal request."]} />,
  },
  { id: "storage-transfers", title: "Data storage and transfers", content: <p>Data is stored in [hosting provider and country]. If data is transferred outside Nigeria, we will make sure the destination offers adequate protection or that suitable safeguards are in place.</p> },
  { id: "retention", title: "Data retention", content: <p>We keep your data while you are employed and for [number] years afterwards, or as long as the law requires. After that, it is deleted or anonymised. Deactivated accounts are retained for record-keeping and are not shown as active users.</p> },
  { id: "security", title: "Security", content: <><p>We use reasonable safeguards, including:</p><BulletList items={["Role-based access control (Admin and Employee roles).", "Encrypted passwords and encrypted connections (HTTPS).", "Forced password change on first login.", "Activity logging and regular backups."]} /><p>No system is completely secure. If a data breach affects you, we will notify you and the regulator as the law requires.</p></> },
  { id: "your-rights", title: "Your rights", content: <><p>You may ask to:</p><BulletList items={["Access the personal data we hold about you.", "Correct data that is wrong or incomplete.", "Request deletion, where the law allows.", "Object to or restrict certain processing.", "Receive a copy of your data in a common format.", "Withdraw consent, where processing is based on consent."]} /><p>Because HR records are managed centrally, some fields can only be edited by HR/Admin. Contact them to request changes.</p></> },
  { id: "cookies", title: "Cookies", content: <p>Nemblo HR uses only essential cookies and session tokens needed to keep you logged in. We do not use advertising cookies.</p> },
  { id: "privacy-contact", title: "Contact", content: <p>Data Protection Officer: [Name], [email], [phone]. HR/Admin Team: [email]. If you are not satisfied with our response, you may complain to the Nigeria Data Protection Commission.</p> },
  { id: "privacy-changes", title: "Changes to this policy", content: <p>We may update this policy. Significant changes will be communicated through the app or by email, and the version and effective date above will change.</p> },
];

const TERMS_SECTIONS = [
  { id: "acceptance", title: "Acceptance", content: <p>By logging in to Nemblo HR you agree to these Terms and to the Company&apos;s IT and HR policies. If you do not agree, do not use the system and contact HR/Admin.</p> },
  { id: "who-may-use", title: "Who may use Nemblo HR", content: <p>Nemblo HR is available only to current staff authorised by the Company. Accounts are created and managed by HR/Admin. You may not create your own account or share access with anyone.</p> },
  { id: "your-account", title: "Your account", content: <BulletList items={["You must change your temporary password at first login.", "Keep your password confidential and use a strong one.", "You are responsible for all activity under your account.", "Report a lost password or suspected unauthorised access to [IT/HR contact] immediately."]} /> },
  { id: "acceptable-use", title: "Acceptable use", content: <><p>You agree to:</p><BulletList items={["Use Nemblo HR only for legitimate work purposes.", "Provide accurate information in leave requests, asset feedback and profile data.", "Respect the privacy of colleagues."]} /><p>You agree not to:</p><BulletList items={["Access data or features you are not authorised to use.", "Attempt to bypass security, test vulnerabilities or disrupt the system.", "Upload harmful code or false or misleading information.", "Falsify attendance, leave or asset records.", "Copy or share employee data outside the system without approval."]} /></> },
  { id: "attendance-leave-assets", title: "Attendance, leave and assets", content: <BulletList items={["Attendance records shown in Nemblo HR are the Company&apos;s official record unless corrected by HR/Admin.", "Leave requests are not approved until HR/Admin approves them in the system. Approval or decline decisions are final unless reviewed by HR/Admin.", "Assets assigned to you remain Company property. You are responsible for caring for them and returning them when requested or when you leave the Company."]} /> },
  { id: "admin-responsibilities", title: "Admin responsibilities", content: <><p>HR/Admin users must:</p><BulletList items={["Access employee data only as needed for their duties.", "Keep data accurate and up to date.", "Not share data or credentials with unauthorised people.", "Follow the Company&apos;s data protection rules."]} /><p>Admin activity may be logged and reviewed.</p></> },
  { id: "monitoring", title: "Monitoring", content: <p>The Company may monitor system use, such as logins and changes made, for security, audit and compliance purposes, as described in the Privacy Policy.</p> },
  { id: "ownership", title: "Ownership", content: <p>Nemblo HR, its design, code and content belong to the Company [or its developers/licensors]. You receive a limited, non-transferable right to use it for your work. You may not copy, modify or reverse-engineer it.</p> },
  { id: "availability", title: "Availability and changes", content: <p>Nemblo HR is an MVP. We aim for reliable service but do not guarantee it will always be available or error-free. We may update, suspend or change features at any time, including for maintenance.</p> },
  { id: "suspension", title: "Suspension and termination", content: <p>The Company may suspend or deactivate your account if you breach these Terms, leave the Company, or if needed for security. Breaches may lead to disciplinary action under Company policy.</p> },
  { id: "liability", title: "Liability", content: <p>To the extent the law allows, the Company is not liable for indirect or incidental loss arising from using Nemblo HR, such as temporary downtime. Nothing in these Terms limits rights you have under employment or data protection law.</p> },
  { id: "governing-law", title: "Governing law", content: <p>These Terms are governed by the laws of the Federal Republic of Nigeria. [Legal to confirm jurisdiction.]</p> },
  { id: "terms-changes", title: "Changes and contact", content: <p>We may update these Terms. Continued use after an update means you accept the new version. Questions: [HR/Admin email].</p> },
];

function BulletList({ items }) {
  return <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>;
}

function PolicySection({ index, section }) {
  return (
    <section id={section.id} className="scroll-mt-24 border-t border-[#E2E8F0] pt-7 first:border-t-0 first:pt-0">
      <h3 className="text-[18px] font-bold tracking-[-0.01em] text-[#0F172A]">{index}. {section.title}</h3>
      <div className="mt-3.5 space-y-3.5 text-[14px] leading-7 text-[#475569] [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">{section.content}</div>
    </section>
  );
}

function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <header className="sticky top-0 z-20 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-9">
          <Link to="/login" className="inline-flex items-center gap-2.5 rounded-[8px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3247]/30">
            <img src={nembloLogo} alt="Nemblo HR" className="h-9 w-9 rounded-[8px] object-contain" />
            <span className="text-[19px] font-semibold tracking-[-0.02em] text-[#0F172A]">Nemblo <span className="text-[#233B53]">HR</span></span>
          </Link>
          <Link to="/login" className="inline-flex h-9 items-center gap-2 rounded-[8px] px-3 text-[13px] font-medium text-[#1E3247] hover:bg-[#F1F5F9] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3247]/30">
            <ArrowLeft className="h-4 w-4" strokeWidth={1.8} /> Back to login
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[1240px] px-4 py-8 sm:px-6 sm:py-11 lg:px-9 lg:py-14">
        <div className="max-w-[780px]">
          <div className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-[#1E3247] text-white"><ShieldCheck className="h-5 w-5" strokeWidth={1.8} /></div>
          <h1 className="mt-5 text-[30px] font-bold tracking-[-0.02em] text-[#0F172A] sm:text-[38px]">Privacy Policy &amp; Terms of Use</h1>
          <p className="mt-3 text-[15px] leading-6 text-[#475569]">How Nemblo HR handles employee information and the responsibilities that come with using the portal.</p>
          <div className="mt-5 inline-flex flex-wrap gap-x-3 gap-y-1 rounded-[8px] bg-[#EAF0F5] px-3 py-2 text-[12px] text-[#334155]"><span className="font-semibold">Version 1.0 (MVP)</span><span aria-hidden="true">•</span><span>Effective date: [DD Month YYYY]</span><span aria-hidden="true">•</span><span>Owner: [Company Name]</span></div>
        </div>

        <div className="mt-9 rounded-[12px] border border-[#CBD5E1] bg-white px-4 py-3.5 text-[13px] leading-5 text-[#475569] sm:px-5"><span className="font-semibold text-[#1E3247]">Draft for review.</span> Legal/Compliance and the Data Protection Officer must complete the bracketed fields before release.</div>

        <div className="mt-9 grid gap-8 lg:grid-cols-[245px_minmax(0,1fr)] lg:gap-12">
          <aside className="lg:sticky lg:top-24 lg:h-fit">
            <nav aria-label="Policy contents" className="rounded-[12px] border border-[#E2E8F0] bg-white p-4">
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#64748B]">On this page</p>
              <div className="mt-3 space-y-1"><a href="#privacy-policy" className="flex items-center gap-2 rounded-[7px] px-2.5 py-2 text-[13px] font-medium text-[#1E3247] hover:bg-[#F1F5F9]"><ShieldCheck className="h-4 w-4" /> Privacy Policy</a><a href="#terms-of-use" className="flex items-center gap-2 rounded-[7px] px-2.5 py-2 text-[13px] font-medium text-[#1E3247] hover:bg-[#F1F5F9]"><FileText className="h-4 w-4" /> Terms of Use</a></div>
            </nav>
          </aside>

          <div className="space-y-12">
            <article id="privacy-policy" className="scroll-mt-24 rounded-[12px] border border-[#E2E8F0] bg-white p-5 sm:p-8">
              <div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-[#EEF3F7] text-[#1E3247]"><ShieldCheck className="h-[18px] w-[18px]" /></div><div><h2 className="text-[22px] font-bold tracking-[-0.02em]">Privacy Policy</h2><p className="mt-0.5 text-[13px] text-[#64748B]">How we collect, use and protect your data.</p></div></div>
              <div className="mt-7 space-y-7">{PRIVACY_SECTIONS.map((section, index) => <PolicySection key={section.id} section={section} index={index + 1} />)}</div>
            </article>

            <article id="terms-of-use" className="scroll-mt-24 rounded-[12px] border border-[#E2E8F0] bg-white p-5 sm:p-8">
              <div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-[#EEF3F7] text-[#1E3247]"><FileText className="h-[18px] w-[18px]" /></div><div><h2 className="text-[22px] font-bold tracking-[-0.02em]">Terms of Use</h2><p className="mt-0.5 text-[13px] text-[#64748B]">The conditions for authorised use of Nemblo HR.</p></div></div>
              <div className="mt-7 space-y-7">{TERMS_SECTIONS.map((section, index) => <PolicySection key={section.id} section={section} index={index + 1} />)}</div>
            </article>

            <section className="rounded-[12px] bg-[#1E3247] p-5 text-white sm:p-7"><h2 className="text-[18px] font-bold">Questions about this policy?</h2><p className="mt-2 max-w-[62ch] text-[14px] leading-6 text-white/80">Contact the HR/Admin team or the Data Protection Officer using the contact details supplied by your organisation.</p><Link to="/login" className="mt-5 inline-flex items-center gap-2 text-[13px] font-semibold text-white hover:underline">Return to Nemblo HR <ChevronRight className="h-4 w-4" /></Link></section>
          </div>
        </div>
      </main>
    </div>
  );
}

export default PrivacyPolicy;
