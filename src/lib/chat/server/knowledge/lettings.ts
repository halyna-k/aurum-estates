import "server-only";

export interface LettingsFact {
  id: string;
  text: string;
  source: string;
  url?: string;
  /** The date the fact was last checked against its source, as YYYY-MM-DD. */
  reviewedAt: string;
}

const RENTERS_RIGHTS = {
  source: "GOV.UK: Renters' Rights Act overview for tenants",
  url: "https://www.gov.uk/guidance/renters-rights-act-overview-for-tenants",
  reviewedAt: "2026-11-30",
};

/** What the assistant may say about renting in England. Check each fact against its source regularly. */
export const LETTINGS_FACTS: LettingsFact[] = [
  {
    id: "periodic-tenancies",
    text: "Since 1 May 2026 new tenancies in England are periodic, with no fixed end date, and existing assured shorthold tenancies became periodic.",
    ...RENTERS_RIGHTS,
  },
  {
    id: "rent-increases",
    text: "Rent can be increased only once a year, and once a tenancy has started a landlord or agent cannot ask for rent before its due date.",
    ...RENTERS_RIGHTS,
  },
  {
    id: "pets",
    text: "A tenant can ask in writing to keep a pet, and the landlord must not refuse unreasonably. Whether a particular property allows pets is for the agent to confirm.",
    ...RENTERS_RIGHTS,
  },
  {
    id: "no-discrimination",
    text: "Landlords and agents cannot refuse a tenant because they have children or receive benefits.",
    ...RENTERS_RIGHTS,
  },
  {
    id: "deposit-cap",
    text: "Deposits are capped at 5 weeks' rent (6 weeks if annual rent is £50,000 or more), and holding deposits at 1 week's rent.",
    source: "GOV.UK: How to Rent guide, and the Tenant Fees Act 2019",
    reviewedAt: "2026-11-30",
  },
  {
    id: "deposit-protection",
    text: "A deposit must be protected within 30 days of being paid, in a government-approved scheme (DPS, MyDeposits or the Tenancy Deposit Scheme), and the tenant must be told which one.",
    source: "GOV.UK: Tenancy deposit protection",
    url: "https://www.gov.uk/tenancy-deposit-protection",
    reviewedAt: "2026-11-30",
  },
  {
    id: "right-to-rent",
    text: "Before a tenancy starts, the landlord or agent checks each adult's right to rent, using original documents or a GOV.UK share code. Never ask the applicant to send documents or status details in this chat.",
    source: "GOV.UK: Right to rent checks",
    reviewedAt: "2026-11-30",
  },
  {
    id: "start-of-tenancy",
    text: "At the start of a tenancy the tenant should receive the How to Rent guide, a gas safety certificate (if there is gas), the EPC and the electrical safety report. The agent provides these.",
    source: "GOV.UK: How to Rent guide",
    reviewedAt: "2026-11-30",
  },
  {
    id: "disputes",
    text: "For notices, evictions or disputes, suggest Citizens Advice, Shelter or a qualified adviser.",
    source: "Advice for the assistant",
    reviewedAt: "2026-11-30",
  },
];
