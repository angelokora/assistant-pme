import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { animate, motion } from "motion/react";
import { ChevronRight, FileText } from "lucide-react";
import { DomainCard, blockItem, blockList, formatDate } from "@elea/ds";
import { Icon } from "../blocks/icons";
import { useMemory, useGauges } from "../memory/store";
import { domainCounts } from "../memory/domainCounts";
import { sortDocumentsRecent } from "./documentLabels";
import styles from "./Company.module.css";

function AnimatedCount({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  useEffect(() => {
    const ctrl = animate(shown, value, {
      type: "spring",
      stiffness: 320,
      damping: 28,
      onUpdate: (v) => setShown(Math.round(v)),
    });
    return () => ctrl.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- animate from the last painted value
  }, [value]);
  return <span>{shown}</span>;
}

/** Écran Mon entreprise : domaines métier et documents. */
export function Company() {
  const navigate = useNavigate();
  const company = useMemory((s) => s.company);
  const domains = useMemory((s) => s.domains);
  const findings = useMemory((s) => s.findings);
  const subjects = useMemory((s) => s.subjects);
  const documents = useMemory((s) => s.documents);
  const shown = useGauges((s) => s.shown);
  const pulses = useGauges((s) => s.pulses);

  return (
    <motion.main className={styles.page} variants={blockList} initial="hidden" animate="shown">
      <motion.header variants={blockItem} className={styles.header}>
        <p className="eyebrow">Mon entreprise</p>
        <h1 className={["voice", styles.title].join(" ")}>{company.name}</h1>
        <p className={styles.meta}>
          {company.sector}
          {company.city ? (
            <>
              <span aria-hidden>·</span>
              {company.city}
            </>
          ) : null}
          {company.employees != null ? (
            <>
              <span aria-hidden>·</span>
              {company.employees} salariés
            </>
          ) : null}
        </p>
      </motion.header>

      <motion.section variants={blockItem} aria-labelledby="domains-title">
        <h2 id="domains-title" className={styles.sectionTitle}>
          Domaines
        </h2>
        <div className={styles.dims}>
          {domains.map((d) => {
            const counts = domainCounts(d.id, findings, subjects);
            return (
              <DomainCard
                key={d.id}
                id={d.id}
                label={d.label}
                icon={<Icon name={d.icon} />}
                tone={d.tone}
                summary={d.summary}
                notedCount={shown[d.id] ?? counts.noted}
                subjectCount={counts.subjects}
                pulseKey={pulses[d.id]}
                onClick={() => navigate(`/entreprise/domaine/${d.id}`)}
              />
            );
          })}
        </div>
      </motion.section>

      <motion.section variants={blockItem} aria-labelledby="documents-title">
        <h2 id="documents-title" className={styles.sectionTitle}>
          Documents
        </h2>
        <button type="button" className={styles.topicRow} onClick={() => navigate("/documents")}>
          <span className={styles.topicIcon} aria-hidden>
            <FileText size={20} strokeWidth={1.75} />
          </span>
          <span className={styles.topicBody}>
            <span className={styles.topicLabel}>Vos documents</span>
            <span className={styles.topicMeta}>
              {documents.length === 0
                ? "Factures, devis, contrats : déposez-les, je les lis"
                : `Dernier ajout ${formatDate(sortDocumentsRecent(documents)[0]!.addedAt, "short")}`}
            </span>
          </span>
          <span className={styles.topicCount} aria-label={`${documents.length} documents`}>
            <AnimatedCount value={documents.length} />
          </span>
          <ChevronRight size={18} strokeWidth={1.75} aria-hidden className={styles.chevron} />
        </button>
      </motion.section>
    </motion.main>
  );
}
