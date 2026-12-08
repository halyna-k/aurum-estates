import type { Metadata } from "next";
import Link from "next/link";
import { agency } from "@/agency/config";
import Container from "@/components/ui/Container";

export const metadata: Metadata = { title: "Privacy notice" };

/** Providers that handle enquiries for the agency. Change this list when the providers change. */
const PROVIDERS = [
  { name: "Groq", purpose: "runs the AI model that answers general questions in the chat" },
  { name: "Vercel", purpose: "hosts this website and the chat service" },
];

const DETAILS = [
  "your name, email address and, if you give it, your phone number",
  "what you are looking for: property type, bedrooms, budget, area and move-in date",
  "your employment status and income, if you choose to provide them, which may help the agent assess affordability",
  "the number of people who will live in the property, whether you have pets or a guarantor, and when you would like to view",
  "the messages you send in the chat",
];

const H2 = "mt-10 font-serif text-xl text-ink";
const P = "mt-3 text-sm leading-relaxed text-ink-secondary";
const LIST = "mt-3 list-disc space-y-1 pl-5 text-sm leading-relaxed text-ink-secondary";

export default function PrivacyPage() {
  const { legal, brand, isDemo } = agency;
  const { assistantName, humanContact } = agency.chat;

  return (
    <Container className="max-w-3xl py-12 md:py-16">
      <Link href="/" className="text-sm text-ink-muted underline underline-offset-2 hover:text-ink">
        Back to {brand.name}
      </Link>

      <h1 className="mt-6 font-serif text-heading font-light text-ink">Privacy notice</h1>
      <p className="mt-3 ml-2 text-xs text-ink-muted">Version {legal.privacyNoticeVersion}</p>

      {isDemo && (
        <p className="mt-6 rounded-xl border border-line bg-surface-2 p-4 text-sm text-ink-secondary">
          This is a demonstration site for a fictional agency.
        </p>
      )}

      <h2 className={H2}>Who we are</h2>
      <p className={P}>
        {legal.companyName} is the controller of the personal information described here.
        {legal.companyNumber && ` Company number ${legal.companyNumber}.`}
        {legal.registeredAddress && ` Registered office: ${legal.registeredAddress}.`}
        {legal.icoRegistrationNumber &&
          ` ICO registration number ${legal.icoRegistrationNumber}.`}{" "}
        You can contact us about your information at{" "}
        <a
          className="underline underline-offset-2 hover:text-ink"
          href={`mailto:${legal.privacyContactEmail}`}
        >
          {legal.privacyContactEmail}
        </a>
        .
      </p>

      <h2 className={H2}>What we collect</h2>
      <p className={P}>When you make an enquiry, we may collect:</p>
      <ul className={LIST}>
        {DETAILS.map((detail) => (
          <li key={detail}>{detail}</li>
        ))}
      </ul>
      <p className={P}>
        We do not ask for identity documents, nationality or immigration status in the chat. Please
        do not share sensitive details such as health or religion.
      </p>

      <h2 className={H2}>Why we use it</h2>
      <p className={P}>
        We use your information to respond to your enquiry, help identify suitable properties and
        arrange viewings. Depending on the purpose, we rely on our legitimate interests in handling
        property enquiries or on taking steps at your request before entering into a tenancy
        agreement. We do not use your details for marketing unless you separately agree to this.
      </p>

      <h2 className={H2}>The AI assistant</h2>
      <p className={P}>
        {assistantName} is an AI assistant that helps answer questions about renting and collect
        information about property enquiries. Your chat messages and relevant conversation details
        are processed by our AI provider to generate responses. AI-generated responses may not
        always be accurate. The assistant does not make decisions about whether an applicant can
        rent a property. Any qualification information shown is for demonstration purposes.
      </p>

      <h2 className={H2}>Who we share it with</h2>
      <p className={P}>
        Information submitted through this demonstration may be processed by the service providers
        listed below to operate the website and AI assistant.
      </p>
      <ul className={LIST}>
        {PROVIDERS.map((provider) => (
          <li key={provider.name}>
            {provider.name}: {provider.purpose}
          </li>
        ))}
      </ul>

      <h2 className={H2}>How long we keep it</h2>
      <p className={P}>
        This is a demonstration service. Enquiry data is held temporarily in server memory and is
        not stored in a persistent database. It may be lost when the service restarts. This
        demonstration does not implement a guaranteed retention or deletion schedule.
      </p>

      <h2 className={H2}>Your rights</h2>
      <p className={P}>
        Depending on the circumstances, you may have the right to request access to your personal
        information, have it corrected or erased, restrict or object to its processing, and receive
        certain information in a portable format. You can exercise these rights by emailing{" "}
        {legal.privacyContactEmail} or calling {humanContact.phone}. We will normally respond within
        one month. In certain circumstances, this period may be extended as permitted by law.
      </p>
      <p className={P}>
        If you are unhappy with how we handle your information, you can complain to the Information
        Commissioner&apos;s Office at ico.org.uk or on 0303 123 1113.
      </p>

      <h2 className={H2}>Cookies</h2>
      <p className={P}>
        We do not use cookies for advertising or analytics. The website may use strictly necessary
        technical storage or similar technologies to operate the service.
      </p>
    </Container>
  );
}
