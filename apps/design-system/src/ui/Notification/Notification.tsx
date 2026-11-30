import type { ReactNode } from "react";
import { motion, type HTMLMotionProps } from "motion/react";
import { press, spring } from "../../motion/springs";
import styles from "./Notification.module.css";

export type NotificationStatus = "unread" | "read" | "settled";
export type NotificationKind = "alert" | "monday" | "plan-reminder" | "source" | "deadline";

const KIND_LABEL: Record<NotificationKind, string> = {
  alert: "Alerte",
  monday: "Point du lundi",
  "plan-reminder": "Rappel",
  source: "Source",
  deadline: "Échéance",
};

type Props = Omit<HTMLMotionProps<"button">, "children" | "type"> & {
  kind: NotificationKind;
  status: NotificationStatus;
  title: string;
  body: string;
  /** Heure ou date relative affichée à droite. */
  timeLabel: string;
  /** Domaine, plan ou contexte lié. */
  contextLabel?: string;
  icon: ReactNode;
  /** Libellé d'action secondaire (ex. « Préparer une relance »). */
  actionLabel?: string;
  onAction?: () => void;
};

/** Ligne de notification : icône de type, titre, résumé, heure, état non lue / lue / réglée. */
export function Notification({
  kind,
  status,
  title,
  body,
  timeLabel,
  contextLabel,
  icon,
  actionLabel,
  onAction,
  className,
  ...rest
}: Props) {
  return (
    <motion.button
      type="button"
      whileTap={press}
      transition={spring.snappy}
      className={[styles.row, styles[status], className].filter(Boolean).join(" ")}
      aria-label={`${KIND_LABEL[kind]} : ${title}${status === "unread" ? " (non lue)" : status === "settled" ? " (réglée)" : ""}`}
      {...rest}
    >
      <span className={[styles.icon, styles[`kind-${kind}`]].join(" ")} aria-hidden>
        {icon}
      </span>
      <span className={styles.body}>
        <span className={styles.top}>
          <span className={styles.title}>{title}</span>
          <span className={styles.time}>{timeLabel}</span>
        </span>
        <span className={styles.text}>{body}</span>
        <span className={styles.meta}>
          {contextLabel ? <span className={styles.context}>{contextLabel}</span> : null}
          {status === "settled" ? <span className={styles.settledTag}>Réglée</span> : null}
          {status === "unread" ? <span className={styles.dot} aria-hidden /> : null}
        </span>
        {status !== "settled" && actionLabel && onAction ? (
          <span
            className={styles.action}
            role="link"
            tabIndex={-1}
            onClick={(e) => {
              e.stopPropagation();
              onAction();
            }}
          >
            {actionLabel}
          </span>
        ) : null}
      </span>
    </motion.button>
  );
}
