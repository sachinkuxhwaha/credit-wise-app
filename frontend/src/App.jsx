import { useMemo, useState } from "react";
import {
  ShieldCheck,
  ShieldX,
  Briefcase,
  User,
  Wallet,
  Sparkles,
  Loader2,
  RotateCcw,
  Minus,
  Plus,
  Gauge as GaugeIcon,
  Brain,
  Heart,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const INITIAL_FORM = {
  Gender: "Male",
  Marital_Status: "Married",
  Age: 32,
  Dependents: 1,
  Education_Level: "Graduate",
  Employment_Status: "Salaried",
  Employer_Category: "Private",
  Applicant_Income: 8500,
  Coapplicant_Income: 2000,
  Savings: 15000,
  Collateral_Value: 25000,
  Existing_Loans: 1,
  DTI_Ratio: 0.28,
  Credit_Score: 740,
  Loan_Amount: 20000,
  Loan_Term: 36,
  Loan_Purpose: "Home",
  Property_Area: "Urban",
};

const ASSUMED_APR = 0.09; // illustrative rate for the live payment estimate

const PROFILE = {
  name: "Sachin Kushwaha",
  role: "Full-Stack & ML Developer",
  links: {
    github: "https://github.com/sachinkuxhwaha",
    x: "https://x.com/sachinkuxhwaha",
    linkedin: "https://linkedin.com/in/sachinkuxhwaha",
    instagram: "https://instagram.com/sachinkuxhwaha",
  },
};

const cardBase = "rise rounded-3xl border-2 border-ink shadow-hard p-6 sm:p-7";

export default function App() {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const set = (name, value) => setFormData((p) => ({ ...p, [name]: value }));

  // Allow empty string while typing so users can backspace completely without a leading 0
  const setNum = (name, rawValue) => {
    if (rawValue === "") {
      set(name, "");
      return;
    }
    const cleaned = rawValue.replace(/^0+(?=\d)/, "");
    const parsed = Number(cleaned);
    if (!Number.isNaN(parsed) && parsed >= 0) {
      set(name, parsed);
    }
  };

  // Convert any empty string field back to 0 when leaving the input
  const normalizeNumOnBlur = (name) => {
    if (formData[name] === "" || formData[name] === null) {
      set(name, 0);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const payload = {
      ...formData,
      Applicant_Income: Number(formData.Applicant_Income) || 0,
      Coapplicant_Income: Number(formData.Coapplicant_Income) || 0,
      Savings: Number(formData.Savings) || 0,
      Collateral_Value: Number(formData.Collateral_Value) || 0,
      Loan_Amount: Number(formData.Loan_Amount) || 0,
    };

    try {
      const response = await fetch(`${API_URL}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok)
        throw new Error("Failed to get prediction from server.");
      setResult(await response.json());
    } catch (err) {
      setError(err.message || "Could not connect to backend API.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData(INITIAL_FORM);
    setResult(null);
    setError("");
  };

  // Live indicators: update instantly as the form changes
  const ind = useMemo(() => {
    const f = formData;
    const appInc = Number(f.Applicant_Income) || 0;
    const coInc = Number(f.Coapplicant_Income) || 0;
    const loanAmt = Number(f.Loan_Amount) || 0;
    const collat = Number(f.Collateral_Value) || 0;

    const income = appInc + coInc;
    const r = ASSUMED_APR / 12;
    const n = Math.max(f.Loan_Term, 1);
    const emi =
      loanAmt > 0
        ? (loanAmt * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)
        : 0;
    const burden = income > 0 ? emi / income : null;
    const coverage = loanAmt > 0 ? collat / loanAmt : null;
    const pct = Math.round(f.DTI_Ratio * 100);
    return {
      emi,
      credit:
        f.Credit_Score >= 720
          ? ["Prime", "good"]
          : f.Credit_Score >= 640
            ? ["Near-prime", "warn"]
            : ["Subprime", "bad"],
      dti:
        f.DTI_Ratio <= 0.35
          ? [`Healthy, ${pct}%`, "good"]
          : f.DTI_Ratio <= 0.43
            ? [`Stretched, ${pct}%`, "warn"]
            : [`High, ${pct}%`, "bad"],
      coverage:
        coverage === null
          ? ["N/A", "warn"]
          : [
              `${Math.round(coverage * 100)}%`,
              coverage >= 1 ? "good" : coverage >= 0.5 ? "warn" : "bad",
            ],
      burden:
        burden === null
          ? ["N/A", "warn"]
          : [
              `${Math.round(burden * 100)}% of income`,
              burden <= 0.3 ? "good" : burden <= 0.45 ? "warn" : "bad",
            ],
    };
  }, [formData]);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b-2 border-ink bg-cream/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-sun border-2 border-ink shadow-hard-sm flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6 text-lagoon" strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold tracking-tight leading-tight">
                CreditWise AI
              </h1>
              <p className="hidden xl:block text-xs text-ink/70">
                Instant loan underwriting, powered by machine learning
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Desktop Creator Bar */}
            <Credit />

            {/* Reset Button */}
            <button
              type="button"
              onClick={handleReset}
              className="group flex items-center gap-2 text-sm font-bold bg-paper hover:bg-butter px-3.5 sm:px-4 py-2 rounded-xl border-2 border-ink shadow-hard-sm active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 transition-transform duration-500 group-hover:-rotate-180" />
              <span>Reset</span>
            </button>

            {/* Mobile Hamburger Button (opens right-side drawer) */}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open creator profile menu"
              className="sm:hidden w-10 h-10 rounded-xl bg-sun hover:bg-butter border-2 border-ink shadow-hard-sm active:translate-x-0.5 active:translate-y-0.5 active:shadow-none flex items-center justify-center transition cursor-pointer"
            >
              <Menu className="w-5 h-5 text-ink" strokeWidth={2.5} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Right-Side Slide-Over Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 sm:hidden flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Creator details"
        >
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-ink/45 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />

          {/* Slide-in Panel from Right */}
          <div className="drawer-in relative z-10 w-80 max-w-[85vw] h-full bg-cream border-l-2 border-ink p-6 flex flex-col justify-between shadow-2xl">
            <div>
              <div className="flex items-center justify-between pb-4 border-b-2 border-ink">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-sun border-2 border-ink shadow-hard-sm flex items-center justify-center">
                    <ShieldCheck
                      className="w-5 h-5 text-lagoon"
                      strokeWidth={2.5}
                    />
                  </div>
                  <span className="font-extrabold text-base">
                    CreditWise AI
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close menu"
                  className="w-9 h-9 rounded-lg bg-paper hover:bg-blush border-2 border-ink shadow-hard-sm flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" strokeWidth={2.5} />
                </button>
              </div>

              {/* Creator Card */}
              <div className="mt-6 rounded-2xl bg-paper border-2 border-ink shadow-hard p-4 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-lagoon flex items-center gap-1.5">
                  Built with
                  <Heart
                    className="heartbeat w-3.5 h-3.5 text-poppy fill-poppy"
                    aria-label="love"
                  />
                  by
                </p>
                <h2 className="text-xl font-extrabold">{PROFILE.name}</h2>
                <p className="text-xs font-semibold text-ink/75">
                  {PROFILE.role}
                </p>
              </div>

              {/* Social Links List */}
              <div className="mt-6 space-y-2.5">
                <p className="text-xs font-extrabold uppercase tracking-wider text-ink/70 px-1">
                  Connect & Source Code
                </p>
                {SOCIALS.map((s) => (
                  <a
                    key={s.id}
                    href={PROFILE.links[s.id]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex items-center justify-between px-4 py-3 rounded-xl border-2 border-ink bg-paper shadow-hard-sm font-bold text-sm transition ${s.hover}`}
                  >
                    <span className="flex items-center gap-3">
                      <BrandIcon id={s.id} />
                      {s.label}
                    </span>
                    <ExternalLink className="w-4 h-4 opacity-70" />
                  </a>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t-2 border-dashed border-ink/25 text-xs font-semibold text-ink/70 text-center">
              Gaussian Naive Bayes • FastAPI • React
            </div>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="mb-9">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight lg:whitespace-nowrap">
            Check how a loan application is likely to land
          </h2>
          <p className="mt-3 text-ink/75 text-base xl:text-lg lg:whitespace-nowrap">
            Change any detail and the indicators on the right update instantly.
            Run the check for the model's verdict.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form onSubmit={handleSubmit} className="lg:col-span-8 space-y-7">
            {/* Profile */}
            <section className={`${cardBase} bg-mint`}>
              <SectionHead
                icon={User}
                title="Applicant profile"
                hint="Who is applying"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
                <Segmented
                  label="Gender"
                  value={formData.Gender}
                  options={["Male", "Female"]}
                  onPick={(v) => set("Gender", v)}
                />
                <Segmented
                  label="Marital status"
                  value={formData.Marital_Status}
                  options={["Married", "Single"]}
                  onPick={(v) => set("Marital_Status", v)}
                />
                <Segmented
                  label="Education"
                  value={formData.Education_Level}
                  options={["Graduate", "Not Graduate"]}
                  onPick={(v) => set("Education_Level", v)}
                />
                <Segmented
                  label="Property area"
                  value={formData.Property_Area}
                  options={["Urban", "Semiurban", "Rural"]}
                  onPick={(v) => set("Property_Area", v)}
                />
                <Stepper
                  label="Age"
                  value={formData.Age}
                  min={18}
                  max={80}
                  onChange={(v) => set("Age", v)}
                  suffix="yrs"
                />
                <Stepper
                  label="Dependents"
                  value={formData.Dependents}
                  min={0}
                  max={10}
                  onChange={(v) => set("Dependents", v)}
                />
              </div>
            </section>

            {/* Employment & loan */}
            <section
              className={`${cardBase} bg-butter`}
              style={{ animationDelay: "80ms" }}
            >
              <SectionHead
                icon={Briefcase}
                title="Work and loan request"
                hint="What they do and what they need"
              />
              <div className="space-y-5">
                <Segmented
                  label="Employment status"
                  value={formData.Employment_Status}
                  options={[
                    "Salaried",
                    "Self-employed",
                    "Contract",
                    "Unemployed",
                  ]}
                  onPick={(v) => set("Employment_Status", v)}
                />
                <Segmented
                  label="Loan purpose"
                  value={formData.Loan_Purpose}
                  options={["Home", "Car", "Business", "Education", "Personal"]}
                  onPick={(v) => set("Loan_Purpose", v)}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
                  <SelectField
                    label="Employer category"
                    value={formData.Employer_Category}
                    onChange={(v) => set("Employer_Category", v)}
                    options={[
                      "Private",
                      "Government",
                      "MNC",
                      "Business",
                      "Unemployed",
                    ]}
                  />
                  <Stepper
                    label="Existing loans"
                    value={formData.Existing_Loans}
                    min={0}
                    max={10}
                    onChange={(v) => set("Existing_Loans", v)}
                  />
                  <MoneyField
                    label="Loan amount"
                    value={formData.Loan_Amount}
                    onChange={(v) => setNum("Loan_Amount", v)}
                    onBlur={() => normalizeNumOnBlur("Loan_Amount")}
                  />
                  <Stepper
                    label="Loan term"
                    value={formData.Loan_Term}
                    min={6}
                    max={360}
                    step={6}
                    onChange={(v) => set("Loan_Term", v)}
                    suffix="months"
                  />
                </div>
              </div>
            </section>

            {/* Finances */}
            <section
              className={`${cardBase} bg-blush`}
              style={{ animationDelay: "160ms" }}
            >
              <SectionHead
                icon={Wallet}
                title="Income, assets and credit"
                hint="The numbers lenders weigh most"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
                <MoneyField
                  label="Applicant monthly income"
                  value={formData.Applicant_Income}
                  onChange={(v) => setNum("Applicant_Income", v)}
                  onBlur={() => normalizeNumOnBlur("Applicant_Income")}
                />
                <MoneyField
                  label="Coapplicant monthly income"
                  value={formData.Coapplicant_Income}
                  onChange={(v) => setNum("Coapplicant_Income", v)}
                  onBlur={() => normalizeNumOnBlur("Coapplicant_Income")}
                />
                <MoneyField
                  label="Total savings"
                  value={formData.Savings}
                  onChange={(v) => setNum("Savings", v)}
                  onBlur={() => normalizeNumOnBlur("Savings")}
                />
                <MoneyField
                  label="Collateral value"
                  value={formData.Collateral_Value}
                  onChange={(v) => setNum("Collateral_Value", v)}
                  onBlur={() => normalizeNumOnBlur("Collateral_Value")}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-6">
                <SliderCard
                  title="Credit score"
                  display={formData.Credit_Score}
                  badge={ind.credit}
                  min={300}
                  max={850}
                  step={1}
                  value={formData.Credit_Score}
                  onChange={(v) => set("Credit_Score", v)}
                  track="linear-gradient(90deg,#f25c3b 0 35%,#ffc531 35% 62%,#0b6e6a 62% 100%)"
                  ends={["300", "850"]}
                />
                <SliderCard
                  title="Debt-to-income ratio"
                  display={`${Math.round(formData.DTI_Ratio * 100)}%`}
                  badge={ind.dti}
                  min={0.05}
                  max={0.8}
                  step={0.01}
                  value={formData.DTI_Ratio}
                  onChange={(v) => set("DTI_Ratio", v)}
                  track="linear-gradient(90deg,#0b6e6a 0 38%,#ffc531 38% 58%,#f25c3b 58% 100%)"
                  ends={["5%", "80%"]}
                />
              </div>
            </section>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-2xl bg-lagoon hover:bg-sun text-cream hover:text-ink disabled:opacity-70 border-2 border-ink shadow-hard hover:-translate-y-0.5 active:translate-x-1 active:translate-y-1 active:shadow-none font-extrabold text-lg flex items-center justify-center gap-2.5 transition-all duration-200 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Evaluating application...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Check loan approval odds
                </>
              )}
            </button>
          </form>

          {/* Decision panel */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 space-y-6">
              <div className={`${cardBase} bg-sun !p-6`}>
                <div className="flex items-center gap-2">
                  <GaugeIcon className="w-5 h-5" strokeWidth={2.5} />
                  <h2 className="font-extrabold text-lg">
                    Underwriting decision
                  </h2>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="mt-3 p-3.5 rounded-xl bg-paper border-2 border-poppy text-poppy font-semibold text-sm"
                  >
                    {error}
                  </div>
                )}

                <ApprovalGauge result={result} loading={loading} />

                {result ? (
                  <div
                    key={String(result.approved) + result.probability}
                    className={`rise mt-3 flex items-center justify-center gap-2 rounded-2xl py-3 border-2 border-ink shadow-hard-sm font-extrabold text-lg ${
                      result.approved
                        ? "bg-lagoon text-cream"
                        : "bg-poppy text-white"
                    }`}
                  >
                    {result.approved ? (
                      <ShieldCheck className="w-6 h-6" />
                    ) : (
                      <ShieldX className="w-6 h-6" />
                    )}
                    {result.approved
                      ? "Likely approved"
                      : "High rejection risk"}
                  </div>
                ) : (
                  <p className="mt-3 text-center text-sm font-medium text-ink/80">
                    Fill in the details, then run the check to see the model's
                    verdict.
                  </p>
                )}
                <p className="mt-3 pt-3 border-t-2 border-dashed border-ink/30 text-xs font-semibold text-ink/80 text-center">
                  Predicted by Gaussian Naive Bayes, a binary classifier
                  (approved = 1, rejected = 0)
                </p>
              </div>

              <div
                className={`${cardBase} bg-sky !p-6 space-y-3`}
                style={{ animationDelay: "120ms" }}
              >
                <h3 className="font-extrabold text-lg">Live risk indicators</h3>
                <Indicator
                  label="Credit tier"
                  value={ind.credit[0]}
                  tone={ind.credit[1]}
                />
                <Indicator
                  label="Debt-to-income"
                  value={ind.dti[0]}
                  tone={ind.dti[1]}
                />
                <Indicator
                  label="Collateral coverage"
                  value={ind.coverage[0]}
                  tone={ind.coverage[1]}
                />
                <Indicator
                  label="Payment burden"
                  value={ind.burden[0]}
                  tone={ind.burden[1]}
                />
                <div className="pt-3 mt-1 border-t-2 border-dashed border-ink/30 flex items-baseline justify-between">
                  <span className="text-sm font-medium text-ink/80">
                    Est. monthly payment
                  </span>
                  <span className="text-2xl font-extrabold tabular-nums">
                    ${Math.round(ind.emi).toLocaleString()}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-ink/70">
                  An illustration at {Math.round(ASSUMED_APR * 100)}% APR. It
                  isn't part of the model's decision.
                </p>
              </div>
            </div>
          </aside>
        </div>

        <ModelNotes />
      </main>
    </div>
  );
}

