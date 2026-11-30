import { useCallback, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowRight, ChevronUp } from "lucide-react";
import {
  Button,
  Card,
  DomainCard,
  Elephant,
  FindingCard,
  Sheet,
  StepList,
  blockItem,
  blockList,
  formatDate,
  type FindingOrigin,
  type FindingType,
} from "@elea/ds";
import { Icon } from "../blocks/icons";
import { useDemo, type HomeVariant } from "../demo/demo";
import { routeUtterance } from "../engine/router";
import { usePlayer } from "../engine/player";
import { useDetail } from "../shell/detailStore";
import { useRadialMic } from "../shell/useRadialMic";
import { useMemory } from "../memory/store";
import { AnimatedMoneyText } from "./AnimatedEuro";
import { HomeComposer, type HomeComposerHandle } from "./HomeComposer";
import styles from "./Home.module.css";

function greeting(firstName: string) {
  const h = new Date().getHours();
  return `${h >= 18 ? "Bonsoir" : "Bonjour"} ${firstName}`;
}

function planStepStatus(status: "todo" | "doing" | "done"): "pending" | "active" | "done" {
  if (status === "done") return "done";
  if (status === "doing") return "active";
  return "pending";
}

/** Accueil hors besoin : premier lancement, ou quotidien (variantes A/B/C). */
export function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const demoVariant = useDemo((s) => s.homeVariant);
  const menuFromDemo = useDemo((s) => s.menuVariant);
  const paramV = params.get("v");
  const variant: HomeVariant =
    paramV === "a" || paramV === "b" || paramV === "c" ? paramV : demoVariant;
  const menuB = params.get("menu") === "b" || (params.get("menu") !== "a" && menuFromDemo === "b");

  const owner = useMemory((s) => s.owner);
  const account = useMemory((s) => s.account);
  const today = useMemory((s) => s.today);
  const attention = useMemory((s) => s.attention);
  const plans = useMemory((s) => s.plans);
  const findings = useMemory((s) => s.findings);
  const domains = useMemory((s) => s.domains);
  const subjects = useMemory((s) => s.subjects);
  const home = useMemory((s) => s.home);
  const openDetail = useDetail((s) => s.open);

  const [composerHandled, setComposerHandled] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const clearComposerState = useCallback(() => setComposerHandled(true), []);
  const openComposer =
    !composerHandled && !!(location.state as { openComposer?: boolean } | null)?.openComposer;
  const swipeStartY = useRef<number | null>(null);
  const composerRef = useRef<HomeComposerHandle>(null);
  const presenceRadial = useRadialMic({
    enabled: menuB && variant === "c",
    onShortPress: () => composerRef.current?.listen(),
  });

  const empty = !account.created && findings.length === 0;
  const activePlan = useMemo(() => plans.find((p) => p.status === "active") ?? plans[0], [plans]);
  const currentStep = useMemo(
    () => activePlan?.steps.find((s) => s.status === "doing") ?? activePlan?.steps.find((s) => s.status === "todo"),
    [activePlan],
  );
  const recentFindings = useMemo(
    () => [...findings].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5),
    [findings],
  );
  const contextLabel = (f: { subjectId?: string; domainId: string }) =>
    subjects.find((t) => t.id === f.subjectId)?.title ??
    domains.find((d) => d.id === f.domainId)?.label ??
    f.domainId;
  const suggestions = home?.suggestions ?? [];
  const stop = usePlayer((s) => s.stop);
  const start = usePlayer((s) => s.start);
  const [unknownAsk, setUnknownAsk] = useState(false);

  function launchSuggestion(label: string, scenarioId: string) {
    setUnknownAsk(false);
    const routed = routeUtterance(label) ?? scenarioId;
    stop();
    start(routed, { withUtterance: label });
    navigate(`/besoin/${routed}`);
  }

  if (empty) {
    return (
      <motion.main className={styles.first} variants={blockList} initial="hidden" animate="shown">
        <motion.div variants={blockItem} className={styles.orb}>
          <Elephant size={96} state="idle" />
        </motion.div>
        <motion.p variants={blockItem} className="eyebrow">
          Votre conseillère
        </motion.p>
        <motion.h1 variants={blockItem} className={["voice", styles.title].join(" ")}>
          Bonjour, je suis Éléa.
        </motion.h1>
        <motion.p variants={blockItem} className={styles.lede}>
          Je retiens tout ce qui compte pour votre entreprise, et je vous aide à décider. Faisons connaissance : cinq
          minutes suffisent.
        </motion.p>
        <motion.div variants={blockItem}>
          <Button size="lg" iconEnd={<ArrowRight size={18} />} onClick={() => navigate("/besoin/onboarding")}>
            Faisons connaissance
          </Button>
        </motion.div>
      </motion.main>
    );
  }

  const hello = greeting(owner.firstName || "Thomas");
  const dateLabel = formatDate(today, "weekday");

  const composer = (
    <HomeComposer
      ref={composerRef}
      forceOpen={openComposer}
      onHandled={clearComposerState}
      hideVoiceOrb={menuB && variant === "c"}
      onUnknownChange={setUnknownAsk}
    />
  );

  const suggestionChips = (
    <div
      className={[styles.suggestions, unknownAsk && styles.suggestionsHighlight].filter(Boolean).join(" ")}
      role="list"
      aria-label={unknownAsk ? "Exemples à essayer" : undefined}
    >
      {suggestions.map((s) => (
        <button
          key={s.id}
          type="button"
          className={[styles.suggestion, unknownAsk && styles.suggestionPulse].filter(Boolean).join(" ")}
          role="listitem"
          onClick={() => launchSuggestion(s.label, s.scenarioId)}
        >
          {s.label}
        </button>
      ))}
    </div>
  );

  if (variant === "c") {
    return (
      <motion.main className={styles.presence} variants={blockList} initial="hidden" animate="shown">
        {menuB ? (
          <motion.div variants={blockItem} className={styles.orb}>
            <button
              type="button"
              className={styles.presenceMic}
              aria-label="Toucher pour parler, glisser ou appui long pour le menu"
              {...presenceRadial}
            >
              <Elephant size={88} state="idle" decorative mic="badge" />
            </button>
          </motion.div>
        ) : (
          <motion.div
            variants={blockItem}
            className={styles.orb}
            style={{ touchAction: "none" }}
            onPointerDown={(e) => {
              swipeStartY.current = e.clientY;
            }}
            onPointerUp={(e) => {
              if (swipeStartY.current !== null && swipeStartY.current - e.clientY > 48) setSheetOpen(true);
              swipeStartY.current = null;
            }}
            onPointerCancel={() => {
              swipeStartY.current = null;
            }}
          >
            <Elephant size={96} state="idle" />
          </motion.div>
        )}
        <motion.p variants={blockItem} className="eyebrow">
          {hello} · {dateLabel}
        </motion.p>
        <motion.p variants={blockItem} className={["voice", styles.summary].join(" ")}>
          <AnimatedMoneyText text={home?.summary ?? ""} />
        </motion.p>
        <motion.div variants={blockItem}>{suggestionChips}</motion.div>
        <motion.div variants={blockItem} className={styles.composerDock}>
          {composer}
        </motion.div>
        <motion.button
          variants={blockItem}
          type="button"
          className={styles.sheetCue}
          onClick={() => setSheetOpen(true)}
        >
          <ChevronUp size={18} strokeWidth={1.75} /> Voir le reste
        </motion.button>
        <Sheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="Aujourd'hui">
          <AttentionList attention={attention} onOpen={openDetail} />
          {activePlan && (
            <PlanCard
              plan={activePlan}
              currentStepId={currentStep?.id}
              onOpen={() => {
                openDetail("plan", activePlan.id);
                navigate(`/plans/${activePlan.id}`);
              }}
            />
          )}
          <FindingsList
            findings={recentFindings}
            contextLabel={contextLabel}
            today={today}
            onOpen={(id) => {
              openDetail("finding", id);
              navigate(`/finding/${id}`);
            }}
          />
        </Sheet>
      </motion.main>
    );
  }

  if (variant === "b") {
    return (
      <motion.main className={styles.page} variants={blockList} initial="hidden" animate="shown">
        <motion.header variants={blockItem} className={styles.header}>
          <p className="eyebrow">
            {hello} · {dateLabel}
          </p>
          <h1 className={["voice", styles.summary].join(" ")}>
            <AnimatedMoneyText text={home?.summary ?? ""} />
          </h1>
        </motion.header>
        <motion.section variants={blockItem} className={styles.dims} aria-label="Domaines">
          {domains.map((d) => {
            const noted = findings.filter((f) => f.domainId === d.id).length;
            const subjectCount = subjects.filter((s) => s.domainId === d.id).length;
            return (
              <DomainCard
                key={d.id}
                id={d.id}
                label={d.label}
                icon={<Icon name={d.icon} />}
                tone={d.tone}
                summary={d.summary}
                notedCount={noted}
                subjectCount={subjectCount}
                compact
                onClick={() => navigate(`/entreprise/domaine/${d.id}`)}
              />
            );
          })}
        </motion.section>
        <motion.section variants={blockItem} className={styles.topics} aria-label="Sujets traités">
          {subjects.map((s) => {
            const count = findings.filter((f) => f.subjectId === s.id).length;
            return (
              <button
                key={s.id}
                type="button"
                className={styles.topicRow}
                onClick={() => navigate(`/sujet/${s.id}`)}
              >
                <Icon name={s.icon} />
                <span>{s.title}</span>
                <span className={styles.count}>{count}</span>
              </button>
            );
          })}
        </motion.section>
        <motion.div variants={blockItem}>{suggestionChips}</motion.div>
        <motion.div variants={blockItem} className={styles.composerDock}>
          {composer}
        </motion.div>
      </motion.main>
    );
  }

  // Variante A — Fil du jour
  return (
    <motion.main className={styles.page} variants={blockList} initial="hidden" animate="shown">
      <motion.header variants={blockItem} className={styles.header}>
        <p className="eyebrow">{dateLabel}</p>
        <h1 className={["voice", styles.title].join(" ")}>{hello}</h1>
      </motion.header>

      <motion.section variants={blockItem} aria-labelledby="attention-title">
        <h2 id="attention-title" className={styles.sectionTitle}>
          À regarder aujourd'hui
        </h2>
        <AttentionList attention={attention} onOpen={openDetail} />
      </motion.section>

      {activePlan && (
        <motion.section variants={blockItem} aria-labelledby="plan-title">
          <h2 id="plan-title" className={styles.sectionTitle}>
            Plan en cours
          </h2>
          <PlanCard
            plan={activePlan}
            currentStepId={currentStep?.id}
            onOpen={() => {
              openDetail("plan", activePlan.id);
              navigate(`/plans/${activePlan.id}`);
            }}
          />
        </motion.section>
      )}

      <motion.section variants={blockItem} aria-labelledby="findings-title">
        <h2 id="findings-title" className={styles.sectionTitle}>
          Derniers constats
        </h2>
        <FindingsList
          findings={recentFindings}
          contextLabel={contextLabel}
          today={today}
          onOpen={(id) => {
            openDetail("finding", id);
            navigate(`/finding/${id}`);
          }}
        />
      </motion.section>

      <motion.div variants={blockItem}>{suggestionChips}</motion.div>
      <motion.div variants={blockItem} className={styles.composerDock}>
        {composer}
      </motion.div>
    </motion.main>
  );
}

