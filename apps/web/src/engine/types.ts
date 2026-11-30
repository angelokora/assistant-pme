/**
 * Contrat entre le « modèle » (aujourd'hui : le moteur de scénario) et l'interface.
 * Source : docs/BLOCKS.md et docs/ARCHITECTURE.md. Toute évolution se fait d'abord dans la doc.
 */

export type Confidence = "confirmed" | "estimated" | "to-check";
export type Intent = "onboarding" | "solve" | "ask" | "inform" | "find";

// ---------- Blocs ----------
type Base<T extends string> = { id: string; type: T };

export type LeadBlock = Base<"lead"> & { text: string };
export type QuestionBlock = Base<"question"> & {
  text: string;
  hint?: string;
  quickReplies?: { id: string; label: string }[];
  inputModes?: ("voice" | "text")[];
  attachments?: ("document" | "photo")[];
};
export type NotedBlock = Base<"noted"> & {
  /** Toujours un domaine : « Noté dans Finances ». */
  target: { kind: "domain"; id: string; label: string };
  text: string;
  confidence?: Confidence;
  editable?: boolean;
  /** Finding lié pour la correction (#23). */
  findingId?: string;
  /** Sujet traité associé, s'il y a lieu. */
  subjectId?: string;
};
export type CalloutBlock = Base<"callout"> & { tone: "info" | "memory" | "warning" | "success"; title?: string; text: string };
export type DomainsBlock = Base<"domains"> & { title?: string; subtitle?: string; compact?: boolean; domainIds: string[] };
export type AnalysisBlock = Base<"analysis"> & { title: string; steps: { id: string; label: string; durationMs: number }[] };
export type ChoiceBlock = Base<"choice"> & {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  options: { id: string; title: string; body?: string; recommended?: boolean; meta?: string }[];
  confirmLabel: string;
  allowFreeInput?: boolean;
  freeInputHint?: string;
  freeSimulated?: string;
  sideDetail?: "plan";
  /** Préfixe du résumé une fois terminé (ex. « Priorité retenue », « Plan retenu »). */
  doneLabel?: string;
};
export type PlanBlock = Base<"plan"> & {
  planId: string;
  mode: "preview" | "editable" | "live";
  startLabel?: string;
  /** Préfixe ou libellé du résumé une fois terminé (ex. « Plan démarré », « Plan mis en place »). */
  doneLabel?: string;
};
export type FormBlock = Base<"form"> & {
  title?: string;
  fields: {
    id: string;
    label: string;
    kind: "text" | "number" | "currency" | "date" | "select" | "textarea";
    placeholder?: string;
    help?: string;
    options?: { value: string; label: string }[];
    required?: boolean;
    unit?: string;
  }[];
  submitLabel: string;
};
export type ConnectorBlock = Base<"connector"> & {
  title: string;
  why: string;
  providers: ("gmail" | "outlook" | "drive")[];
  willRead: string[];
  willNotRead: string[];
  reassurance: string[];
  skipLabel: string;
  /**
   * Compte Google déjà créé : une seule action « Utiliser votre compte Google » connecte Gmail et Drive
   * (réponse `connect:google`, route `onConnectGoogle` de l'attente). Sinon l'écran habituel.
   */
  googleOneGesture?: boolean;
};
export type UploadBlock = Base<"upload"> & { title: string; why?: string; accept: ("pdf" | "image")[]; examples?: string[]; skipLabel?: string };
export type ExtractionBlock = Base<"extraction"> & {
  title: string;
  items: { id: string; label: string; value: string; source: string; confidence: Confidence }[];
  total?: { label: string; value: string };
};
export type AnswerBlock = Base<"answer"> & {
  title: string;
  summary: string;
  sections?: { heading: string; text: string }[];
  keyPoints?: string[];
  recommendation?: string;
  sources?: { label: string; detail?: string }[];
  savedTo?: { subjectId?: string; domainId?: string; label: string };
  /** Badge de confiance affiché sur la fiche (sinon lu depuis le finding lié). */
  confidence?: Confidence;
};
export type FindingRefBlock = Base<"finding-ref"> & { findingId: string; reason?: string };
export type SuggestionsBlock = Base<"suggestions"> & {
  items: { id: string; label: string; action: { kind: "scenario" | "route"; target: string } }[];
};
export type AuthBlock = Base<"auth"> & {
  eyebrow?: string;
  title: string;
  text: string;
  recap?: { label: string; value: string; highlight?: string };
  /** Titre au-dessus de la liste (ex. « Avec votre compte, vous gardez »). */
  keepsTitle?: string;
  keeps: string[];
  consent?: {
    title: string;
    text: string;
    items: string[];
    confirmLabel: string;
    cancelLabel: string;
  };
};

