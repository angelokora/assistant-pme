import { NavLink, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { Elephant, spring } from "@elea/ds";
import { useMemory } from "../memory/store";
import { DESTINATIONS, type DestinationId } from "./destinations";
import styles from "./BottomNav.module.css";

type Props = {
  active: DestinationId | null;
  /**
   * Accueil C : l'éléphant du menu déclenche la parole (comme le héros),
   * au lieu d'ouvrir le mode texte.
   */
  speakOnComposer?: boolean;
};

/** Barre basse mobile (variante A) : destinations + composer au centre (toujours 5 emplacements). */
export function BottomNav({ active, speakOnComposer }: Props) {
  const navigate = useNavigate();
  const unread = useMemory((s) => s.notifications.filter((n) => n.status === "unread").length);
  const left = DESTINATIONS.slice(0, 2);
  const right = DESTINATIONS.slice(2);

  return (
    <nav className={styles.bar} aria-label="Navigation principale">
      {left.map((d) => (
        <NavItem
          key={d.id}
          to={d.path}
          label={d.label}
          icon={d.icon}
          active={active === d.id}
          badge={d.id === "notifications" ? unread : 0}
        />
      ))}
      <button
        type="button"
        className={styles.composer}
        aria-label={speakOnComposer ? "Toucher pour parler" : "Demander à Éléa"}
        onClick={() =>
          navigate("/", { state: speakOnComposer ? { speak: true } : { openComposer: true } })
        }
      >
        <Elephant size={48} state="idle" decorative mic="badge" />
      </button>
      {right.map((d) => (
        <NavItem
          key={d.id}
          to={d.path}
          label={d.label}
          icon={d.icon}
          active={active === d.id}
          badge={d.id === "notifications" ? unread : 0}
        />
      ))}
    </nav>
  );
}

function NavItem({
  to,
  label,
  icon: Icon,
  active,
  badge = 0,
}: {
  to: string;
  label: string;
  icon: (typeof DESTINATIONS)[number]["icon"];
  active: boolean;
  badge?: number;
}) {
  const topicFallback = to === "/entreprise";
  return (
    <NavLink
      to={to}
      data-subject-fallback={topicFallback ? "" : undefined}
      className={[styles.item, active && styles.itemActive].filter(Boolean).join(" ")}
      end={to === "/"}
      aria-label={badge > 0 ? `${label}, ${badge} non lue${badge > 1 ? "s" : ""}` : undefined}
    >
      <span className={styles.iconWrap}>
        {active && <motion.span layoutId="nav-active" className={styles.activePip} transition={spring.snappy} />}
        <Icon size={22} strokeWidth={1.75} aria-hidden />
        {badge > 0 ? <span className={styles.badge}>{badge > 9 ? "9+" : badge}</span> : null}
      </span>
      <span className={styles.label}>{label}</span>
    </NavLink>
  );
}
