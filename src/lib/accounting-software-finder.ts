export type FinderCountry = "US" | "CA" | "GB" | "AU" | "RW" | "OTHER";
export type DeploymentPreference = "cloud" | "desktop" | "self-hosted" | "any";
export type InvoiceVolume = "low" | "medium" | "high";
export type TeamSize = "solo" | "small" | "large";
export type BankPreference = "automatic" | "manual" | "either";

export type FinderAnswers = {
  country: FinderCountry;
  deployment: DeploymentPreference;
  invoiceVolume: InvoiceVolume;
  teamSize: TeamSize;
  accountantAccess: boolean;
  bankPreference: BankPreference;
};

export type SoftwarePlan = {
  id: string;
  name: string;
  deployment: Exclude<DeploymentPreference, "any">;
  price: string;
  summary: string;
  included: string[];
  limits: string[];
  monthlyInvoiceLimit: number | null;
  annualInvoiceLimit?: number | null;
  maxUsers: number | null;
  accountantAccess: "yes" | "no" | "unknown";
  automaticBankFeed: "yes" | "no" | "unknown";
  supportedCountries: FinderCountry[] | "not-country-restricted" | "not-verified";
  countryRule?: "restricted" | "plan-terms-only";
  regionalNote: string;
  setupNote: string;
  sourceName: string;
  sourceUrl: string;
  secondarySourceName?: string;
  secondarySourceUrl?: string;
};

export type MatchTier = "Potential match" | "Check these trade-offs" | "May not fit";
export type FinderMatch = {
  plan: SoftwarePlan;
  score: number;
  tier: MatchTier;
  reasons: string[];
  warnings: string[];
};
export type FinderResult = {
  matches: FinderMatch[];
  countryRestricted: FinderMatch[];
};