export type Block =
  | LeadBlock | QuestionBlock | NotedBlock | CalloutBlock | DomainsBlock | AnalysisBlock | ChoiceBlock
  | PlanBlock | FormBlock | ConnectorBlock | UploadBlock | ExtractionBlock | AnswerBlock | FindingRefBlock
  | SuggestionsBlock | AuthBlock;

// ---------- Mémoire ----------
export type DomainStatus = "todo" | "active" | "enough";
/** Question qu'Éléa aimerait poser pour enrichir un domaine. */
export type DomainGap = {
  id: string;
  question: string;
  /** Besoin à lancer si l'utilisateur accepte. */
  scenarioId?: string;
};
export type DomainTone = "icy" | "teal" | "cherry" | "bronze" | "ink";
export type Domain = {
  id: string;
  label: string;
  icon: string;
  tone: DomainTone;
  progress: number;
  status: DomainStatus;
  summary: string;
  /** Une ou deux questions « Ce qui manque » (données, pas du code). */
  gaps?: DomainGap[];
};
/** Statut d'un sujet traité (problématique travaillée avec Éléa). */
export type SubjectStatus = "active" | "paused" | "resolved";
/** Sujet traité : problématique, échanges et plans qui en découlent. */
export type Subject = {
  id: string;
  title: string;
  icon: string;
  status: SubjectStatus;
  /** Domaine métier auquel appartient le sujet. */
  domainId: string;
  openedAt: string;
  lastExchangeAt: string;
  scenarioIds: string[];
  planIds: string[];
  /** Une phrase : où on en est. */
  summary: string;
};
export type Finding = {
  id: string;
  type: "answer" | "fact" | "decision" | "plan" | "document" | "action";
  /** Domaine métier obligatoire (Finances, Commercial…). */
  domainId: string;
  /** Sujet traité, s'il y a lieu. */
  subjectId?: string;
  title: string;
  summary: string;
  createdAt: string;
  origin: "conversation" | "document" | "gmail" | "outlook" | "drive";
  confidence?: Confidence;
  scenarioId?: string;
  body?: Block[];
};
/** Nature d'un document de l'entreprise (facture, devis, contrat…). */
export type DocKind = "facture" | "devis" | "contrat" | "releve" | "heures" | "autre";
/** D'où vient le document : dépôt direct ou source connectée. */
export type DocOrigin = "import" | "gmail" | "drive" | "outlook";
/** Document de l'entreprise, lu par Éléa, rattachable à un sujet traité. */
export type EleaDocument = {
  id: string;
  title: string;
  kind: DocKind;
  origin: DocOrigin;
  /** ISO datetime. */
  addedAt: string;
  subjectId?: string;
  /** Constats tirés du document. */
  findingIds: string[];
  summary?: string;
};
export type Source = {
  id: string;
  provider: "gmail" | "outlook" | "drive" | "upload";
  label: string;
  status: "connected" | "available" | "disconnected";
  detail?: string;
  lastSync?: string;
};
export type PlanStep = { id: string; title: string; detail: string; due: string; status: "todo" | "doing" | "done" };
export type Plan = {
  id: string;
  title: string;
  goal: string;
  status: "draft" | "active" | "waiting" | "done";
  subjectId?: string;
  steps: PlanStep[];
  /** Date de fin (ISO jour), renseignée quand le plan passe en Terminés. */
  completedAt?: string;
};
export type Attention = {
  id: string;
  kind: "plan-step" | "finding";
  title: string;
  text: string;
  due: string | null;
  planId?: string;
  stepId?: string;
  findingId?: string;
};

export type NotificationKind = "alert" | "monday" | "plan-reminder" | "source" | "deadline";
export type NotificationStatus = "unread" | "read" | "settled";

/** Cible d'ouverture au toucher d'une notification. */
export type NotificationTarget =
  | { kind: "plan"; planId: string }
  | { kind: "finding"; findingId: string }
  | { kind: "subject"; subjectId: string }
  | { kind: "documents" }
  | { kind: "scenario"; scenarioId: string }
  | { kind: "composer" };

