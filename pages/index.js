import { useState, useEffect } from 'react';
import Head from 'next/head';

const US_STATES = [
  'AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA',
  'KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ',
  'NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT',
  'VA','WA','WV','WI','WY','DC'
];

function formatPhone(value) {
  const digits = value.replace(/\D/g, '').slice(0, 10);
  if (digits.length === 0) return '';
  if (digits.length <= 3) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0,3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0,3)}) ${digits.slice(3,6)}-${digits.slice(6)}`;
}

function formatSSN(value) {
  return value.replace(/\D/g, '').slice(0, 4);
}

const STEPS = [
  { id: 'personal', label: 'Personal Info', icon: '01' },
  { id: 'medical', label: 'Medical Details', icon: '02' },
  { id: 'legal', label: 'Legal & Case', icon: '03' },
  { id: 'documents', label: 'Documentation', icon: '04' },
];

export default function Home() {
  const [step, setStep] = useState(0);
  const [status, setStatus] = useState(null); // null | 'loading' | 'success' | 'error' | 'duplicate'
  const [responseMsg, setResponseMsg] = useState('');
  const [errors, setErrors] = useState({});
  const [isTest, setIsTest] = useState(false);

  const [form, setForm] = useState({
    // Personal
    first_name: '', last_name: '', email: '', number1: '', alt_phone: '',
    date_of_birth: '', street: '', city: '', state: '', zip: '',
    // Medical
    Diagnosis_Date: '', other_cancer_type: '', medication: '',
    who_is_doctor: '', Where_Diagnosed: '', Diagnosed_Address: '',
    Diagnosed_Phone: '', Diagnosing_Doctor: '', Where_Treated: '',
    Treated_Address: '', Treated_Phone: '', Treated_Doctor: '',
    // Legal
    currently_working_with_attorney: '', Social_Security: '',
    // Agent / System
    Agent_Name: '', Center_Code: '', data_source: '',
    verification_id: '', verification_id_2: '', external_id: '',
    notes: '', inquiry_date: '', ip_adress: '',
    // Docs
    Proof_Of_Cancer: '', Proof_of_Medication: '', Photo_ID_URL: '',
    plaid_ID: '',
  });

  useEffect(() => {
    fetch('https://api.ipify.org?format=json')
      .then(r => r.json())
      .then(d => setForm(f => ({ ...f, ip_adress: d.ip })))
      .catch(() => {});
    const today = new Date().toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });
    setForm(f => ({ ...f, inquiry_date: today }));
  }, []);

  const set = (field, value) => {
    setForm(f => ({ ...f, [field]: value }));
    if (errors[field]) setErrors(e => { const n = {...e}; delete n[field]; return n; });
  };

  const validateStep = (s) => {
    const errs = {};
    if (s === 0) {
      if (!form.first_name.trim()) errs.first_name = 'Required';
      if (!form.last_name.trim()) errs.last_name = 'Required';
      if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) errs.email = 'Valid email required';
      if (!form.number1.match(/^\(\d{3}\) \d{3}-\d{4}$/)) errs.number1 = 'Format: (XXX) XXX-XXXX';
      if (!form.Center_Code.trim()) errs.Center_Code = 'Publisher ID required';
    }
    if (s === 1) {
      if (!form.Diagnosis_Date.trim()) errs.Diagnosis_Date = 'Required';
    }
    if (s === 2) {
      if (!form.Social_Security.match(/^\d{4}$/)) errs.Social_Security = 'Last 4 digits required';
      if (!form.verification_id.trim()) errs.verification_id = 'TrustedForm ID required';
    }
    return errs;
  };

  const nextStep = () => {
    const errs = validateStep(step);
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setStep(s => Math.min(s + 1, STEPS.length - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const prevStep = () => { setStep(s => Math.max(s - 1, 0)); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  const handleSubmit = async () => {
    const errs = validateStep(step);
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setStatus('loading');
    const payload = { ...form, lp_action: isTest ? 'test' : '' };

    try {
      const res = await fetch('/api/submit-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (data.status === 'ACCEPTED') {
        setStatus('success');
        setResponseMsg(`Lead accepted. ID: ${data.lead_id}`);
      } else if (data.status === 'DUPLICATED') {
        setStatus('duplicate');
        setResponseMsg('This lead has already been submitted.');
      } else {
        setStatus('error');
        setResponseMsg(data.message || 'Lead rejected. Please verify the information.');
      }
    } catch {
      setStatus('error');
      setResponseMsg('Network error. Please try again.');
    }
  };

  if (status === 'success') return <SuccessScreen msg={responseMsg} />;

  return (
    <>
      <Head>
        <title>Paraquat Case Evaluation — Legal Intake</title>
        <meta name="description" content="Submit your Paraquat exposure case for legal evaluation." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet" />
      </Head>

      <div style={styles.page}>
        {/* Header */}
        <header style={styles.header}>
          <div style={styles.headerInner}>
            <div style={styles.logo}>
              <span style={styles.logoMark}>⚖</span>
              <div>
                <div style={styles.logoTitle}>Legal Leads</div>
                <div style={styles.logoSub}>Case Evaluation</div>
              </div>
            </div>
            <div style={styles.headerRight}>
              <label style={styles.testToggle}>
                <input
                  type="checkbox"
                  checked={isTest}
                  onChange={e => setIsTest(e.target.checked)}
                  style={{ display: 'none' }}
                />
                <span style={{ ...styles.testBadge, ...(isTest ? styles.testBadgeOn : {}) }}>
                  {isTest ? '🧪 TEST MODE' : 'LIVE'}
                </span>
              </label>
            </div>
          </div>
        </header>

        {/* Hero */}
        <div style={styles.hero}>
          <div style={styles.heroRule} />
          <h1 style={styles.heroTitle}>Paraquat Exposure<br /><em>Case Evaluation</em></h1>
          <p style={styles.heroSub}>
            You may be entitled to significant compensation. Complete the intake form below
            to connect with a qualified legal team at no cost to you.
          </p>
          <div style={styles.heroRule} />
        </div>

        {/* Progress */}
        <div style={styles.progressWrap}>
          {STEPS.map((s, i) => (
            <div key={s.id} style={styles.progressItem}>
              <div style={{
                ...styles.progressDot,
                ...(i < step ? styles.progressDone : {}),
                ...(i === step ? styles.progressActive : {}),
              }}>
                {i < step ? '✓' : s.icon}
              </div>
              <div style={{
                ...styles.progressLabel,
                ...(i === step ? styles.progressLabelActive : {}),
              }}>{s.label}</div>
              {i < STEPS.length - 1 && (
                <div style={{ ...styles.progressLine, ...(i < step ? styles.progressLineDone : {}) }} />
              )}
            </div>
          ))}
        </div>

        {/* Form Card */}
        <div style={styles.card}>
          {step === 0 && <StepPersonal form={form} set={set} errors={errors} />}
          {step === 1 && <StepMedical form={form} set={set} errors={errors} />}
          {step === 2 && <StepLegal form={form} set={set} errors={errors} />}
          {step === 3 && <StepDocs form={form} set={set} errors={errors} />}

          {/* Status message */}
          {(status === 'error' || status === 'duplicate') && (
            <div style={{ ...styles.alert, ...(status === 'duplicate' ? styles.alertWarn : styles.alertError) }}>
              {responseMsg}
            </div>
          )}

          {/* Navigation */}
          <div style={styles.navRow}>
            {step > 0 && (
              <button onClick={prevStep} style={styles.btnSecondary}>← Back</button>
            )}
            <div style={{ flex: 1 }} />
            {step < STEPS.length - 1 ? (
              <button onClick={nextStep} style={styles.btnPrimary}>Continue →</button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={status === 'loading'}
                style={{ ...styles.btnPrimary, ...(status === 'loading' ? styles.btnDisabled : {}) }}
              >
                {status === 'loading' ? 'Submitting…' : 'Submit Case →'}
              </button>
            )}
          </div>
        </div>

        {/* Footer */}
        <footer style={styles.footer}>
          <p>Questions? Email <a href="mailto:michael.b@thelegalleads.com" style={styles.footerLink}>michael.b@thelegalleads.com</a></p>
          <p style={{ marginTop: 8, opacity: 0.5, fontSize: 12 }}>© 2026 Lead Prosper · All fields marked * are required</p>
        </footer>
      </div>
    </>
  );
}

// ─── Step Components ──────────────────────────────────────────────────────────

function StepPersonal({ form, set, errors }) {
  return (
    <div>
      <SectionTitle>Personal Information</SectionTitle>
      <Row>
        <Field label="First Name *" error={errors.first_name}>
          <input style={inp(errors.first_name)} value={form.first_name} onChange={e => set('first_name', e.target.value)} placeholder="Jane" />
        </Field>
        <Field label="Last Name *" error={errors.last_name}>
          <input style={inp(errors.last_name)} value={form.last_name} onChange={e => set('last_name', e.target.value)} placeholder="Doe" />
        </Field>
      </Row>
      <Row>
        <Field label="Email Address *" error={errors.email}>
          <input style={inp(errors.email)} type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="jane@example.com" />
        </Field>
        <Field label="Primary Phone *" error={errors.number1}>
          <input style={inp(errors.number1)} value={form.number1} onChange={e => set('number1', formatPhone(e.target.value))} placeholder="(555) 000-0000" />
        </Field>
      </Row>
      <Row>
        <Field label="Alternative Phone" error={errors.alt_phone}>
          <input style={inp(errors.alt_phone)} value={form.alt_phone} onChange={e => set('alt_phone', formatPhone(e.target.value))} placeholder="(555) 000-0000" />
        </Field>
        <Field label="Date of Birth" error={errors.date_of_birth}>
          <input style={inp(errors.date_of_birth)} value={form.date_of_birth} onChange={e => set('date_of_birth', e.target.value)} placeholder="MM/DD/YYYY" />
        </Field>
      </Row>

      <SectionTitle>Address</SectionTitle>
      <Field label="Street Address">
        <input style={inp()} value={form.street} onChange={e => set('street', e.target.value)} placeholder="123 Main St" />
      </Field>
      <Row>
        <Field label="City">
          <input style={inp()} value={form.city} onChange={e => set('city', e.target.value)} placeholder="Springfield" />
        </Field>
        <Field label="State">
          <select style={inp()} value={form.state} onChange={e => set('state', e.target.value)}>
            <option value="">— Select —</option>
            {US_STATES.map(s => <option key={s}>{s}</option>)}
          </select>
        </Field>
        <Field label="ZIP Code">
          <input style={inp()} value={form.zip} onChange={e => set('zip', e.target.value)} placeholder="62701" maxLength={10} />
        </Field>
      </Row>

      <SectionTitle>Campaign & Tracking</SectionTitle>
      <Row>
        <Field label="Publisher / Center Code *" error={errors.Center_Code}>
          <input style={inp(errors.Center_Code)} value={form.Center_Code} onChange={e => set('Center_Code', e.target.value)} placeholder="Your Publisher ID" />
        </Field>
        <Field label="Agent Name">
          <input style={inp()} value={form.Agent_Name} onChange={e => set('Agent_Name', e.target.value)} placeholder="Agent name" />
        </Field>
      </Row>
      <Row>
        <Field label="Sub ID 1">
          <input style={inp()} value={form.lp_subid1} onChange={e => set('lp_subid1', e.target.value)} placeholder="Optional tracking" />
        </Field>
        <Field label="Sub ID 2">
          <input style={inp()} value={form.lp_subid2} onChange={e => set('lp_subid2', e.target.value)} placeholder="Optional tracking" />
        </Field>
        <Field label="Data Source">
          <input style={inp()} value={form.data_source} onChange={e => set('data_source', e.target.value)} placeholder="Source identifier" />
        </Field>
      </Row>
    </div>
  );
}

function StepMedical({ form, set, errors }) {
  return (
    <div>
      <SectionTitle>Medical History</SectionTitle>
      <Row>
        <Field label="Diagnosis Date *" error={errors.Diagnosis_Date}>
          <input style={inp(errors.Diagnosis_Date)} value={form.Diagnosis_Date} onChange={e => set('Diagnosis_Date', e.target.value)} placeholder="MM/DD/YYYY or approximate year" />
        </Field>
        <Field label="Motor Symptoms / Cancer Type">
          <input style={inp()} value={form.other_cancer_type} onChange={e => set('other_cancer_type', e.target.value)} placeholder="e.g. Parkinson's disease" />
        </Field>
      </Row>
      <Field label="Medications Currently Taking">
        <textarea style={{ ...inp(), minHeight: 80, resize: 'vertical' }} value={form.medication} onChange={e => set('medication', e.target.value)} placeholder="List all current medications…" />
      </Field>

      <SectionTitle>Diagnosing Physician</SectionTitle>
      <Row>
        <Field label="Diagnosing Doctor">
          <input style={inp()} value={form.Diagnosing_Doctor} onChange={e => set('Diagnosing_Doctor', e.target.value)} placeholder="Dr. Full Name" />
        </Field>
        <Field label="Working Doctor / Neurologist">
          <input style={inp()} value={form.who_is_doctor} onChange={e => set('who_is_doctor', e.target.value)} placeholder="Dr. Full Name" />
        </Field>
      </Row>
      <Row>
        <Field label="Diagnosis Facility Name">
          <input style={inp()} value={form.Where_Diagnosed} onChange={e => set('Where_Diagnosed', e.target.value)} placeholder="Hospital or clinic name" />
        </Field>
        <Field label="Diagnosis Facility Phone">
          <input style={inp()} value={form.Diagnosed_Phone} onChange={e => set('Diagnosed_Phone', formatPhone(e.target.value))} placeholder="(555) 000-0000" />
        </Field>
      </Row>
      <Field label="Diagnosis Facility Address">
        <input style={inp()} value={form.Diagnosed_Address} onChange={e => set('Diagnosed_Address', e.target.value)} placeholder="Full address" />
      </Field>

      <SectionTitle>Treatment Facility</SectionTitle>
      <Row>
        <Field label="Treatment Facility Name">
          <input style={inp()} value={form.Where_Treated} onChange={e => set('Where_Treated', e.target.value)} placeholder="Hospital or clinic name" />
        </Field>
        <Field label="Treatment Facility Phone">
          <input style={inp()} value={form.Treated_Phone} onChange={e => set('Treated_Phone', formatPhone(e.target.value))} placeholder="(555) 000-0000" />
        </Field>
      </Row>
      <Row>
        <Field label="Treatment Facility Address">
          <input style={inp()} value={form.Treated_Address} onChange={e => set('Treated_Address', e.target.value)} placeholder="Full address" />
        </Field>
        <Field label="Treating Doctor">
          <input style={inp()} value={form.Treated_Doctor} onChange={e => set('Treated_Doctor', e.target.value)} placeholder="Dr. Full Name" />
        </Field>
      </Row>
    </div>
  );
}

function StepLegal({ form, set, errors }) {
  return (
    <div>
      <SectionTitle>Legal Status</SectionTitle>
      <Field label="Currently Working with an Attorney?">
        <select style={inp()} value={form.currently_working_with_attorney} onChange={e => set('currently_working_with_attorney', e.target.value)}>
          <option value="">— Select —</option>
          <option value="Yes">Yes</option>
          <option value="No">No</option>
        </select>
      </Field>
      <Field label="Notes / Additional Information">
        <textarea style={{ ...inp(), minHeight: 90, resize: 'vertical' }} value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Any additional details about the case…" />
      </Field>

      <SectionTitle>Identity Verification</SectionTitle>
      <Row>
        <Field label="Last 4 Digits of SSN *" error={errors.Social_Security}>
          <input
            style={inp(errors.Social_Security)}
            value={form.Social_Security}
            onChange={e => set('Social_Security', formatSSN(e.target.value))}
            placeholder="XXXX"
            maxLength={4}
            type="password"
          />
        </Field>
        <Field label="External ID">
          <input style={inp()} value={form.external_id} onChange={e => set('external_id', e.target.value)} placeholder="Optional external reference" />
        </Field>
      </Row>
      <Row>
        <Field label="TrustedForm Cert ID *" error={errors.verification_id}>
          <input style={inp(errors.verification_id)} value={form.verification_id} onChange={e => set('verification_id', e.target.value)} placeholder="TrustedForm Certificate ID" />
        </Field>
        <Field label="Jornaya Lead ID">
          <input style={inp()} value={form.verification_id_2} onChange={e => set('verification_id_2', e.target.value)} placeholder="Jornaya ID (optional)" />
        </Field>
      </Row>
      <Row>
        <Field label="Plaid ID">
          <input style={inp()} value={form.plaid_ID} onChange={e => set('plaid_ID', e.target.value)} placeholder="Plaid identity verification ID" />
        </Field>
        <Field label="Inquiry Date">
          <input style={inp()} value={form.inquiry_date} onChange={e => set('inquiry_date', e.target.value)} placeholder="MM/DD/YYYY" />
        </Field>
      </Row>
    </div>
  );
}

function StepDocs({ form, set, errors }) {
  return (
    <div>
      <SectionTitle>Document URLs</SectionTitle>
      <p style={styles.stepHint}>
        Provide links to any supporting documentation. All URLs must begin with <code style={styles.code}>https://</code>
      </p>
      <Field label="Proof of Cancer / Medical Records URL">
        <input style={inp()} value={form.Proof_Of_Cancer} onChange={e => set('Proof_Of_Cancer', e.target.value)} placeholder="https://..." type="url" />
      </Field>
      <Field label="Proof of Medication URL">
        <input style={inp()} value={form.Proof_of_Medication} onChange={e => set('Proof_of_Medication', e.target.value)} placeholder="https://..." type="url" />
      </Field>
      <Field label="Photo ID URL">
        <input style={inp()} value={form.Photo_ID_URL} onChange={e => set('Photo_ID_URL', e.target.value)} placeholder="https://..." type="url" />
      </Field>

      <SectionTitle style={{ marginTop: 40 }}>Review & Submit</SectionTitle>
      <div style={styles.reviewGrid}>
        {[
          ['Name', `${form.first_name} ${form.last_name}`],
          ['Email', form.email],
          ['Phone', form.number1],
          ['Location', [form.city, form.state, form.zip].filter(Boolean).join(', ')],
          ['Diagnosis Date', form.Diagnosis_Date],
          ['Attorney', form.currently_working_with_attorney || '—'],
          ['Publisher ID', form.Center_Code || '—'],
          ['TrustedForm ID', form.verification_id ? '✓ Provided' : '✗ Missing'],
          ['SSN Last 4', form.Social_Security ? '••••' : '✗ Missing'],
        ].map(([k, v]) => (
          <div key={k} style={styles.reviewRow}>
            <span style={styles.reviewKey}>{k}</span>
            <span style={styles.reviewVal}>{v || '—'}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function SuccessScreen({ msg }) {
  return (
    <div style={styles.successPage}>
      <div style={styles.successCard}>
        <div style={styles.successIcon}>✓</div>
        <h2 style={styles.successTitle}>Case Submitted</h2>
        <p style={styles.successText}>
          Your information has been received and a qualified attorney will be in touch shortly.
        </p>
        <p style={styles.successId}>{msg}</p>
      </div>
    </div>
  );
}

// ─── Small Helpers ────────────────────────────────────────────────────────────

function SectionTitle({ children }) {
  return (
    <div style={styles.sectionTitle}>
      <span>{children}</span>
      <div style={styles.sectionLine} />
    </div>
  );
}

function Row({ children }) {
  return <div style={styles.row}>{children}</div>;
}

function Field({ label, error, children }) {
  return (
    <div style={styles.field}>
      <label style={styles.label}>{label}</label>
      {children}
      {error && <span style={styles.errorText}>{error}</span>}
    </div>
  );
}

const inp = (err) => ({ ...styles.input, ...(err ? styles.inputError : {}) });

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = {
  page: {
    minHeight: '100vh',
    position: 'relative',
    zIndex: 1,
    maxWidth: 860,
    margin: '0 auto',
    padding: '0 20px 60px',
  },
  header: {
    borderBottom: '1px solid rgba(184,146,42,0.3)',
    padding: '20px 0',
  },
  headerInner: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  },
  logoMark: {
    fontSize: 28,
    color: '#b8922a',
  },
  logoTitle: {
    fontFamily: "'Playfair Display', serif",
    fontSize: 18,
    fontWeight: 700,
    color: '#f5f2ec',
    letterSpacing: '0.02em',
  },
  logoSub: {
    fontSize: 11,
    color: '#b8922a',
    letterSpacing: '0.18em',
    textTransform: 'uppercase',
  },
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  },
  testToggle: { cursor: 'pointer' },
  testBadge: {
    display: 'inline-block',
    padding: '4px 12px',
    borderRadius: 4,
    fontSize: 11,
    letterSpacing: '0.1em',
    fontWeight: 600,
    background: 'rgba(255,255,255,0.08)',
    color: '#6b6b7e',
    border: '1px solid rgba(255,255,255,0.1)',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  testBadgeOn: {
    background: 'rgba(184,146,42,0.15)',
    color: '#d4a93c',
    border: '1px solid rgba(184,146,42,0.4)',
  },
  hero: {
    textAlign: 'center',
    padding: '52px 0 40px',
  },
  heroRule: {
    width: 60,
    height: 1,
    background: 'linear-gradient(90deg, transparent, #b8922a, transparent)',
    margin: '0 auto 28px',
  },
  heroTitle: {
    fontFamily: "'Playfair Display', serif",
    fontSize: 'clamp(32px, 5vw, 52px)',
    fontWeight: 900,
    lineHeight: 1.15,
    color: '#f5f2ec',
    marginBottom: 18,
    letterSpacing: '-0.01em',
  },
  heroSub: {
    fontSize: 16,
    color: '#a0a0b4',
    maxWidth: 560,
    margin: '0 auto 28px',
    lineHeight: 1.7,
    fontWeight: 300,
  },
  progressWrap: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: 0,
    marginBottom: 36,
    padding: '0 10px',
  },
  progressItem: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    position: 'relative',
    flex: 1,
    maxWidth: 140,
  },
  progressDot: {
    width: 36,
    height: 36,
    borderRadius: '50%',
    border: '2px solid rgba(255,255,255,0.15)',
    background: 'rgba(255,255,255,0.04)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 11,
    fontWeight: 700,
    color: '#4a4a5a',
    letterSpacing: '0.05em',
    zIndex: 1,
    transition: 'all 0.3s',
  },
  progressActive: {
    border: '2px solid #b8922a',
    background: 'rgba(184,146,42,0.15)',
    color: '#d4a93c',
    boxShadow: '0 0 16px rgba(184,146,42,0.3)',
  },
  progressDone: {
    border: '2px solid #b8922a',
    background: '#b8922a',
    color: '#0a0a0f',
  },
  progressLabel: {
    marginTop: 8,
    fontSize: 11,
    color: '#4a4a5a',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    fontWeight: 500,
    textAlign: 'center',
  },
  progressLabelActive: {
    color: '#d4a93c',
  },
  progressLine: {
    position: 'absolute',
    top: 18,
    left: '50%',
    width: '100%',
    height: 1,
    background: 'rgba(255,255,255,0.1)',
    zIndex: 0,
  },
  progressLineDone: {
    background: '#b8922a',
  },
  card: {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 16,
    padding: 'clamp(24px, 4vw, 48px)',
    backdropFilter: 'blur(12px)',
  },
  sectionTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: 16,
    marginTop: 32,
    marginBottom: 20,
    fontSize: 11,
    letterSpacing: '0.2em',
    textTransform: 'uppercase',
    color: '#b8922a',
    fontWeight: 600,
  },
  sectionLine: {
    flex: 1,
    height: 1,
    background: 'linear-gradient(90deg, rgba(184,146,42,0.4), transparent)',
  },
  row: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: 16,
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    color: '#8888a0',
    fontWeight: 500,
  },
  input: {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: 8,
    padding: '11px 14px',
    color: '#f5f2ec',
    fontSize: 15,
    outline: 'none',
    transition: 'border-color 0.2s, box-shadow 0.2s',
    width: '100%',
    fontFamily: "'DM Sans', sans-serif",
  },
  inputError: {
    border: '1px solid rgba(192,57,43,0.6)',
    background: 'rgba(192,57,43,0.05)',
  },
  errorText: {
    fontSize: 11,
    color: '#e74c3c',
    letterSpacing: '0.04em',
  },
  navRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    marginTop: 40,
    paddingTop: 28,
    borderTop: '1px solid rgba(255,255,255,0.07)',
  },
  btnPrimary: {
    background: 'linear-gradient(135deg, #b8922a, #d4a93c)',
    color: '#0a0a0f',
    border: 'none',
    borderRadius: 8,
    padding: '13px 32px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: 14,
    fontWeight: 700,
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    cursor: 'pointer',
    transition: 'opacity 0.2s, transform 0.15s',
  },
  btnSecondary: {
    background: 'transparent',
    color: '#8888a0',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 8,
    padding: '13px 24px',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: 14,
    fontWeight: 500,
    cursor: 'pointer',
  },
  btnDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
  },
  alert: {
    marginTop: 20,
    padding: '14px 18px',
    borderRadius: 8,
    fontSize: 14,
    fontWeight: 500,
  },
  alertError: {
    background: 'rgba(192,57,43,0.1)',
    border: '1px solid rgba(192,57,43,0.3)',
    color: '#e88a7f',
  },
  alertWarn: {
    background: 'rgba(184,146,42,0.1)',
    border: '1px solid rgba(184,146,42,0.3)',
    color: '#d4a93c',
  },
  stepHint: {
    fontSize: 13,
    color: '#6b6b7e',
    marginBottom: 20,
    lineHeight: 1.6,
  },
  code: {
    fontFamily: 'monospace',
    background: 'rgba(255,255,255,0.07)',
    padding: '1px 6px',
    borderRadius: 4,
    fontSize: 12,
  },
  reviewGrid: {
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: 10,
    overflow: 'hidden',
  },
  reviewRow: {
    display: 'flex',
    padding: '12px 18px',
    borderBottom: '1px solid rgba(255,255,255,0.05)',
    gap: 16,
  },
  reviewKey: {
    fontSize: 12,
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    color: '#6b6b7e',
    width: 130,
    flexShrink: 0,
  },
  reviewVal: {
    fontSize: 14,
    color: '#d4d4e4',
    wordBreak: 'break-all',
  },
  footer: {
    textAlign: 'center',
    marginTop: 48,
    fontSize: 13,
    color: '#4a4a5a',
    lineHeight: 1.7,
  },
  footerLink: {
    color: '#b8922a',
    textDecoration: 'none',
  },
  successPage: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  successCard: {
    textAlign: 'center',
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(184,146,42,0.3)',
    borderRadius: 20,
    padding: 56,
    maxWidth: 480,
  },
  successIcon: {
    width: 72,
    height: 72,
    borderRadius: '50%',
    background: 'rgba(184,146,42,0.15)',
    border: '2px solid #b8922a',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 28,
    color: '#d4a93c',
    margin: '0 auto 28px',
  },
  successTitle: {
    fontFamily: "'Playfair Display', serif",
    fontSize: 32,
    fontWeight: 700,
    color: '#f5f2ec',
    marginBottom: 16,
  },
  successText: {
    fontSize: 16,
    color: '#8888a0',
    lineHeight: 1.7,
    marginBottom: 24,
  },
  successId: {
    fontSize: 12,
    color: '#b8922a',
    letterSpacing: '0.1em',
    fontFamily: 'monospace',
  },
};