/* ---------- Gauge ---------- */

function ApprovalGauge({ result, loading }) {
  const has = !!result;
  const value = has
    ? Math.max(0, Math.min(100, Number(result.probability) || 0))
    : 0;
  const good = value >= 50;
  const arc = "M 22 100 A 78 78 0 0 1 178 100";

  return (
    <div className="relative mx-auto mt-3 w-full max-w-[280px]">
      <svg viewBox="0 0 200 116" className="w-full" aria-hidden="true">
        <path
          d={arc}
          fill="none"
          stroke="#14302f"
          strokeWidth="26"
          strokeLinecap="round"
        />
        <path
          d={arc}
          fill="none"
          stroke="#fffcf3"
          strokeWidth="18"
          strokeLinecap="round"
          pathLength="100"
        />
        {has && (
          <path
            d={arc}
            fill="none"
            stroke={good ? "#0b6e6a" : "#f25c3b"}
            strokeWidth="18"
            strokeLinecap="round"
            pathLength="100"
            strokeDasharray={`${Math.max(value, 0.01)} 100`}
            style={{
              transition: "stroke-dasharray 0.9s cubic-bezier(.2,.8,.2,1)",
            }}
          />
        )}
      </svg>
      <div className="absolute inset-x-0 bottom-0 text-center">
        {loading ? (
          <Loader2 className="w-8 h-8 mx-auto animate-spin" />
        ) : (
          <>
            <div className="text-5xl font-extrabold tabular-nums leading-none">
              {has ? `${value}%` : "--"}
            </div>
            <div className="text-xs font-semibold text-ink/75 mt-1">
              approval probability
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ---------- Small building blocks ---------- */

const toneStyles = {
  good: "bg-mint",
  warn: "bg-butter",
  bad: "bg-blush",
};

function Pill({ tone, children }) {
  return (
    <span
      className={`px-2.5 py-1 rounded-full text-xs font-bold border-2 border-ink transition-colors duration-300 ${toneStyles[tone]}`}
    >
      {children}
    </span>
  );
}

function Indicator({ label, value, tone }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="font-medium text-ink/80">{label}</span>
      <Pill tone={tone}>{value}</Pill>
    </div>
  );
}

function SectionHead({ icon: Icon, title, hint }) {
  return (
    <div className="flex items-center gap-3 mb-6">
      <div className="w-11 h-11 rounded-xl bg-paper border-2 border-ink shadow-hard-sm flex items-center justify-center">
        <Icon className="w-5 h-5 text-lagoon" strokeWidth={2.5} />
      </div>
      <div>
        <h2 className="font-extrabold text-xl leading-tight">{title}</h2>
        <p className="text-sm text-ink/75">{hint}</p>
      </div>
    </div>
  );
}

const labelCls = "block text-[13px] font-bold mb-1.5";
const shell =
  "input-shell w-full h-12 bg-paper rounded-xl border-2 border-ink focus-within:shadow-hard-sm transition-shadow";

function Segmented({ label, value, options, onPick }) {
  return (
    <div>
      <span className={labelCls}>{label}</span>
      <div
        role="radiogroup"
        aria-label={label}
        className="flex flex-wrap gap-1 p-1 rounded-xl bg-paper border-2 border-ink"
      >
        {options.map((opt) => {
          const on = opt === value;
          return (
            <button
              key={opt}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onPick(opt)}
              className={`flex-1 min-w-fit px-3 py-1.5 rounded-lg text-sm font-bold border-2 transition-all duration-150 cursor-pointer ${
                on
                  ? "bg-sun border-ink shadow-hard-sm"
                  : "border-transparent text-ink/70 hover:text-ink hover:bg-butter"
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SelectField({ label, value, onChange, options }) {
  return (
    <label className="block">
      <span className={labelCls}>{label}</span>
      <div className={`${shell} flex items-center`}>
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full h-full bg-transparent px-3.5 text-sm font-semibold outline-none cursor-pointer"
        >
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      </div>
    </label>
  );
}

function MoneyField({ label, value, onChange, onBlur }) {
  return (
    <label className="block">
      <span className={labelCls}>{label}</span>
      <div className={`${shell} flex items-center`}>
        <span className="pl-3.5 font-extrabold text-lagoon select-none">$</span>
        <input
          type="number"
          inputMode="numeric"
          min={0}
          step="any"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          placeholder="0"
          className="w-full h-full bg-transparent px-2 text-sm font-bold tabular-nums outline-none"
        />
      </div>
    </label>
  );
}

function Stepper({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  suffix,
}) {
  const clamp = (v) => Math.min(max, Math.max(min, v));
  const btn =
    "w-9 h-9 rounded-lg border-2 border-ink bg-cream hover:bg-sun active:scale-90 flex items-center justify-center transition cursor-pointer disabled:opacity-35 disabled:hover:bg-cream disabled:cursor-not-allowed";
  return (
    <div>
      <span className={labelCls}>{label}</span>
      <div className={`${shell} flex items-center justify-between px-1.5`}>
        <button
          type="button"
          aria-label={`Decrease ${label}`}
          className={btn}
          disabled={value <= min}
          onClick={() => onChange(clamp(value - step))}
        >
          <Minus className="w-4 h-4" strokeWidth={3} />
        </button>
        <span className="text-sm font-extrabold tabular-nums">
          {value}
          {suffix && (
            <span className="ml-1 text-xs font-semibold text-ink/60">
              {suffix}
            </span>
          )}
        </span>
        <button
          type="button"
          aria-label={`Increase ${label}`}
          className={btn}
          disabled={value >= max}
          onClick={() => onChange(clamp(value + step))}
        >
          <Plus className="w-4 h-4" strokeWidth={3} />
        </button>
      </div>
    </div>
  );
}

function SliderCard({
  title,
  display,
  badge,
  min,
  max,
  step,
  value,
  onChange,
  track,
  ends,
}) {
  return (
    <div className="rounded-2xl p-4 bg-paper border-2 border-ink">
      <div className="flex items-start justify-between mb-3 gap-2">
        <div>
          <p className="text-[13px] font-bold">{title}</p>
          <p className="text-4xl font-extrabold tabular-nums leading-tight">
            {display}
          </p>
        </div>
        <Pill tone={badge[1]}>{badge[0]}</Pill>
      </div>
      <input
        type="range"
        className="slider"
        aria-label={title}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ background: track }}
      />
      <div className="flex justify-between text-xs font-semibold text-ink/60 mt-2">
        <span>{ends[0]}</span>
        <span>{ends[1]}</span>
      </div>
    </div>
  );
}

/* ---------- Model notes: what powers the verdict ---------- */

const MODELS = [
  {
    id: "nb",
    name: "Gaussian Naive Bayes",
    tag: "Powers this verdict",
    text: "Picks the class (approved or rejected) with the higher probability, assuming features are independent and roughly bell-shaped. It gave the highest precision of the three models, so fewer risky applicants are approved by mistake. Its precision improved further after feature engineering.",
  },
  {
    id: "lr",
    name: "Logistic Regression",
    tag: "Best balance",
    text: "Fits a linear boundary and turns it into an approval probability. Its overall scores improved after feature engineering and it gave the best balance of precision and recall, but Naive Bayes won on precision.",
  },
  {
    id: "knn",
    name: "kNN",
    tag: "Compared",
    text: "Classifies an applicant by the 5 most similar past applicants. With many features the data becomes sparse and distances lose meaning, so it was tested for comparison but not chosen.",
  },
];

const PIPELINE = [
  ["Fill gaps", "Mean for numbers, mode for categories (SimpleImputer)"],
  [
    "Encode",
    "LabelEncoder for binary and ordinal, OneHotEncoder for nominal columns",
  ],
  ["Engineer", "Credit score squared, DTI squared, log of income"],
  ["Scale", "StandardScaler, fitted on training data only"],
  ["Split", "80% train, 20% test"],
];

const METRICS = [
  {
    name: "Precision",
    formula: "TP / (TP + FP)",
    note: "First priority. Of all approvals, how many were truly good. Protects against approving high-risk customers.",
  },
  {
    name: "Recall",
    formula: "TP / (TP + FN)",
    note: "Second priority. Of all good customers, how many were approved. Avoids losing business.",
  },
  {
    name: "F1 score",
    formula: "balance of both",
    note: "Third priority. A single number that drops if either precision or recall is weak.",
  },
];

function ModelNotes() {
  const [active, setActive] = useState("nb");
  const m = MODELS.find((x) => x.id === active);

  return (
    <section
      aria-labelledby="model-notes"
      className="rise mt-10 rounded-3xl border-2 border-ink shadow-hard bg-lilac p-6 sm:p-7"
    >
      <div className="flex items-center gap-3 mb-2">
        <div className="w-11 h-11 rounded-xl bg-paper border-2 border-ink shadow-hard-sm flex items-center justify-center">
          <Brain className="w-5 h-5 text-lagoon" strokeWidth={2.5} />
        </div>
        <div>
          <h2 id="model-notes" className="font-extrabold text-xl leading-tight">
            The model behind this verdict
          </h2>
          <p className="text-sm text-ink/75">
            Supervised machine learning, binary classification
          </p>
        </div>
      </div>

      <p className="text-sm sm:text-base text-ink/85 mb-6 max-w-4xl">
        Every probability above comes from a{" "}
        <strong>Gaussian Naive Bayes</strong> model trained on 1,000 past loan
        applications with 19 input features. It predicts a yes (1) or no (0), so
        it is a binary classification problem.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Data prep */}
        <div className="rounded-2xl bg-paper border-2 border-ink p-4">
          <h3 className="font-extrabold mb-3">How the data was prepared</h3>
          <ol className="space-y-2.5">
            {PIPELINE.map(([title, text], i) => (
              <li key={title} className="flex gap-3 items-start">
                <span className="shrink-0 w-6 h-6 rounded-full bg-sun border-2 border-ink text-xs font-extrabold flex items-center justify-center">
                  {i + 1}
                </span>
                <p className="text-sm leading-snug">
                  <span className="font-bold">{title}.</span>{" "}
                  <span className="text-ink/80">{text}</span>
                </p>
              </li>
            ))}
          </ol>
        </div>

        {/* Model picker */}
        <div className="rounded-2xl bg-paper border-2 border-ink p-4">
          <h3 className="font-extrabold mb-3">Three models were compared</h3>
          <div
            role="tablist"
            aria-label="Models compared"
            className="flex flex-wrap gap-2 mb-3"
          >
            {MODELS.map((x) => {
              const on = x.id === active;
              return (
                <button
                  key={x.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setActive(x.id)}
                  className={`px-3 py-1.5 rounded-lg border-2 border-ink text-sm font-bold transition cursor-pointer ${
                    on ? "bg-sun shadow-hard-sm" : "bg-cream hover:bg-butter"
                  }`}
                >
                  {x.name}
                </button>
              );
            })}
          </div>
          <div key={m.id} role="tabpanel" className="rise">
            <span
              className={`inline-block mb-2 px-2.5 py-0.5 rounded-full border-2 border-ink text-xs font-bold ${
                m.id === "nb" ? "bg-lagoon text-cream" : "bg-mint"
              }`}
            >
              {m.tag}
            </span>
            <p className="text-sm leading-relaxed text-ink/85">{m.text}</p>
          </div>
        </div>
      </div>

      {/* Why precision */}
      <div className="mt-5 rounded-2xl bg-paper border-2 border-ink p-4">
        <h3 className="font-extrabold">Why precision decided the winner</h3>
        <p className="text-sm text-ink/80 mt-1 mb-4">
          Approving a high-risk customer loses money, and rejecting a good
          customer loses business. The first mistake costs more, so models were
          ranked on these metrics in this order.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {METRICS.map((x, i) => (
            <div
              key={x.name}
              className={`rounded-xl border-2 border-ink p-3 ${["bg-mint", "bg-butter", "bg-sky"][i]}`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-extrabold">{x.name}</span>
                <code className="text-xs font-bold">{x.formula}</code>
              </div>
              <p className="text-xs leading-relaxed mt-1.5 text-ink/85">
                {x.note}
              </p>
            </div>
          ))}
        </div>
        <p className="text-xs text-ink/70 mt-4 leading-relaxed">
          TP = approved and good, FP = approved but risky, FN = good customer
          rejected. The confusion matrix lays these counts out side by side, and
          accuracy alone can hide them when most applications are rejected.
        </p>
      </div>
    </section>
  );
}

/* ---------- Creator credit (top right) ---------- */

function BrandIcon({ id }) {
  const common = {
    viewBox: "0 0 24 24",
    className: "w-3.5 h-3.5",
    "aria-hidden": true,
  };
  if (id === "github")
    return (
      <svg {...common} fill="currentColor">
        <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
      </svg>
    );
  if (id === "x")
    return (
      <svg {...common} fill="currentColor">
        <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
      </svg>
    );
  if (id === "linkedin")
    return (
      <svg {...common} fill="currentColor">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    );
  return (
    <svg
      {...common}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

const SOCIALS = [
  { id: "github", label: "GitHub", hover: "hover:bg-ink hover:text-cream" },
  { id: "x", label: "X", hover: "hover:bg-sun" },
  { id: "linkedin", label: "LinkedIn", hover: "hover:bg-sky" },
  { id: "instagram", label: "Instagram", hover: "hover:bg-blush" },
];

function Credit() {
  return (
    <div className="hidden sm:flex items-center gap-2 rounded-xl border-2 border-ink bg-paper shadow-hard-sm pl-3 pr-1.5 py-1">
      <span className="hidden lg:flex items-center gap-1.5 text-xs font-bold whitespace-nowrap">
        Built with
        <Heart
          className="heartbeat w-3.5 h-3.5 text-poppy fill-poppy"
          aria-label="love"
        />
        by {PROFILE.name}
      </span>
      <span
        className="hidden lg:block w-0.5 h-5 bg-ink/20 rounded"
        aria-hidden="true"
      />
      <div className="flex items-center gap-1">
        {SOCIALS.map((s) => (
          <a
            key={s.id}
            href={PROFILE.links[s.id]}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${PROFILE.name} on ${s.label}`}
            title={s.label}
            className={`w-7 h-7 rounded-lg border-2 border-ink bg-cream flex items-center justify-center transition hover:-translate-y-0.5 hover:shadow-hard-sm ${s.hover}`}
          >
            <BrandIcon id={s.id} />
          </a>
        ))}
      </div>
    </div>
  );
}