function AttentionList({
  attention,
  onOpen,
}: {
  attention: ReturnType<typeof useMemory.getState>["attention"];
  onOpen: (kind: "attention" | "finding" | "plan", id: string) => void;
}) {
  if (!attention.length) return <p className={styles.empty}>Rien d'urgent pour aujourd'hui.</p>;
  return (
    <ul className={styles.stack}>
      {attention.map((a) => (
        <li key={a.id}>
          <Card
            interactive
            onClick={() => {
              if (a.kind === "finding" && a.findingId) onOpen("finding", a.findingId);
              else if (a.kind === "plan-step" && a.planId) onOpen("plan", a.planId);
              else onOpen("attention", a.id);
            }}
          >
            <p className={styles.cardTitle}>
              <AnimatedMoneyText text={a.title} />
            </p>
            <p className={styles.cardText}>
              <AnimatedMoneyText text={a.text} />
            </p>
          </Card>
        </li>
      ))}
    </ul>
  );
}

function PlanCard({
  plan,
  currentStepId,
  onOpen,
}: {
  plan: NonNullable<ReturnType<typeof useMemory.getState>["plans"][number]>;
  currentStepId?: string;
  onOpen: () => void;
}) {
  return (
    <Card interactive onClick={onOpen} className={styles.planCard}>
      <p className={styles.cardTitle}>{plan.title}</p>
      <p className={styles.cardText}>{plan.goal}</p>
      <StepList
        steps={plan.steps.map((s) => ({
          id: s.id,
          label: s.title,
          status: planStepStatus(s.status),
          detail: s.id === currentStepId ? s.detail : undefined,
          due: formatDate(s.due, "short"),
        }))}
      />
    </Card>
  );
}

function FindingsList({
  findings,
  contextLabel,
  today,
  onOpen,
}: {
  findings: ReturnType<typeof useMemory.getState>["findings"];
  contextLabel: (f: ReturnType<typeof useMemory.getState>["findings"][number]) => string;
  today: string;
  onOpen: (id: string) => void;
}) {
  if (!findings.length) return <p className={styles.empty}>Aucun constat pour l'instant.</p>;
  return (
    <ul className={styles.stack}>
      {findings.map((f) => (
        <li key={f.id}>
          <FindingCard
            findingType={f.type as FindingType}
            title={f.title}
            topicLabel={contextLabel(f)}
            createdAt={f.createdAt}
            today={today}
            origin={f.origin as FindingOrigin}
            confidence={f.confidence}
            variant="compact"
            onClick={() => onOpen(f.id)}
          />
        </li>
      ))}
    </ul>
  );
}
