import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { blockItem, blockList } from "@elea/ds";
import { motion } from "motion/react";
import { useMemory } from "../memory/store";
import { DomainView } from "./DomainView";
import styles from "./Topic.module.css";

/** Route `/entreprise/domaine/:domainId`. */
export function DomainPage() {
  const { domainId = "" } = useParams();
  const domain = useMemory((s) => s.domains.find((d) => d.id === domainId));

  if (!domain) {
    return (
      <main className={styles.page}>
        <Link to="/entreprise" className={styles.back}>
          <ArrowLeft size={18} strokeWidth={1.75} /> Mon entreprise
        </Link>
        <p className={styles.empty}>Ce domaine n'existe pas dans la mémoire.</p>
      </main>
    );
  }

  return (
    <motion.main className={styles.page} variants={blockList} initial="hidden" animate="shown">
      <motion.div variants={blockItem}>
        <Link to="/entreprise" className={styles.back}>
          <ArrowLeft size={18} strokeWidth={1.75} /> Mon entreprise
        </Link>
      </motion.div>
      <motion.div variants={blockItem}>
        <p className="eyebrow">Domaine</p>
        <h1 className={["voice", styles.title].join(" ")}>{domain.label}</h1>
      </motion.div>
      <motion.div variants={blockItem}>
        <DomainView domainId={domain.id} />
      </motion.div>
    </motion.main>
  );
}
