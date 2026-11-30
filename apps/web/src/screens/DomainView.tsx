import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { ChevronRight } from "lucide-react";
import { DomainCard, FindingCard, formatDate, type FindingType } from "@elea/ds";
import { Icon } from "../blocks/icons";
import { useMemory, useGauges } from "../memory/store";
import { domainCounts } from "../memory/domainCounts";
import { useDetail } from "../shell/detailStore";
import { FilterBar, FilterChip, FilterSection } from "./FilterBar";
import { FINDING_TYPE_FILTER, sortFindingsRecent, typesPresent } from "./findings";
import styles from "./DomainView.module.css";

type Props = {
  domainId: string;
  /** Dans une feuille (onboarding) : pas de retour, en-tête compact. */
  embedded?: boolean;
  openFindingId?: string;
};

/** Contenu d'un domaine : sujets traités, savoir, manques. */
export function DomainView({ domainId, embedded, openFindingId }: Props) {
  const navigate = useNavigate();
  const openDetail = useDetail((s) => s.open);
  const domain = useMemory((s) => s.domains.find((d) => d.id === domainId));
  const findings = useMemory((s) => s.findings);
  const subjects = useMemory((s) => s.subjects);
  const plans = useMemory((s) => s.plans);
  const today = useMemory((s) => s.today);
  const shown = useGauges((s) => s.shown);
  const pulses = useGauges((s) => s.pulses);
  const [filter, setFilter] = useState<FindingType | "all">("all");
  const counts = domainCounts(domainId, findings, subjects);

  const domainFindings = useMemo(
    () => sortFindingsRecent(findings.filter((f) => f.domainId === domainId)),
    [findings, domainId],
  );
  const present = useMemo(() => typesPresent(domainFindings), [domainFindings]);
  const visible = filter === "all" ? domainFindings : domainFindings.filter((f) => f.type === filter);

  const domainSubjects = useMemo(
    () => subjects.filter((s) => s.domainId === domainId),
    [subjects, domainId],
  );

  const gaps = domain?.gaps ?? [];

  if (!domain) {
    return <p className={styles.empty}>Ce domaine n'existe pas dans la mémoire.</p>;
  }

  return (
    <div className={[styles.view, embedded && styles.embedded].filter(Boolean).join(" ")}>
      {!embedded && (
        <header className={styles.header}>
          <DomainCard
            id={domain.id}
            label={domain.label}
            icon={<Icon name={domain.icon} />}
            tone={domain.tone}
            summary={domain.summary}
            notedCount={shown[domain.id] ?? counts.noted}
            subjectCount={counts.subjects}
            pulseKey={pulses[domain.id]}
          />
        </header>
      )}

      {embedded && (
        <div className={styles.embedHead}>
          <p className={styles.embedSummary}>{domain.summary}</p>
          <p className={styles.embedCounts}>
            {counts.noted <= 1 ? `${counts.noted} élément noté` : `${counts.noted} éléments notés`}
            {counts.subjects > 0
              ? ` · ${counts.subjects <= 1 ? `${counts.subjects} sujet traité` : `${counts.subjects} sujets traités`}`
              : null}
          </p>
        </div>
      )}

      <section aria-labelledby={`subj-${domainId}`}>
        <h2 id={`subj-${domainId}`} className={styles.sectionTitle}>
          Sujets traités
        </h2>
        {domainSubjects.length === 0 ? (
          <p className={["voice", styles.emptyVoice].join(" ")}>
            Aucun sujet traité dans ce domaine pour l'instant.
          </p>
        ) : (
          <ul className={styles.subjectList}>
            {domainSubjects.map((s) => {
              const count = findings.filter((f) => f.subjectId === s.id).length;
              const activePlan = plans.find(
                (p) =>
                  (p.subjectId === s.id || s.planIds.includes(p.id)) &&
                  (p.status === "active" || p.status === "waiting"),
              );
              const statusLabel =
                s.status === "active" ? "En cours" : s.status === "paused" ? "En pause" : "Résolu";
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    className={styles.subjectRow}
                    onClick={() => {
                      if (embedded) return;
                      navigate(`/sujet/${s.id}`);
                    }}
                  >
                    <span className={styles.subjectIcon} aria-hidden>
                      <Icon name={s.icon} />
                    </span>
                    <span className={styles.subjectBody}>
                      <span className={styles.subjectLabel}>{s.title}</span>
                      <span className={styles.subjectMeta}>
                        {statusLabel}
                        {" · "}
                        Dernier échange {formatDate(s.lastExchangeAt, "short")}
                        {count > 0 ? ` · ${count} constat${count > 1 ? "s" : ""}` : null}
                      </span>
                      {activePlan && !embedded ? (
                        <span
                          className={styles.planLink}
                          role="link"
                          tabIndex={0}
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/plans/${activePlan.id}`);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              e.stopPropagation();
                              navigate(`/plans/${activePlan.id}`);
                            }
                          }}
                        >
                          1 plan en cours
                        </span>
                      ) : null}
                    </span>
                    <span className={styles.subjectCount}>{count}</span>
                    {!embedded && <ChevronRight size={18} strokeWidth={1.75} aria-hidden />}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby={`know-${domainId}`}>
        <h2 id={`know-${domainId}`} className={styles.sectionTitle}>
          Ce qu'Éléa sait
        </h2>
        {domainFindings.length === 0 ? (
          <p className={["voice", styles.emptyVoice].join(" ")}>
            Je n'ai encore rien de précis sur {domain.label.toLowerCase()}.
          </p>
        ) : (
          <>
            <FilterSection>
              <FilterBar aria-label="Filtrer par type">
                <FilterChip
                  active={filter === "all"}
                  onClick={() => setFilter("all")}
                  label="Tous"
                  count={domainFindings.length}
                />
                {present.map((t) => {
                  const count = domainFindings.filter((f) => f.type === t).length;
                  return (
                    <FilterChip
                      key={t}
                      active={filter === t}
                      onClick={() => setFilter(t)}
                      label={FINDING_TYPE_FILTER[t]}
                      count={count}
                    />
                  );
                })}
              </FilterBar>
            </FilterSection>
            <LayoutGroup>
              <motion.ul className={styles.list} layout>
                <AnimatePresence mode="popLayout" initial={false}>
                  {visible.map((f) => {
                    const subject = subjects.find((s) => s.id === f.subjectId);
                    const isOpen = f.id === openFindingId;
                    return (
                      <motion.li
                        key={f.id}
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      >
                        <FindingCard
                          layoutId={isOpen || embedded ? undefined : `finding-shell-${f.id}`}
                          findingType={f.type}
                          title={f.title}
                          topicLabel={subject?.title ?? domain.label}
                          createdAt={f.createdAt}
                          today={today}
                          origin={f.origin}
                          confidence={f.confidence}
                          variant="compact"
                          onClick={() => {
                            if (embedded) return;
                            openDetail("finding", f.id);
                            navigate(`/finding/${f.id}`);
                          }}
                        />
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
              </motion.ul>
            </LayoutGroup>
          </>
        )}
      </section>

      {gaps.length > 0 && (
        <section aria-labelledby={`miss-${domainId}`}>
          <h2 id={`miss-${domainId}`} className={styles.sectionTitle}>
            Ce qui manque
          </h2>
          <ul className={styles.gapList}>
            {gaps.map((g) => (
              <li key={g.id}>
                <button
                  type="button"
                  className={styles.gapRow}
                  onClick={() => {
                    if (g.scenarioId) navigate(`/besoin/${g.scenarioId}`);
                    else navigate("/", { state: { openComposer: true, draft: g.question } });
                  }}
                >
                  <span className={styles.gapText}>{g.question}</span>
                  <ChevronRight size={18} strokeWidth={1.75} aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
