import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import {
  AlertTriangle,
  CalendarClock,
  FileSearch,
  ListChecks,
  Newspaper,
} from "lucide-react";
import {
  Notification,
  blockItem,
  blockList,
  formatDate,
  type NotificationKind,
} from "@elea/ds";
import type { AppNotification, NotificationTarget } from "../engine/types";
import { useMemory } from "../memory/store";
import { useDetail } from "../shell/detailStore";
import styles from "./Notifications.module.css";

const KIND_ICON: Record<NotificationKind, typeof AlertTriangle> = {
  alert: AlertTriangle,
  monday: Newspaper,
  "plan-reminder": ListChecks,
  source: FileSearch,
  deadline: CalendarClock,
};

type GroupId = "today" | "week" | "earlier";

const GROUP_LABEL: Record<GroupId, string> = {
  today: "Aujourd'hui",
  week: "Cette semaine",
  earlier: "Plus tôt",
};

function dayOffset(isoDay: string, today: string) {
  const a = new Date(`${isoDay}T12:00:00`);
  const b = new Date(`${today}T12:00:00`);
  return Math.round((b.getTime() - a.getTime()) / 86_400_000);
}

function groupFor(createdAt: string, today: string): GroupId {
  const day = createdAt.slice(0, 10);
  const offset = dayOffset(day, today);
  if (offset <= 0) return "today";
  if (offset < 7) return "week";
  return "earlier";
}

function timeLabel(createdAt: string, today: string) {
  const day = createdAt.slice(0, 10);
  if (day === today) {
    const [h, m] = createdAt.slice(11, 16).split(":");
    return `${Number(h)} h${m && m !== "00" ? `\u202f${m}` : ""}`;
  }
  return formatDate(day, "short");
}

/** Centre de notifications : groupées, liées à la mémoire. */
export function Notifications() {
  const navigate = useNavigate();
  const today = useMemory((s) => s.today);
  const notifications = useMemory((s) => s.notifications);
  const domains = useMemory((s) => s.domains);
  const plans = useMemory((s) => s.plans);
  const markRead = useMemory((s) => s.markNotificationRead);
  const markAll = useMemory((s) => s.markAllNotificationsRead);
  const openDetail = useDetail((s) => s.open);

  const unread = notifications.filter((n) => n.status === "unread").length;

  const groups = useMemo(() => {
    const buckets: Record<GroupId, AppNotification[]> = { today: [], week: [], earlier: [] };
    const sorted = [...notifications].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    for (const n of sorted) buckets[groupFor(n.createdAt, today)].push(n);
    return (["today", "week", "earlier"] as const)
      .map((id) => ({ id, items: buckets[id] }))
      .filter((g) => g.items.length > 0);
  }, [notifications, today]);

  function openTarget(target: NotificationTarget) {
    switch (target.kind) {
      case "plan":
        openDetail("plan", target.planId);
        navigate(`/plans/${target.planId}`);
        break;
      case "finding":
        openDetail("finding", target.findingId);
        navigate(`/finding/${target.findingId}`);
        break;
      case "subject":
        navigate(`/sujet/${target.subjectId}`);
        break;
      case "documents":
        navigate("/documents");
        break;
      case "scenario":
        navigate(`/besoin/${target.scenarioId}`);
        break;
      case "composer":
        navigate("/", { state: { openComposer: true } });
        break;
    }
  }

  function openNotification(n: AppNotification) {
    markRead(n.id);
    openTarget(n.target);
  }

  function contextLabel(n: AppNotification) {
    if (n.domainId) {
      const d = domains.find((x) => x.id === n.domainId);
      if (d) return d.label;
    }
    if (n.planId) {
      const p = plans.find((x) => x.id === n.planId);
      if (p) return p.title;
    }
    if (n.target.kind === "documents") return "Documents";
    return undefined;
  }

  return (
    <motion.main className={styles.page} variants={blockList} initial="hidden" animate="shown">
      <motion.header variants={blockItem} className={styles.header}>
        <div className={styles.headerRow}>
          <div>
            <p className="eyebrow">À surveiller</p>
            <h1 className={["voice", styles.title].join(" ")}>Notifications</h1>
          </div>
          {unread > 0 ? (
            <button type="button" className={styles.markAll} onClick={() => markAll()}>
              Tout marquer comme lu
            </button>
          ) : null}
        </div>
      </motion.header>

      {groups.length === 0 ? (
        <motion.p variants={blockItem} className={styles.empty}>
          Rien à signaler pour l'instant.
        </motion.p>
      ) : (
        groups.map((g) => (
          <motion.section key={g.id} variants={blockItem} aria-labelledby={`notif-${g.id}`}>
            <h2 id={`notif-${g.id}`} className={styles.sectionTitle}>
              {GROUP_LABEL[g.id]}
            </h2>
            <ul className={styles.list}>
              {g.items.map((n) => {
                const Icon = KIND_ICON[n.kind];
                return (
                  <li key={n.id}>
                    <Notification
                      kind={n.kind}
                      status={n.status}
                      title={n.title}
                      body={n.body}
                      timeLabel={timeLabel(n.createdAt, today)}
                      contextLabel={contextLabel(n)}
                      icon={<Icon size={18} strokeWidth={1.75} />}
                      actionLabel={n.actionLabel}
                      onAction={
                        n.actionTarget
                          ? () => {
                              markRead(n.id);
                              openTarget(n.actionTarget!);
                            }
                          : undefined
                      }
                      onClick={() => openNotification(n)}
                    />
                  </li>
                );
              })}
            </ul>
          </motion.section>
        ))
      )}
    </motion.main>
  );
}
