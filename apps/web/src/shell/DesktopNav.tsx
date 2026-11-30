import { NavLink, useLocation, useNavigate, useParams } from "react-router-dom";
import { motion } from "motion/react";
import { Avatar, spring } from "@elea/ds";
import { EleaLogo } from "../demo/EleaLogo";
import { useMemory } from "../memory/store";
import { DESTINATIONS, type DestinationId } from "./destinations";
import styles from "./DesktopNav.module.css";

type Props = {
  active: DestinationId | null;
};

/** Colonne gauche desktop : navigation + sujets traités + profil. */
export function DesktopNav({ active }: Props) {
  const location = useLocation();
  const navigate = useNavigate();
  const params = useParams();
  const subjects = useMemory((s) => s.subjects);
  const findings = useMemory((s) => s.findings);
  const unread = useMemory((s) => s.notifications.filter((n) => n.status === "unread").length);
  const owner = useMemory((s) => s.owner);
  const onProfile = location.pathname.startsWith("/profil");
  const initials = `${owner.firstName.charAt(0)}${owner.lastName.charAt(0)}`.toUpperCase();

  const subjectFromPath = location.pathname.match(/^\/sujet\/([^/]+)/)?.[1];
  const findingFromPath = location.pathname.match(/^\/finding\/([^/]+)/)?.[1];
  const activeSubjectId =
    subjectFromPath ??
    (findingFromPath ? findings.find((f) => f.id === findingFromPath)?.subjectId : undefined) ??
    (typeof params.subjectId === "string" ? params.subjectId : undefined);

  return (
    <aside className={styles.aside} aria-label="Navigation et sujets traités">
      <EleaLogo className={styles.brand} />
      <nav aria-label="Navigation principale">
        <ul className={styles.nav}>
          {DESTINATIONS.map((d) => {
            const Icon = d.icon;
            const isActive = active === d.id;
            return (
              <li key={d.id}>
                <NavLink
                  to={d.path}
                  end={d.path === "/"}
                  className={[styles.item, isActive && styles.itemActive].filter(Boolean).join(" ")}
                >
                  {isActive && <motion.span layoutId="nav-active-desk" className={styles.pip} transition={spring.snappy} />}
                  <Icon size={18} strokeWidth={1.75} aria-hidden />
                  <span>{d.label}</span>
                  {d.id === "notifications" && unread > 0 ? (
                    <span className={styles.badge} aria-label={`${unread} non lue${unread > 1 ? "s" : ""}`}>
                      {unread > 9 ? "9+" : unread}
                    </span>
                  ) : null}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className={styles.topics}>
        <p className={styles.topicsTitle}>Sujets traités</p>
        <ul className={styles.topicList}>
          {subjects.map((s) => {
            const count = findings.filter((f) => f.subjectId === s.id).length;
            const subjectActive = activeSubjectId === s.id;
            return (
              <li key={s.id}>
                <NavLink
                  to={`/sujet/${s.id}`}
                  data-subject-target={s.id}
                  className={[styles.topic, subjectActive && styles.topicActive].filter(Boolean).join(" ")}
                  aria-current={subjectActive ? "page" : undefined}
                >
                  <span>{s.title}</span>
                  <span className={styles.count}>{count}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </div>

      <div className={styles.profile}>
        <Avatar
          initials={initials}
          label={`Profil de ${owner.firstName} ${owner.lastName}`}
          active={onProfile}
          onClick={() => navigate("/profil")}
        />
        <button type="button" className={styles.profileText} onClick={() => navigate("/profil")}>
          <span className={styles.profileName}>
            {owner.firstName} {owner.lastName}
          </span>
          <span className={styles.profileHint}>Profil</span>
        </button>
      </div>
    </aside>
  );
}