export const FINDER_PLANS: SoftwarePlan[] = [
  {
    id: "finflow",
    name: "FinFlow Track Free",
    deployment: "cloud",
    price: "$0/month",
    summary:
      "Hosted accounting for a small business that wants invoices, expenses, customers and basic reports together.",
    included: [
      "Invoice creation",
      "Expense tracking",
      "Customer management",
      "Basic reports",
      "Two user seats",
    ],
    limits: [
      "One company",
      "Two users",
      "Basic reports; advanced reporting and bank reconciliation are paid-plan features",
    ],
    monthlyInvoiceLimit: null,
    maxUsers: 2,
    accountantAccess: "unknown",
    automaticBankFeed: "no",
    supportedCountries: "not-verified",
    regionalNote:
      "The public pricing page lists the plan, but local tax, payment and banking suitability should be checked for your country.",
    setupNote:
      "Hosted in a browser. Account signup is required to use the accounting product; this Finder does not connect to or read your FinFlow account.",
    sourceName: "FinFlow Track pricing",
    sourceUrl: "https://www.finflowtrack.com/pricing",
  },
  {
    id: "odoo",
    name: "Odoo One App Free",
    deployment: "cloud",
    price: "$0 for one app",
    summary:
      "A hosted option for a business whose accounting workflow can fit within Odoo's one-app allowance.",
    included: [
      "One selected app on Odoo Online",
      "Unlimited users",
      "Required app dependencies for the selected app",
    ],
    limits: [
      "One app, not the full Odoo suite",
      "Installing additional apps can move the account to a paid plan",
      "Check the Accounting app's exact workflow and local accounting localization",
    ],
    monthlyInvoiceLimit: null,
    maxUsers: null,
    accountantAccess: "unknown",
    automaticBankFeed: "unknown",
    supportedCountries: "not-verified",
    regionalNote:
      "Odoo publishes a global pricing page, but accounting localization and connected financial services can vary by country.",
    setupNote:
      "Hosted in Odoo Online. Confirm that the required accounting workflow and dependencies fit in the one-app plan before migrating records.",
    sourceName: "Odoo pricing",
    sourceUrl: "https://www.odoo.com/pricing",
  },
  {
    id: "quickbooks",
    name: "QuickBooks Free",
    deployment: "cloud",
    price: "$0/month (US offer)",
    summary:
      "A US free plan for a solo business with very light invoicing and one connected bank account.",
    included: [
      "Income and expense tracking",
      "Up to two invoices per month",
      "One connected bank account",
      "Profit and Loss, Balance Sheet and Account QuickReport",
    ],
    limits: [
      "One user",
      "No accountant access",
      "Two invoices per month unless the account qualifies for and enables QuickBooks Payments",
      "The listed free-plan terms are from the US offer",
    ],
    monthlyInvoiceLimit: 2,
    maxUsers: 1,
    accountantAccess: "no",
    automaticBankFeed: "yes",
    supportedCountries: ["US"],
    countryRule: "plan-terms-only",
    regionalNote:
      "The free-plan details in this Finder are based on QuickBooks' US offer. Do not assume the same offer or eligibility applies in other countries.",
    setupNote:
      "Hosted in a browser. The free offer includes one bank connection; check the current provider terms and payment eligibility.",
    sourceName: "QuickBooks Free",
    sourceUrl: "https://quickbooks.intuit.com/online/free/",
    secondarySourceName: "QuickBooks plan limits",
    secondarySourceUrl:
      "https://quickbooks.intuit.com/learn-support/en-us/help-article/intuit-billing-updates/upgrade-downgrade-quickbooks-online-subscription/L7LN5zzbs_US_en_US",
  },
  {
    id: "wave",
    name: "Wave Starter",
    deployment: "cloud",
    price: "$0/month",
    summary:
      "A US/Canada hosted plan with unlimited estimates, invoices, bills and bookkeeping records.",
    included: [
      "Unlimited estimates and invoices",
      "Unlimited bills and bookkeeping records",
      "Customer and cash-flow dashboard",
    ],
    limits: [
      "Wave supports businesses located in the US and Canada",
      "Automatic bank imports and automatic transaction categorization are Pro features",
      "Online payment processing has separate transaction fees",
    ],
    monthlyInvoiceLimit: null,
    maxUsers: null,
    accountantAccess: "unknown",
    automaticBankFeed: "no",
    supportedCountries: ["US", "CA"],
    countryRule: "restricted",
    regionalNote:
      "Wave states that it is available to businesses located in the United States and Canada. Businesses elsewhere should not rely on this Starter plan.",
    setupNote:
      "Hosted in a browser. Payment processing fees are separate from the $0 subscription price.",
    sourceName: "Wave pricing",
    sourceUrl: "https://www.waveapps.com/pricing",
    secondarySourceName: "Wave supported countries",
    secondarySourceUrl:
      "https://support.waveapps.com/hc/en-us/articles/32449161224852-Create-a-Wave-account",
  },
  {
    id: "zoho",
    name: "Zoho Books Free (US)",
    deployment: "cloud",
    price: "$0/organization/month (US plan)",
    summary:
      "A US plan with invoicing, expenses, journals, bank reconciliation and a broad set of reports.",
    included: [
      "Invoices, quotes and expenses",
      "Bank reconciliation",
      "Profit and Loss, Balance Sheet and 50+ reports",
      "One user plus one accountant",
    ],
    limits: [
      "US free plan is available while annual revenue does not exceed US$50,000",
      "Up to 1,000 invoices and 1,000 bills/expenses per year",
      "Localized plans differ by country",
    ],
    monthlyInvoiceLimit: null,
    annualInvoiceLimit: 1000,
    maxUsers: 1,
    accountantAccess: "yes",
    automaticBankFeed: "unknown",
    supportedCountries: ["US"],
    countryRule: "plan-terms-only",
    regionalNote:
      "These limits and eligibility terms are for Zoho Books in the United States. Check the localized Zoho Books plan for other countries.",
    setupNote:
      "Hosted in a browser. Confirm the relevant local plan and accounting/tax localization before choosing.",
    sourceName: "Zoho Books US pricing",
    sourceUrl: "https://www.zoho.com/us/books/pricing/",
  },
  {
    id: "zipbooks",
    name: "ZipBooks Starter",
    deployment: "cloud",
    price: "Free",
    summary:
      "A hosted starter plan with unlimited invoices, vendors and customers, basic reports and one bank connection.",
    included: [
      "Unlimited invoices",
      "Unlimited vendors and customers",
      "Basic reports",
      "One connected bank account",
      "Digital payments through Square or PayPal",
    ],
    limits: [
      "One bank account",
      "Team members, multiple bank accounts, recurring invoices and more advanced reporting are paid features",
      "Confirm regional availability and supported payment services",
    ],
    monthlyInvoiceLimit: null,
    maxUsers: null,
    accountantAccess: "unknown",
    automaticBankFeed: "unknown",
    supportedCountries: "not-verified",
    regionalNote:
      "The public pricing page does not establish country availability for every feature. Check signup eligibility and payment/banking support in your country.",
    setupNote:
      "Hosted in a browser. Bank connection and payment-provider support can depend on country and institution.",
    sourceName: "ZipBooks pricing",
    sourceUrl: "https://zipbooks.com/pricing",
  },
  {
    id: "gnucash",
    name: "GnuCash",
    deployment: "desktop",
    price: "Free and open source",
    summary:
      "A desktop accounting application for people comfortable managing files and backups on their own computer.",
    included: ["Free/open-source desktop software", "Windows, macOS and Linux versions"],
    limits: [
      "Not a hosted cloud service",
      "Does not provide shared browser access by itself",
      "You are responsible for local files and backups",
    ],
    monthlyInvoiceLimit: null,
    maxUsers: null,
    accountantAccess: "unknown",
    automaticBankFeed: "unknown",
    supportedCountries: "not-country-restricted",
    regionalNote:
      "The software is downloadable across supported operating systems. Check whether its features and your accounting workflow meet local requirements.",
    setupNote:
      "Installed on a computer. Your business is responsible for file storage, backups and access.",
    sourceName: "GnuCash official site",
    sourceUrl: "https://www.gnucash.org/",
  },
  {
    id: "manager",
    name: "Manager Desktop",
    deployment: "desktop",
    price: "Free desktop edition",
    summary:
      "A feature-rich desktop accounting application for a single person who wants offline access.",
    included: [
      "Desktop edition for Windows, macOS and Linux",
      "No internet connection required for desktop use",
      "Full feature set in the desktop edition",
    ],
    limits: [
      "Single-user desktop edition",
      "Multi-user access and remote access require a paid cloud edition",
      "You are responsible for backups",
    ],
    monthlyInvoiceLimit: null,
    maxUsers: 1,
    accountantAccess: "no",
    automaticBankFeed: "unknown",
    supportedCountries: "not-country-restricted",
    regionalNote:
      "The desktop application is available across supported operating systems; confirm local compliance and reporting needs separately.",
    setupNote: "Installed locally and can work offline. The provider recommends regular backups.",
    sourceName: "Manager Desktop download and FAQ",
    sourceUrl: "https://www.manager.io/download",
  },
  {
    id: "akaunting",
    name: "Akaunting Standard On-Premise",
    deployment: "self-hosted",
    price: "Free download",
    summary: "A self-hosted edition for a business that can operate and maintain its own server.",
    included: [
      "One company",
      "One user plus one accountant",
      "Up to 1,000 invoices",
      "Community support",
    ],
    limits: [
      "Hosted on your own server",
      "You manage server security, updates, backups and availability",
      "Optional apps may cost extra",
    ],
    monthlyInvoiceLimit: null,
    annualInvoiceLimit: 1000,
    maxUsers: 1,
    accountantAccess: "yes",
    automaticBankFeed: "unknown",
    supportedCountries: "not-country-restricted",
    regionalNote:
      "The free on-premise download is not a hosted SaaS plan. Local tax and accounting fit still need to be checked.",
    setupNote:
      "Requires server setup and ongoing maintenance. Factor hosting and administration into total cost.",
    sourceName: "Akaunting on-premise plans",
    sourceUrl: "https://akaunting.com/plans-on-premise",
  },
];

