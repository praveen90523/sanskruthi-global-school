import { Icon, type IconName } from "@/components/ui/icon";
import { dayScholarSteps, residentialSteps, type AdmissionStep } from "@/config/admissions";
import "./admission-process.css";

function AdmissionProcessCard({ id, title, icon, tone, steps }: {
  id: string;
  title: string;
  icon: IconName;
  tone: "day" | "residential";
  steps: readonly AdmissionStep[];
}) {
  return (
    <article className="admission-process-card" data-tone={tone} id={id} aria-labelledby={`${id}-title`}>
      <header className="admission-process-card-heading">
        <span className="admission-process-heading-icon"><Icon name={icon} /></span>
        <h3 id={`${id}-title`}>{title}</h3>
        <span className="admission-process-badge">{steps.length} Steps</span>
      </header>
      <ol className="admission-process-steps" role="list">
        {steps.map((step, index) => (
          <li key={step.title}>
            <span className="admission-process-number" aria-hidden="true">{index + 1}</span>
            <div className="admission-process-step-content">
              <span className="admission-process-step-icon"><Icon name={step.icon} /></span>
              <div>
                <h4>{step.title}</h4>
                <p>{step.description}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </article>
  );
}

export function AdmissionProcess() {
  return (
    <section id="admission-process" className="admission-process interior-section" aria-labelledby="procedures-title">
      <header className="admission-process-intro">
        <p className="admission-process-kicker">Admission Process</p>
        <h2 id="procedures-title">A Simple &amp; Transparent <span>Admission Journey</span></h2>
        <p>Two clear pathways for Day Scholars and Residential Students, designed for a smooth and welcoming experience.</p>
      </header>
      <p className="admission-process-preschool"><Icon name="book" /><span><strong>No test for Nursery / pre-school.</strong> Written admission tests apply only to classes beyond pre-school.</span></p>
      <div className="admission-process-grid">
        <AdmissionProcessCard id="day-scholar-process" title="Day Scholars" icon="backpack" tone="day" steps={dayScholarSteps} />
        <AdmissionProcessCard id="residential-process" title="Residential Students" icon="bed" tone="residential" steps={residentialSteps} />
      </div>
      <div className="admission-process-note">
        <span><Icon name="info" /></span>
        <p>Throughout both procedures, the school maintains records of interactions, tests and interviews, communicates in a timely manner, and aims to make families feel welcome.</p>
      </div>
    </section>
  );
}
