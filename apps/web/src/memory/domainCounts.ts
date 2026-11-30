import type { Finding, Subject } from "../engine/types";

/** Compteurs affichés sur une carte de domaine. */
export function domainCounts(domainId: string, findings: Finding[], subjects: Subject[]) {
  return {
    noted: findings.filter((f) => f.domainId === domainId).length,
    subjects: subjects.filter((s) => s.domainId === domainId).length,
  };
}
