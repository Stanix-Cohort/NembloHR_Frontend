import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, FileText } from "lucide-react";
import nembloLogo from "../assets/nemblo-logo.png";

function Terms() {
  const navigate = useNavigate();

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/login");
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] flex flex-col">
      {/* Top Header */}
      <header className="h-[64px] bg-white border-b border-[#E2E8F0] px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <Link
            to="/login"
            aria-label="Nemblo HR Home"
            className="flex items-center gap-2.5 rounded-[8px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3247]/30"
          >
            <img
              src={nembloLogo}
              alt="Nemblo logo"
              className="w-8 h-8 rounded-[6px] object-contain shrink-0 select-none"
            />
            <span className="text-[17px] font-semibold tracking-[-0.01em] text-[#0B0F15]">
              Nemblo <span className="text-[#233B53]">HR</span>
            </span>
          </Link>
        </div>

        <button
          type="button"
          onClick={handleBack}
          className="h-[38px] px-4 rounded-[8px] border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[13px] font-medium text-[#1E293B] inline-flex items-center gap-2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3247]/30"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.8} />
          <span>Back</span>
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <article className="max-w-[860px] mx-auto bg-white border border-[#E2E8F0] rounded-[16px] p-6 sm:p-10 lg:p-12 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          {/* Header section */}
          <div className="border-b border-[#E2E8F0] pb-6 sm:pb-8">
            <div className="w-12 h-12 rounded-full bg-[#EFF6FF] text-[#1E3247] flex items-center justify-center mb-4">
              <FileText className="w-6 h-6" strokeWidth={1.75} />
            </div>

            <h1 className="text-[28px] sm:text-[34px] font-bold text-[#0F172A] tracking-[-0.02em] leading-tight">
              Terms of Use
            </h1>

            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-[#64748B]">
              <span>Version 1.0 (MVP)</span>
              <span>&bull;</span>
              <span>Effective Date: 13 October 2026</span>
              <span>&bull;</span>
              <span>Owner: Nemblo HR</span>
            </div>
          </div>

          {/* Terms Body */}
          <div className="mt-8 space-y-8 text-[14px] sm:text-[15px] leading-[1.65] text-[#334155]">
            {/* 1. Acceptance */}
            <section>
              <h2 className="text-[18px] font-bold text-[#0F172A] mb-2.5">
                1. Acceptance
              </h2>
              <p>
                By logging in to Nemblo HR you agree to these Terms and to the
                Company&apos;s IT and HR policies. If you do not agree, do not
                use the system and contact HR/Admin.
              </p>
            </section>

            {/* 2. Who may use Nemblo HR */}
            <section>
              <h2 className="text-[18px] font-bold text-[#0F172A] mb-2.5">
                2. Who may use Nemblo HR
              </h2>
              <p>
                Nemblo HR is available only to current staff authorised by the
                Company. Accounts are created and managed by HR/Admin. You may
                not create your own account or share access with anyone.
              </p>
            </section>

            {/* 3. Your account */}
            <section>
              <h2 className="text-[18px] font-bold text-[#0F172A] mb-2.5">
                3. Your account
              </h2>
              <ul className="list-disc pl-5 space-y-1.5 text-[#334155]">
                <li>You must change your temporary password at first login.</li>
                <li>Keep your password confidential and use a strong one.</li>
                <li>You are responsible for all activity under your account.</li>
                <li>
                  Report a lost password or suspected unauthorised access to
                  your HR/Admin team immediately.
                </li>
              </ul>
            </section>

            {/* 4. Acceptable use */}
            <section>
              <h2 className="text-[18px] font-bold text-[#0F172A] mb-2.5">
                4. Acceptable use
              </h2>
              <p className="mb-2">You agree to:</p>
              <ul className="list-disc pl-5 space-y-1.5 text-[#334155]">
                <li>Use Nemblo HR only for legitimate work purposes.</li>
                <li>
                  Provide accurate information in leave requests, asset feedback
                  and profile data.
                </li>
                <li>Respect the privacy of colleagues.</li>
              </ul>

              <p className="mt-4 mb-2">You agree not to:</p>
              <ul className="list-disc pl-5 space-y-1.5 text-[#334155]">
                <li>Access data or features you are not authorised to use.</li>
                <li>
                  Attempt to bypass security, test vulnerabilities or disrupt
                  the system.
                </li>
                <li>Upload harmful code or false or misleading information.</li>
                <li>Falsify attendance, leave or asset records.</li>
                <li>
                  Copy or share employee data outside the system without
                  approval.
                </li>
              </ul>
            </section>

            {/* 5. Attendance, leave and assets */}
            <section>
              <h2 className="text-[18px] font-bold text-[#0F172A] mb-2.5">
                5. Attendance, leave and assets
              </h2>
              <ul className="list-disc pl-5 space-y-1.5 text-[#334155]">
                <li>
                  Attendance records shown in Nemblo HR are the Company&apos;s
                  official record unless corrected by HR/Admin.
                </li>
                <li>
                  Leave requests are not approved until HR/Admin approves them
                  in the system. Approval or decline decisions are final unless
                  reviewed by HR/Admin.
                </li>
                <li>
                  Assets assigned to you remain Company property. You are
                  responsible for caring for them and returning them when
                  requested or when you leave the Company.
                </li>
              </ul>
            </section>

            {/* 6. Admin responsibilities */}
            <section>
              <h2 className="text-[18px] font-bold text-[#0F172A] mb-2.5">
                6. Admin responsibilities
              </h2>
              <p className="mb-2">HR/Admin users must:</p>
              <ul className="list-disc pl-5 space-y-1.5 text-[#334155]">
                <li>Access employee data only as needed for their duties.</li>
                <li>Keep data accurate and up to date.</li>
                <li>Not share data or credentials with unauthorised people.</li>
                <li>Follow the Company&apos;s data protection rules.</li>
              </ul>
              <p className="mt-3 text-[13px] text-[#64748B]">
                Admin activity may be logged and reviewed for compliance and
                security.
              </p>
            </section>

            {/* 7. Monitoring */}
            <section>
              <h2 className="text-[18px] font-bold text-[#0F172A] mb-2.5">
                7. Monitoring
              </h2>
              <p>
                The Company may monitor system use (such as logins and changes
                made) for security, audit and compliance purposes, as described
                in the Privacy Policy.
              </p>
            </section>

            {/* 8. Ownership */}
            <section>
              <h2 className="text-[18px] font-bold text-[#0F172A] mb-2.5">
                8. Ownership
              </h2>
              <p>
                Nemblo HR, its design, code and content belong to the Company or
                its developers and licensors. You receive a limited,
                non-transferable right to use it for your work. You may not
                copy, modify or reverse-engineer it.
              </p>
            </section>

            {/* 9. Availability and changes */}
            <section>
              <h2 className="text-[18px] font-bold text-[#0F172A] mb-2.5">
                9. Availability and changes
              </h2>
              <p>
                Nemblo HR is an MVP. We aim for reliable service but do not
                guarantee it will always be available or error-free. We may
                update, suspend or change features at any time, including for
                maintenance.
              </p>
            </section>

            {/* 10. Suspension and termination */}
            <section>
              <h2 className="text-[18px] font-bold text-[#0F172A] mb-2.5">
                10. Suspension and termination
              </h2>
              <p>
                The Company may suspend or deactivate your account if you
                breach these Terms, leave the Company, or if needed for
                security. Breaches may lead to disciplinary action under Company
                policy.
              </p>
            </section>

            {/* 11. Liability */}
            <section>
              <h2 className="text-[18px] font-bold text-[#0F172A] mb-2.5">
                11. Liability
              </h2>
              <p>
                To the extent the law allows, the Company is not liable for
                indirect or incidental loss arising from using Nemblo HR, such
                as temporary downtime. Nothing in these Terms limits rights you
                have under employment or data protection law.
              </p>
            </section>

            {/* 12. Governing law */}
            <section>
              <h2 className="text-[18px] font-bold text-[#0F172A] mb-2.5">
                12. Governing law
              </h2>
              <p>
                These Terms are governed by the laws of the Federal Republic of
                Nigeria.
              </p>
            </section>

            {/* 13. Changes and contact */}
            <section>
              <h2 className="text-[18px] font-bold text-[#0F172A] mb-2.5">
                13. Changes and contact
              </h2>
              <p>
                We may update these Terms. Continued use after an update means
                you accept the new version. If you have any questions, please
                contact your HR/Admin team.
              </p>
            </section>
          </div>

          {/* Footer Back Action */}
          <div className="mt-12 pt-6 border-t border-[#E2E8F0] flex items-center justify-between">
            <Link
              to="/privacy-policy"
              className="text-[13px] font-medium text-[#233B53] hover:underline"
            >
              &larr; Read Privacy Policy
            </Link>

            <button
              type="button"
              onClick={handleBack}
              className="h-[38px] px-5 rounded-[8px] bg-[#1E3247] hover:bg-[#162638] text-[13px] font-medium text-white cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3247]/30"
            >
              Back
            </button>
          </div>
        </article>
      </main>
    </div>
  );
}

export default Terms;