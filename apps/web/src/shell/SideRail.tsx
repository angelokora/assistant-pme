import { NavLink } from "react-router-dom";
import { motion } from "motion/react";
import { spring } from "@elea/ds";
import { EleaLogo } from "../demo/EleaLogo";
import { useMemory } from "../memory/store";
import { DESTINATIONS, type DestinationId } from "./destinations";
import styles from "./SideRail.module.css";

type Props = {
  active: DestinationId | null;
};

/** Rail vertical tablette (640–1023 px). */
export function SideRail({ active }: Props) {
  const unread = useMemory((s) => s.notifications.filter((n) => n.status === "unread").length);
  return (
    <nav className={styles.rail} aria-label="Navigation principale">
      <EleaLogo className={styles.brand} />
      <ul className={styles.list}>
        {DESTINATIONS.map((d) => {
          const Icon = d.icon;
          const isActive = active === d.id;
          return (
            <li key={d.id}>
              <NavLink
                to={d.path}
                end={d.path === "/"}
                data-subject-fallback={d.path === "/entreprise" ? "" : undefined}
                className={[styles.item, isActive && styles.itemActive].filter(Boolean).join(" ")}
                aria-label={
                  d.id === "notifications" && unread > 0
                    ? `${d.label}, ${unread} non lue${unread > 1 ? "s" : ""}`
                    : undefined
                }
              >
                {isActive && <motion.span layoutId="nav-active-rail" className={styles.pip} transition={spring.snappy} />}
                <span className={styles.iconWrap}>
                  <Icon size={20} strokeWidth={1.75} aria-hidden />
                  {d.id === "notifications" && unread > 0 ? (
                    <span className={styles.badge}>{unread > 9 ? "9+" : unread}</span>
                  ) : null}
                </span>
                <span>{d.label}</span>
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
