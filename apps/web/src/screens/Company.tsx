import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { animate, motion } from "motion/react";
import { ChevronRight, FileText, Search } from "lucide-react";
import { DomainCard, FindingCard, blockItem, blockList, formatDate } from "@elea/ds";
import { Icon } from "../blocks/icons";
import { foldText } from "../engine/router";
import { useDemo, type FindVariant } from "../demo/demo";
import { useMemory, useGauges } from "../memory/store";
import { domainCounts } from "../memory/domainCounts";
import { useDetail } from "../shell/detailStore";
import { DOC_KIND_LABEL, documentMatchesQuery, sortDocumentsRecent } from "./documentLabels";
import { HighlightText } from "./HighlightText";
import { findingMatchesQuery } from "./searchText";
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

function domainMatches(label: string, summary: string, query: string) {
  const q = foldText(query).trim();
  if (!q) return true;
  return foldText(label).includes(q) || foldText(summary).includes(q);
}

function subjectMatches(title: string, summary: string, query: string) {
  return findingMatchesQuery(title, summary, query);
}

/** Écran Mon entreprise : domaines, documents, recherche locale. */
export function Company() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const findFromDemo = useDemo((s) => s.findVariant);
  const variant: FindVariant =
    params.get("find") === "b" ? "b" : params.get("find") === "a" ? "a" : findFromDemo;

  const company = useMemory((s) => s.company);
  const domains = useMemory((s) => s.domains);
  const findings = useMemory((s) => s.findings);
  const subjects = useMemory((s) => s.subjects);
  const documents = useMemory((s) => s.documents);
  const today = useMemory((s) => s.today);
  const shown = useGauges((s) => s.shown);
  const pulses = useGauges((s) => s.pulses);
  const openDetail = useDetail((s) => s.open);

  const [query, setQuery] = useState("");
  const q = query.trim();
  const searching = q.length > 0;

  const matchedDomains = useMemo(
    () => domains.filter((d) => domainMatches(d.label, d.summary, q)),
    [domains, q],
  );
  const matchedSubjects = useMemo(
    () => subjects.filter((s) => subjectMatches(s.title, s.summary, q)),
    [subjects, q],
  );
  const matchedFindings = useMemo(
    () => findings.filter((f) => findingMatchesQuery(f.title, f.summary, q)),
    [findings, q],
  );
  const matchedDocs = useMemo(
    () => documents.filter((d) => documentMatchesQuery(d, q)),
    [documents, q],
  );

  const totalHits =
    matchedDomains.length + matchedSubjects.length + matchedFindings.length + matchedDocs.length;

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

      <motion.div variants={blockItem} className={styles.searchWrap}>
        <Search size={18} strokeWidth={1.75} aria-hidden className={styles.searchIcon} />
        <input
          type="search"
          className={styles.search}
          placeholder="Chercher dans mon entreprise…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Chercher dans mon entreprise"
        />
      </motion.div>

      {searching ? (
        totalHits === 0 ? (
          <motion.p variants={blockItem} className={styles.emptySearch}>
            Rien ne correspond. Essayez un autre mot, ou posez la question à Éléa.
          </motion.p>
        ) : variant === "b" ? (
          <motion.section variants={blockItem} className={styles.tiles} aria-label="Résultats par domaine">
            {domains.map((d) => {
              const domainHits = matchedDomains.some((x) => x.id === d.id);
              const subHits = matchedSubjects.filter((s) => s.domainId === d.id);
              const findHits = matchedFindings.filter((f) => f.domainId === d.id);
              const docHits = matchedDocs.filter((doc) => {
                const sub = subjects.find((s) => s.id === doc.subjectId);
                return sub?.domainId === d.id;
              });
              if (!domainHits && !subHits.length && !findHits.length && !docHits.length) return null;
              return (
                <article key={d.id} className={styles.tile}>
                  <button type="button" className={styles.tileHead} onClick={() => navigate(`/entreprise/domaine/${d.id}`)}>
                    <Icon name={d.icon} />
                    <HighlightText text={d.label} query={q} />
                    <ChevronRight size={16} strokeWidth={1.75} aria-hidden />
                  </button>
                  <ul className={styles.tileList}>
                    {subHits.map((s) => (
                      <li key={s.id}>
                        <button type="button" onClick={() => navigate(`/sujet/${s.id}`)}>
                          <HighlightText text={s.title} query={q} />
                        </button>
                      </li>
                    ))}
                    {findHits.slice(0, 4).map((f) => (
                      <li key={f.id}>
                        <button
                          type="button"
                          onClick={() => {
                            openDetail("finding", f.id);
                            navigate(`/finding/${f.id}`);
                          }}
                        >
                          <HighlightText text={f.title} query={q} />
                        </button>
                      </li>
                    ))}
                    {docHits.map((doc) => (
                      <li key={doc.id}>
                        <button type="button" onClick={() => navigate(`/documents?doc=${doc.id}`)}>
                          <HighlightText text={doc.title} query={q} />
                        </button>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </motion.section>
        ) : (
          <>
            {matchedDomains.length > 0 && (
              <motion.section variants={blockItem} aria-labelledby="hit-domains">
                <h2 id="hit-domains" className={styles.sectionTitle}>
                  Domaines
                </h2>
                <ul className={styles.hitList}>
                  {matchedDomains.map((d) => (
                    <li key={d.id}>
                      <button type="button" className={styles.hitRow} onClick={() => navigate(`/entreprise/domaine/${d.id}`)}>
                        <Icon name={d.icon} />
                        <span>
                          <HighlightText text={d.label} query={q} />
                          <span className={styles.hitMeta}>{d.summary}</span>
                        </span>
                        <ChevronRight size={18} strokeWidth={1.75} aria-hidden />
                      </button>
                    </li>
                  ))}
                </ul>
              </motion.section>
            )}
            {matchedSubjects.length > 0 && (
              <motion.section variants={blockItem} aria-labelledby="hit-subjects">
                <h2 id="hit-subjects" className={styles.sectionTitle}>
                  Sujets traités
                </h2>
                <ul className={styles.hitList}>
                  {matchedSubjects.map((s) => (
                    <li key={s.id}>
                      <button type="button" className={styles.hitRow} onClick={() => navigate(`/sujet/${s.id}`)}>
                        <Icon name={s.icon} />
                        <span>
                          <HighlightText text={s.title} query={q} />
                          <span className={styles.hitMeta}>{s.summary}</span>
                        </span>
                        <ChevronRight size={18} strokeWidth={1.75} aria-hidden />
                      </button>
                    </li>
                  ))}
                </ul>
              </motion.section>
            )}
            {matchedFindings.length > 0 && (
              <motion.section variants={blockItem} aria-labelledby="hit-findings">
                <h2 id="hit-findings" className={styles.sectionTitle}>
                  Constats
                </h2>
                <ul className={styles.findingList}>
                  {matchedFindings.map((f) => {
                    const subject = subjects.find((s) => s.id === f.subjectId);
                    const domain = domains.find((d) => d.id === f.domainId);
                    return (
                      <li key={f.id}>
                        <FindingCard
                          findingType={f.type}
                          title={f.title}
                          titleNode={<HighlightText text={f.title} query={q} />}
                          topicLabel={subject?.title ?? domain?.label ?? f.domainId}
                          createdAt={f.createdAt}
                          today={today}
                          origin={f.origin}
                          confidence={f.confidence}
                          variant="compact"
                          onClick={() => {
                            openDetail("finding", f.id);
                            navigate(`/finding/${f.id}`);
                          }}
                        />
                      </li>
                    );
                  })}
                </ul>
              </motion.section>
            )}
            {matchedDocs.length > 0 && (
              <motion.section variants={blockItem} aria-labelledby="hit-docs">
                <h2 id="hit-docs" className={styles.sectionTitle}>
                  Documents
                </h2>
                <ul className={styles.hitList}>
                  {matchedDocs.map((d) => (
                    <li key={d.id}>
                      <button type="button" className={styles.hitRow} onClick={() => navigate(`/documents?doc=${d.id}`)}>
                        <FileText size={20} strokeWidth={1.75} />
                        <span>
                          <HighlightText text={d.title} query={q} />
                          <span className={styles.hitMeta}>{DOC_KIND_LABEL[d.kind]}</span>
                        </span>
                        <ChevronRight size={18} strokeWidth={1.75} aria-hidden />
                      </button>
                    </li>
                  ))}
                </ul>
              </motion.section>
            )}
          </>
        )
      ) : (
        <>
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
        </>
      )}
    </motion.main>
  );
}