function countryIsSupported(plan: SoftwarePlan, country: FinderCountry): boolean | "unknown" {
  if (plan.supportedCountries === "not-country-restricted") return true;
  if (plan.supportedCountries === "not-verified") return "unknown";
  if (plan.supportedCountries.includes(country)) return true;
  return plan.countryRule === "restricted" ? false : "unknown";
}

function deploymentMatches(plan: SoftwarePlan, preference: DeploymentPreference): boolean {
  return preference === "any" || plan.deployment === preference;
}

function minimumUsers(teamSize: TeamSize): number {
  if (teamSize === "small") return 2;
  if (teamSize === "large") return 6;
  return 1;
}

function minimumInvoices(volume: InvoiceVolume): number {
  if (volume === "medium") return 10;
  if (volume === "high") return 30;
  return 2;
}

export function findAccountingSoftware(answers: FinderAnswers): FinderResult {
  const matches: FinderMatch[] = [];
  const countryRestricted: FinderMatch[] = [];
  const usersNeeded = minimumUsers(answers.teamSize);
  const invoicesNeeded = minimumInvoices(answers.invoiceVolume);

  for (const plan of FINDER_PLANS) {
    if (!deploymentMatches(plan, answers.deployment)) continue;

    const reasons: string[] = [];
    const warnings: string[] = [];
    let score = 70;

    const countryStatus = countryIsSupported(plan, answers.country);
    if (countryStatus === false) {
      warnings.push(
        "The provider says this plan is not available for businesses in your selected country.",
      );
      countryRestricted.push({ plan, score: 0, tier: "May not fit", reasons, warnings });
      continue;
    }
    if (countryStatus === "unknown") {
      warnings.push(
        "The provider's public source does not confirm availability in your selected country. Verify before choosing.",
      );
      score -= 12;
    } else if (plan.supportedCountries !== "not-country-restricted") {
      reasons.push("Your selected country is within the provider's published region scope.");
    }

    const accountantSeat = answers.accountantAccess && plan.accountantAccess === "yes" ? 1 : 0;
    if (plan.maxUsers !== null && usersNeeded > plan.maxUsers + accountantSeat) {
      score -= 35;
      warnings.push("The published user limit may be too low for the team size you selected.");
    } else if (plan.maxUsers !== null) {
      reasons.push("The published user limit appears to cover the team size you selected.");
    } else {
      warnings.push(
        "The public plan source does not state a user cap for this free plan; confirm before onboarding a team.",
      );
    }

    if (plan.monthlyInvoiceLimit !== null && invoicesNeeded > plan.monthlyInvoiceLimit) {
      score -= 30;
      warnings.push("The published invoice limit may be too low for your selected monthly volume.");
    } else if (plan.monthlyInvoiceLimit !== null) {
      reasons.push("The published monthly invoice allowance covers the volume you selected.");
    } else if (plan.annualInvoiceLimit !== undefined && plan.annualInvoiceLimit !== null) {
      reasons.push("The provider publishes an annual invoice allowance rather than a monthly cap.");
      if (answers.invoiceVolume === "high") {
        score -= 10;
        warnings.push(
          "Your selected volume is high. Check the annual limit of " +
            plan.annualInvoiceLimit.toLocaleString() +
            " invoices against your actual yearly total.",
        );
      }
    } else {
      reasons.push("No monthly invoice cap is stated in the cited free-plan source.");
    }

    if (answers.accountantAccess) {
      if (plan.accountantAccess === "yes") {
        score += 8;
        reasons.push("The provider lists accountant access on this plan.");
      } else if (plan.accountantAccess === "no") {
        score -= 24;
        warnings.push("The provider does not include accountant access on this plan.");
      } else {
        score -= 7;
        warnings.push("Accountant access is not confirmed by the provider's free-plan details.");
      }
    }

    if (answers.bankPreference === "automatic") {
      if (plan.automaticBankFeed === "yes") {
        score += 8;
        reasons.push("The provider documents an automatic bank connection on this plan.");
      } else if (plan.automaticBankFeed === "no") {
        score -= 20;
        warnings.push("Automatic bank feeds are not included or are documented as a paid feature.");
      } else {
        score -= 6;
        warnings.push("Automatic bank feeds are not clearly confirmed for this free plan.");
      }
    } else if (answers.bankPreference === "manual" && plan.automaticBankFeed === "no") {
      reasons.push("The plan does not depend on automatic bank feeds for the stated workflow.");
    }

    if (plan.deployment === answers.deployment) {
      score += 12;
      reasons.push("The delivery model matches your preference.");
    }

    if (score < 0) score = 0;
    if (score > 100) score = 100;
    const tier: MatchTier =
      score >= 70 ? "Potential match" : score >= 40 ? "Check these trade-offs" : "May not fit";
    matches.push({ plan, score, tier, reasons, warnings });
  }

  matches.sort((a, b) => b.score - a.score || a.plan.name.localeCompare(b.plan.name));
  return { matches, countryRestricted };
}