export type AppNotification = {
  id: string;
  kind: NotificationKind;
  status: NotificationStatus;
  title: string;
  body: string;
  /** ISO datetime pour le groupement (Aujourd'hui / Cette semaine / Plus tôt). */
  createdAt: string;
  domainId?: string;
  planId?: string;
  /** Si présent : la notification disparaît quand l'étape est cochée. */
  stepId?: string;
  findingId?: string;
  subjectId?: string;
  target: NotificationTarget;
  actionLabel?: string;
  actionTarget?: NotificationTarget;
};

/** Phrases d'Éléa pour l'accueil hors besoin (pas de texte de scénario dans le code). */
export type HomeContent = {
  summary: string;
  suggestions: { id: string; label: string; scenarioId: string }[];
};

export type Memory = {
  today: string;
  company: { name: string; sector: string; city: string; employees: number | null; since: string | null };
  owner: { firstName: string; lastName: string };
  domains: Domain[];
  subjects: Subject[];
  findings: Finding[];
  documents: EleaDocument[];
  sources: Source[];
  plans: Plan[];
  attention: Attention[];
  notifications: AppNotification[];
  account: { created: boolean; method?: "google" | "apple" | "email" };
  /** Façon de travailler du dirigeant (affichée dans Profil). */
  workStyle?: { summary: string; detail?: string } | null;
  /** Accueil quotidien (preset returning). Absent au premier lancement. */
  home?: HomeContent;
};

// ---------- Effets ----------
export type Effect =
  | { kind: "progress"; domainId: string; to: number; status?: DomainStatus; summary?: string }
  | { kind: "work-style"; summary: string; detail?: string }
  | { kind: "company"; patch: Partial<Memory["company"]> }
  | { kind: "finding"; finding: Finding }
  | { kind: "update-finding"; findingId: string; patch: Partial<Finding> }
  | { kind: "document"; document: EleaDocument }
  | { kind: "update-document"; documentId: string; patch: Partial<EleaDocument> }
  | { kind: "subject"; subject: Subject }
  | { kind: "update-subject"; subjectId: string; patch: Partial<Subject> }
  | { kind: "source"; source: Source }
  | { kind: "plan"; plan: Plan }
  | { kind: "update-plan"; planId: string; patch: Partial<Plan> }
  | { kind: "plan-step"; planId: string; stepId: string; status: PlanStep["status"] }
  | { kind: "account"; method: "google" | "apple" | "email" }
  | { kind: "update-attention"; attentionId: string; patch: Partial<Attention> }
  | { kind: "remove-attention"; attentionId: string }
  | { kind: "update-notification"; notificationId: string; patch: Partial<AppNotification> }
  | { kind: "remove-notification"; notificationId: string };

// ---------- Scénario ----------
export type Await =
  | { kind: "input"; simulated: string; next: string; quickRoutes?: Record<string, string> }
  | { kind: "choice"; blockId: string; routes: Record<string, string> }
  | { kind: "connector"; blockId: string; onConnect: string; onConnectGoogle?: string; onSkip: string }
  | { kind: "upload"; blockId: string; onUpload: string; onSkip: string }
  | { kind: "form"; blockId: string; next: string }
  | { kind: "auth"; next: string }
  | { kind: "plan"; blockId: string; next: string };

export type Step = { blocks: Block[]; effects?: Effect[]; delayMs?: number; await?: Await; next?: string };

export type Scenario = {
  id: string;
  intent: Intent;
  title: string;
  userUtterance?: string;
  start: string;
  steps: Record<string, Step>;
  /**
   * Rouverture d'un besoin déjà joué : blocs affichés après l'historique (lecture seule),
   * avec jetons mémoire ({{planTitle}}, {{planDoneCount}}, …).
   */
  resume?: { blocks: Block[] };
};

/** Ce que l'utilisateur renvoie au moteur. */
export type Reply =
  | { kind: "text"; text: string; mode: "voice" | "text" }
  | { kind: "quick"; id: string; label: string }
  | { kind: "event"; blockId: string; value: string; label?: string; doneLabel?: string; vars?: StepVars };

/** Variables d'étape (ex. fournisseur choisi), utilisées pour interpoler les effets `{{jeton}}`. */
export type StepVars = Record<string, string>;

/** Résolution d'un bloc interactif : état « fait » compact, sans écho « Vous : … ». */
export type BlockResolution = { summary: string; /** Id de l'option / réponse rapide choisie. */ value?: string };