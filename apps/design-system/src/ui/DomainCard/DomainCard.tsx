import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, animate, motion, useAnimationControls } from "motion/react";
import { ChevronRight } from "lucide-react";
import { press, spring } from "../../motion/springs";
import styles from "./DomainCard.module.css";

export type DomainTone = "icy" | "teal" | "cherry" | "bronze" | "ink";

type Props = {
  id: string;
  label: string;
  icon: ReactNode;
  tone: DomainTone;
  summary: string;
  /** Nombre d'éléments notés (constats) dans ce domaine. */
  notedCount: number;
  /** Nombre de sujets traités, affiché seulement s'il y en a. */
  subjectCount?: number;
  /** Incrémenter pour déclencher le battement de réception (« Noté dans… » qui arrive). */
  pulseKey?: number;
  compact?: boolean;
  onClick?: () => void;
};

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

/** Carte d'un domaine métier. Cible des vols « Noté dans… » ; compteur sans jauge de fin. */
export function DomainCard({
  id,
  label,
  icon,
  tone,
  summary,
  notedCount,
  subjectCount = 0,
  pulseKey = 0,
  compact,
  onClick,
}: Props) {
  const controls = useAnimationControls();
  const [ripple, setRipple] = useState(0);

  function beat() {
    setRipple((r) => r + 1);
    void controls.start({ scale: [1, 1.04, 1], transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } });
  }

  useEffect(() => {
    if (!pulseKey) return;
    beat();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pulseKey]);

  const notedLabel =
    notedCount <= 0 ? (
      <>Aucun élément noté</>
    ) : notedCount === 1 ? (
      <>
        <AnimatedCount value={notedCount} /> élément noté
      </>
    ) : (
      <>
        <AnimatedCount value={notedCount} /> éléments notés
      </>
    );

  const subjectLabel =
    subjectCount <= 0
      ? null
      : subjectCount === 1
        ? (
            <>
              <AnimatedCount value={subjectCount} /> sujet traité
            </>
          )
        : (
            <>
              <AnimatedCount value={subjectCount} /> sujets traités
            </>
          );

  return (
    <motion.button
      type="button"
      animate={controls}
      whileTap={press}
      onClick={onClick}
      data-domain-target={id}
      className={[styles.card, compact && styles.compact].filter(Boolean).join(" ")}
      aria-label={`${label} : ${summary}`}
    >
      <AnimatePresence>
        {ripple > 0 && (
          <motion.span
            key={ripple}
            className={styles.ripple}
            initial={{ opacity: 0.55, scale: 0.6 }}
            animate={{ opacity: 0, scale: 1.6 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          />
        )}
      </AnimatePresence>
      <span className={styles.top}>
        <span className={[styles.icon, styles[tone]].join(" ")}>{icon}</span>
        {!compact && onClick && (
          <span className={styles.chevron} aria-hidden>
            <ChevronRight size={16} strokeWidth={2} />
          </span>
        )}
      </span>
      <span className={styles.titleRow}>
        <span className={styles.title}>{label}</span>
      </span>
      {!compact && (
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={summary}
            className={styles.summary}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.22 }}
          >
            {summary}
          </motion.span>
        </AnimatePresence>
      )}
      <span className={styles.counts}>
        <motion.span key={`n-${notedCount}`} className={styles.count} layout transition={spring.snappy}>
          {notedLabel}
        </motion.span>
        {subjectLabel && (
          <motion.span key={`s-${subjectCount}`} className={styles.count} layout transition={spring.snappy}>
            {subjectLabel}
          </motion.span>
        )}
      </span>
    </motion.button>
  );
}

/** @deprecated Utiliser `DomainTone`. */
export type DimensionTone = DomainTone;
