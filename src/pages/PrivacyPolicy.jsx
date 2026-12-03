import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import nembloLogo from "../assets/nemblo-logo.png";

const DATA_CATEGORIES = [
  {
    category: "Identity and contact details",
    examples:
      "Full name, work email, phone number, address, employee ID, job title, department",
  },
  {
    category: "Account and security data",
    examples:
      "Username, system-generated temporary password (stored securely, never in plain text), login times, IP address",
  },
  {
    category: "Attendance data",
    examples: "Clock-in and clock-out times, attendance history",
  },
  {
    category: "Leave data",
    examples:
      "Leave requests, leave type, dates, balances, approval or decline decisions",
  },
  {
    category: "Asset data",
    examples:
      "Company assets assigned to you (e.g. laptop, phone), assignment dates, your feedback on assets",
  },
  {
    category: "Technical data",
    examples: "Browser type, device type, error logs",
  },
];

function PrivacyPolicy() {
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

      {/* Main Document Content */}
      <main className="flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <article className="max-w-[860px] mx-auto bg-white border border-[#E2E8F0] rounded-[16px] p-6 sm:p-10 lg:p-12 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          {/* Header section */}
          <div className="border-b border-[#E2E8F0] pb-6 sm:pb-8">
            <div className="w-12 h-12 rounded-full bg-[#EFF6FF] text-[#1E3247] flex items-center justify-center mb-4">
              <ShieldCheck className="w-6 h-6" strokeWidth={1.75} />
            </div>

            <h1 className="text-[28px] sm:text-[34px] font-bold text-[#0F172A] tracking-[-0.02em] leading-tight">
              Privacy Policy
            </h1>

            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-[#64748B]">
              <span>Version 1.0 (MVP)</span>
              <span>&bull;</span>
              <span>Effective Date: 13 October 2026</span>
              <span>&bull;</span>
              <span>Owner: Nemblo HR</span>
            </div>
          </div>

          {/* Policy Body */}
          <div className="mt-8 space-y-8 text-[14px] sm:text-[15px] leading-[1.65] text-[#334155]">
            {/* 1. Introduction */}
            <section>
              <h2 className="text-[18px] font-bold text-[#0F172A] mb-2.5">
                1. Introduction
              </h2>
              <p>
                Nemblo HR is an internal web application used by the Company
                (&ldquo;the Company&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;)
                to manage employee records, attendance, leave and company
                assets. This policy explains what personal data we collect, why
                we collect it, how we protect it, and what rights you have.
              </p>
              <p className="mt-2">
                Nemblo HR is for authorised staff only. There is no public
                sign-up. Accounts are created by an HR/Admin user.
              </p>
            </section>

            {/* 2. Who this policy applies to */}
            <section>
              <h2 className="text-[18px] font-bold text-[#0F172A] mb-2.5">
                2. Who this policy applies to
              </h2>
              <ul className="list-disc pl-5 space-y-1.5 text-[#334155]">
                <li>
                  <strong className="text-[#0F172A]">Employees:</strong> Staff
                  who use the Employee Portal.
                </li>
                <li>
                  <strong className="text-[#0F172A]">HR/Admin users:</strong>{" "}
                  Staff who manage records through the Admin Portal.
                </li>
              </ul>
            </section>

            {/* 3. Data we collect */}
            <section>
              <h2 className="text-[18px] font-bold text-[#0F172A] mb-2.5">
                3. Data we collect
              </h2>
              <p className="mb-4">
                We collect and process the following categories of data:
              </p>

              <div className="border border-[#E2E8F0] rounded-[10px] overflow-hidden">
                <table className="w-full text-left text-[13px] sm:text-[14px]">
                  <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#0F172A] font-semibold">
                    <tr>
                      <th className="py-3 px-4 w-[38%]">Category</th>
                      <th className="py-3 px-4">Examples</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {DATA_CATEGORIES.map(({ category, examples }) => (
                      <tr key={category} className="hover:bg-[#F8FAFC]">
                        <td className="py-3 px-4 font-medium text-[#0F172A] align-top">
                          {category}
                        </td>
                        <td className="py-3 px-4 text-[#475569] leading-relaxed">
                          {examples}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="mt-3.5 text-[13px] text-[#64748B] italic">
                We do not intentionally collect sensitive data (such as health,
                religion or biometric data) in the MVP. If a leave reason
                contains such information, please share only what is necessary.
              </p>
            </section>

            {/* 4. Why we use your data */}
            <section>
              <h2 className="text-[18px] font-bold text-[#0F172A] mb-2.5">
                4. Why we use your data
              </h2>
              <ul className="list-disc pl-5 space-y-1.5 text-[#334155]">
                <li>To create and manage your employee account.</li>
                <li>To record attendance and calculate working time.</li>
                <li>
                  To process leave requests and keep leave balances accurate.
                </li>
                <li>
                  To track company assets and who is responsible for them.
                </li>
                <li>
                  To keep the system secure and prevent unauthorised access.
                </li>
                <li>To meet legal, tax and employment obligations.</li>
                <li>To improve Nemblo HR.</li>
              </ul>
            </section>

            {/* 5. Legal basis */}
            <section>
              <h2 className="text-[18px] font-bold text-[#0F172A] mb-2.5">
                5. Legal basis
              </h2>
              <p>
                We process your data because it is necessary to manage your
                employment contract, to comply with legal obligations, and for
                the Company&apos;s legitimate interest in running HR operations.
              </p>
              <p className="mt-2">
                Where the law requires your consent, we will ask for it
                separately. We handle personal data in line with the Nigeria
                Data Protection Act 2023 and other applicable laws.
              </p>
            </section>

            {/* 6. Who can see your data */}
            <section>
              <h2 className="text-[18px] font-bold text-[#0F172A] mb-2.5">
                6. Who can see your data
              </h2>
              <ul className="list-disc pl-5 space-y-1.5 text-[#334155]">
                <li>
                  You can see your own profile, attendance, leave and assigned
                  assets.
                </li>
                <li>
                  HR/Admin users can see and manage employee records based on
                  their role.
                </li>
                <li>
                  Technical staff (developers, DevOps) may access data only
                  when needed to maintain or support the system, under
                  confidentiality duties.
                </li>
                <li>
                  Service providers such as hosting, email and SMS vendors
                  process data on our behalf under written agreements.
                </li>
              </ul>
              <p className="mt-3">
                We do not sell your personal data. We disclose it to third
                parties only when required by law or by a valid legal request.
              </p>
            </section>

            {/* 7. Data storage and transfers */}
            <section>
              <h2 className="text-[18px] font-bold text-[#0F172A] mb-2.5">
                7. Data storage and transfers
              </h2>
              <p>
                Data is stored in secure cloud infrastructure. If data is
                transferred outside Nigeria, we will make sure the destination
                offers adequate protection or that suitable safeguards are in
                place.
              </p>
            </section>

            {/* 8. Data retention */}
            <section>
              <h2 className="text-[18px] font-bold text-[#0F172A] mb-2.5">
                8. Data retention
              </h2>
              <p>
                We keep your data while you are employed and for as long as the
                law requires afterwards. After that, it is deleted or
                anonymised. Deactivated accounts are retained for
                record-keeping and are not shown as active users.
              </p>
            </section>

            {/* 9. Security */}
            <section>
              <h2 className="text-[18px] font-bold text-[#0F172A] mb-2.5">
                9. Security
              </h2>
              <p className="mb-2">We use reasonable safeguards, including:</p>
              <ul className="list-disc pl-5 space-y-1.5 text-[#334155]">
                <li>Role-based access control (Admin and Employee roles).</li>
                <li>
                  Encrypted passwords and encrypted connections (HTTPS).
                </li>
                <li>Forced password change on first login.</li>
                <li>Activity logging and regular backups.</li>
              </ul>
              <p className="mt-3">
                No system is completely secure. If a data breach affects you,
                we will notify you and the regulator as the law requires.
              </p>
            </section>

            {/* 10. Your rights */}
            <section>
              <h2 className="text-[18px] font-bold text-[#0F172A] mb-2.5">
                10. Your rights
              </h2>
              <p className="mb-2">You may ask to:</p>
              <ul className="list-disc pl-5 space-y-1.5 text-[#334155]">
                <li>Access the personal data we hold about you.</li>
                <li>Correct data that is wrong or incomplete.</li>
                <li>Request deletion, where the law allows.</li>
                <li>Object to or restrict certain processing.</li>
                <li>Receive a copy of your data in a common format.</li>
                <li>Withdraw consent, where processing is based on consent.</li>
              </ul>
              <p className="mt-3">
                Because HR records are managed centrally, some fields (such as
                personal details) can only be edited by HR/Admin. Contact them
                to request changes.
              </p>
            </section>

            {/* 11. Cookies */}
            <section>
              <h2 className="text-[18px] font-bold text-[#0F172A] mb-2.5">
                11. Cookies
              </h2>
              <p>
                Nemblo HR uses only essential cookies and session tokens needed
                to keep you logged in safely. We do not use advertising or
                tracking cookies.
              </p>
            </section>

            {/* 12. Contact */}
            <section>
              <h2 className="text-[18px] font-bold text-[#0F172A] mb-2.5">
                12. Contact
              </h2>
              <p>
                For any data protection inquiries or requests regarding this
                policy, contact the HR/Admin Team or the appointed Data
                Protection Officer. If you are not satisfied with our response,
                you may complain to the Nigeria Data Protection Commission.
              </p>
            </section>

            {/* 13. Changes to this policy */}
            <section>
              <h2 className="text-[18px] font-bold text-[#0F172A] mb-2.5">
                13. Changes to this policy
              </h2>
              <p>
                We may update this policy periodically. Significant changes
                will be communicated through the app or by email, and the
                version and effective date above will change accordingly.
              </p>
            </section>
          </div>

          {/* Footer Back Action */}
          <div className="mt-12 pt-6 border-t border-[#E2E8F0] flex items-center justify-between">
            <Link
              to="/terms"
              className="text-[13px] font-medium text-[#233B53] hover:underline"
            >
              Read Terms of Use &rarr;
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

export default PrivacyPolicy;