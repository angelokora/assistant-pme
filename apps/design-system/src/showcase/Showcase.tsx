import { useEffect, useState } from "react";
import { AlertTriangle, Briefcase, CalendarClock, FileSearch, Handshake, ListChecks, Mic, Scale, Users, Wallet } from "lucide-react";
import {
  ActionDock, AnswerCard, Avatar, Button, Callout, Chip, ChoiceCard, ChoiceGroup, ConfidenceBadge, DateField, DeviceFrame, DomainCard, DocumentCard, DropZone, Elephant, FileTile, FindingCard, Gauge, IconButton, NotedTag, Notification, Orb, ProviderLogo, Sheet, Skeleton, StepList, ToastProvider, TranscriptText, Waveform, useToast,
  type ElephantState, type ProviderId, type StepItem, type StepStatus,
} from "../index";
import { NBSP, NNBSP } from "../format";
import styles from "./Showcase.module.css";

const COLORS: { token: string; hex: string; role: string; on: string }[] = [
  { token: "--color-text", hex: "#011627", role: "Texte (Ink Black)", on: "#fbf8f3" },
  { token: "--color-text-muted", hex: "#5b6875", role: "Texte secondaire", on: "#fbf8f3" },
  { token: "--color-action", hex: "#087e8b", role: "Action, progrès (Teal)", on: "#ffffff" },
  { token: "--teal-600", hex: "#066a75", role: "Texte teal sur fonds teintés", on: "#e3f1f2" },
  { token: "--color-presence", hex: "#a30b37", role: "Présence d'Éléa (Cherry Rose)", on: "#fbf8f3" },
  { token: "--color-memory", hex: "#dda77b", role: "Mémoire, fonds uniquement (Light Bronze)", on: "#011627" },
  { token: "--color-memory-text", hex: "#8a5a2b", role: "Texte bronze", on: "#f7ebdd" },
  { token: "--color-info", hex: "#b1ddf1", role: "Information, fonds uniquement (Icy Blue)", on: "#011627" },
  { token: "--color-bg", hex: "#fbf8f3", role: "Fond papier", on: "#011627" },
];

function lum(hex: string) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function contrast(a: string, b: string) {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

const SAMPLE = "Les salaires chargés, autour de 99 000. Le loyer 4 800, je dirais 115 000 en tout.";

export function Showcase() {
  return (
    <ToastProvider>
      <ShowcaseInner />
    </ToastProvider>
  );
}

function ShowcaseInner() {
  const toast = useToast();
  const [theme, setTheme] = useState<"vivant" | "classic">(() =>
    typeof document !== "undefined" && document.documentElement.dataset.theme === "classic"
      ? "classic"
      : "vivant",
  );
  const [orb, setOrb] = useState<ElephantState>("idle");
  const [level, setLevel] = useState(0.4);
  const [progress, setProgress] = useState(3);
  const [pulse, setPulse] = useState(0);
  const [words, setWords] = useState(0);
  const [chip, setChip] = useState("a");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [stepDemo, setStepDemo] = useState(0);
  const [dropFiles, setDropFiles] = useState<{ name: string; progress: number }[]>([]);
  const [dropReject, setDropReject] = useState<string | null>(null);
  const [choice, setChoice] = useState("rentabilite");
  const [due, setDue] = useState("2026-11-27");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    if (orb !== "listening") return;
    const id = setInterval(() => setLevel(0.25 + Math.random() * 0.7), 140);
    return () => clearInterval(id);
  }, [orb]);

  useEffect(() => {
    const total = SAMPLE.split(" ").length;
    const id = setInterval(() => setWords((w) => (w >= total + 8 ? 0 : w + 1)), 160);
    return () => clearInterval(id);
  }, []);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Elephant size={56} state="idle" />
        <div>
          <p className="eyebrow">Design system</p>
          <h1 className="voice">Éléa, l'atelier vivant</h1>
          <div className={styles.themeSwitch} role="group" aria-label="Thème">
            {(
              [
                { id: "vivant" as const, label: "Vivant" },
                { id: "classic" as const, label: "Classique" },
              ]
            ).map((opt) => (
              <Chip key={opt.id} selected={theme === opt.id} onClick={() => setTheme(opt.id)}>
                {opt.label}
              </Chip>
            ))}
          </div>
        </div>
      </header>

      <section className={styles.section}>
        <h2 className={styles.h2}>Couleurs et contrastes</h2>
        <div className={styles.swatches}>
          {COLORS.map((c) => {
            const ratio = contrast(c.hex, c.on);
            return (
              <div key={c.token} className={styles.swatch}>
                <span className={styles.chip} style={{ background: c.hex, color: c.on }}>Aa</span>
                <div>
                  <p className={styles.token}>{c.token}</p>
                  <p className="muted">{c.role}</p>
                  <p className={styles.ratio}>
                    {ratio.toFixed(1)} · {ratio >= 4.5 ? "AA" : ratio >= 3 ? "AA grand texte" : "décor"}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.h2}>Typographie</h2>
        <p className="eyebrow">Question d'Éléa · Fraunces</p>
        <p className="voice" style={{ fontSize: "var(--text-2xl)", maxWidth: 560 }}>
          Combien vous coûtent environ vos charges chaque mois ?
        </p>
        <p className="eyebrow" style={{ marginTop: 24 }}>Interface · Instrument Sans</p>
        <p style={{ maxWidth: 560 }}>
          Un ordre de grandeur suffit. Je fais le tri et je range ce que vous me dites dans <strong>Mes finances</strong>.
          Montant : <span className="tabular">{`115${NNBSP}000${NBSP}€`}</span>.
        </p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.h2}>Mascotte Éléa</h2>
        <p className="muted">États, tailles 16 / 24 / 32 / 56 / 120. Variante selon le thème (CSS). Micro : option 1 pastille (défaut) ou option 2 sous la trompe.</p>
        <div className={styles.row}>
          {(["idle", "listening", "thinking", "speaking", "done"] as ElephantState[]).map((s) => (
            <Chip key={s} selected={orb === s} onClick={() => setOrb(s)}>{s}</Chip>
          ))}
        </div>
        <div className={styles.orbs}>
          {([16, 22, 24, 32, 56, 120] as const).map((sz) => (
            <Elephant key={sz} size={sz} state={orb} level={level} fallbackDot={sz < 22} />
          ))}
        </div>
        <div className={styles.row}>
          <div className={styles.micDemo}>
            <p className="eyebrow">Micro option 1</p>
            <Elephant size={72} state={orb} mic="badge" />
          </div>
          <div className={styles.micDemo}>
            <p className="eyebrow">Micro option 2</p>
            <Elephant size={72} state={orb} mic="trunk" />
          </div>
          <Waveform level={orb === "listening" ? level : 0} />
        </div>
        <p className="muted">Orbe (dépréciée) conservée pour référence.</p>
        <div className={styles.orbs}>
          <Orb size={56} state={orb === "done" ? "done" : orb} level={level} />
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.h2}>Avatar</h2>
        <div className={styles.row}>
          <Avatar initials="TM" label="Profil de Thomas Morel" />
          <Avatar initials="TM" label="Profil actif" size="sm" active />
        </div>

        <h2 className={styles.h2}>Boutons et puces</h2>
        <div className={styles.row}>
          <Button>Commencer par celle-ci</Button>
          <Button variant="secondary">Je préfère déposer mes factures</Button>
          <Button variant="ghost">Plus tard</Button>
          <Button variant="inverse">J'ai terminé</Button>
          <Button loading>Envoi</Button>
          <IconButton label="Micro" variant="soft"><Mic size={20} /></IconButton>
        </div>
        <div className={styles.row}>
          <Chip selected={chip === "a"} onClick={() => setChip("a")}>Je ne sais pas</Chip>
          <Chip selected={chip === "b"} onClick={() => setChip("b")}>Changer de sujet</Chip>
          <ConfidenceBadge value="confirmed" />
          <ConfidenceBadge value="estimated" />
          <ConfidenceBadge value="to-check" />
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.h2}>Mémoire</h2>
        <div className={styles.row}>
          <Button variant="secondary" onClick={() => { setProgress((p) => Math.min(12, p + 1)); setPulse((n) => n + 1); }}>
            Noter un élément
          </Button>
          <div style={{ width: 200 }}><Gauge value={Math.min(1, progress / 8)} status={progress >= 8 ? "enough" : "active"} /></div>
        </div>
        <div className={styles.dims}>
          <DomainCard id="finances" label="Finances" icon={<Wallet size={18} />} tone="teal" summary="Charges connues" notedCount={progress} subjectCount={1} pulseKey={pulse} />
          <DomainCard id="commercial" label="Commercial" icon={<Handshake size={18} />} tone="bronze" summary="Taux marchés publics" notedCount={2} subjectCount={1} />
          <DomainCard id="team" label="Équipe" icon={<Users size={18} />} tone="icy" summary="14 en production" notedCount={3} />
          <DomainCard id="projects" label="Affaires" icon={<Briefcase size={18} />} tone="cherry" summary="Bouguenais déficitaire" notedCount={4} subjectCount={2} />
          <DomainCard id="legal" label="Juridique et administratif" icon={<Scale size={18} />} tone="ink" summary="Bail et RC pro" notedCount={2} compact />
        </div>
        <div style={{ maxWidth: 520, display: "grid", gap: 12 }}>
          <NotedTag targetLabel="Finances" text={`Charges : 115${NNBSP}000${NBSP}€ par mois`} confidence="estimated" editable />
          <Callout tone="memory" title="Il reste novembre">La facture de novembre arrive à échéance le 30 décembre.</Callout>
          <Callout tone="success" title="C'est parti">Je vous rappelle la première étape jeudi matin.</Callout>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.h2}>Transcription</h2>
        <div style={{ maxWidth: 520 }}><TranscriptText text={SAMPLE} visibleWords={words} /></div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.h2}>Étapes (StepList)</h2>
        <div className={styles.row}>
          <Button variant="secondary" size="sm" onClick={() => setStepDemo((n) => (n + 1) % 4)}>
            Avancer ({stepDemo}/3)
          </Button>
        </div>
        <div style={{ maxWidth: 420 }}>
          <StepList title="J'analyse ce que vous m'avez dit" steps={demoSteps(stepDemo)} />
        </div>
        <p className="muted" style={{ marginTop: 16 }}>
          Suivi live (done / active / pending), y compris en colonne étroite : même grille pour les trois états.
        </p>
        <div style={{ maxWidth: 200, marginTop: 8, border: "1px dashed var(--color-border)", padding: 8 }}>
          <StepList
            title="Plan étroit"
            steps={[
              { id: "p1", label: "Lister vos affaires en cours", detail: "Fait le 27 novembre.", due: "jeu. 27 nov.", status: "done" },
              {
                id: "p2",
                label: "Repérer les affaires déficitaires",
                detail: "Première affaire repérée : Bouguenais.",
                due: "mar. 8 déc.",
                status: "active",
              },
              {
                id: "p3",
                label: "Recevoir votre point du lundi",
                detail: "Marge par affaire, en une phrase.",
                due: "ven. 18 déc.",
                status: "pending",
              },
            ]}
            onStepComplete={(id) => toast.show(`Étape ${id} cochée`)}
          />
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.h2}>Date (DateField)</h2>
        <p className="muted">Sélecteur léger en français, flèches clavier dans la grille.</p>
        <DateField value={due} onChange={setDue} label="Échéance" />
      </section>

      <section className={styles.section}>
        <h2 className={styles.h2}>Choix (ChoiceCard)</h2>
        <p className="muted">Radio clavier : flèches, Espace. L'option non sélectionnée s'estompe.</p>
        <div style={{ maxWidth: 480 }}>
          <ChoiceGroup label="Priorité" value={choice} onChange={setChoice}>
            <ChoiceCard
              id="rentabilite"
              title="Savoir quelles affaires sont rentables"
              body={`Vous facturez environ 1${NNBSP}960 h par mois pour 115${NNBSP}000${NBSP}€ de charges.`}
              meta="4 étapes · 2 semaines"
              recommended
              selected={choice === "rentabilite"}
              dimmed={choice !== "rentabilite"}
              onSelect={() => setChoice("rentabilite")}
            />
            <ChoiceCard
              id="late"
              title="Être payé plus vite par les collectivités"
              body="Le délai moyen est passé de 45 à 61 jours depuis juin."
              selected={choice === "late"}
              dimmed={choice !== "late"}
              onSelect={() => setChoice("late")}
            />
          </ChoiceGroup>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.h2}>Logos fournisseurs</h2>
        <div className={styles.row}>
          {(["gmail", "outlook", "drive", "google", "apple"] as ProviderId[]).map((p) => (
            <div key={p} className={styles.provider}>
              <ProviderLogo provider={p} size={32} />
              <span>{p}</span>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.h2}>Feuille (Sheet)</h2>
        <div className={styles.row}>
          <Button onClick={() => setSheetOpen(true)}>Ouvrir la feuille</Button>
          <span className="muted">Bas sur mobile, panneau latéral à partir de 1024 px. Glisser pour fermer.</span>
        </div>
        <Sheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="Connexion sécurisée">
          <p style={{ marginBottom: 16 }}>
            Lecture seule : Éléa n'envoie et ne supprime rien. Vous pouvez couper l'accès à tout moment.
          </p>
          <Button full onClick={() => setSheetOpen(false)}>
            J'ai compris
          </Button>
        </Sheet>
      </section>

      <section className={styles.section}>
        <h2 className={styles.h2}>Dépôt de fichiers</h2>
        <div style={{ maxWidth: 420, display: "grid", gap: 12 }}>
          <p className="muted" style={{ marginBottom: 8 }}>
            Sous 640 px : boutons « Choisir un fichier » et « Prendre une photo ». Au-delà : zone de glisser-déposer.
          </p>
          <DropZone
            label="Déposer des fichiers"
            desktopHint="PDF ou image. Glisser-déposer pour ajouter."
            accept={["pdf", "image"]}
            onFiles={(files) => {
              setDropReject(null);
              setDropFiles((prev) => [
                ...prev,
                ...files.map((f) => ({ name: f.name, progress: 0 })),
              ]);
              files.forEach((_, i) => {
                const idx = dropFiles.length + i;
                let p = 0;
                const id = window.setInterval(() => {
                  p = Math.min(1, p + 0.2);
                  setDropFiles((prev) => prev.map((f, j) => (j === idx ? { ...f, progress: p } : f)));
                  if (p >= 1) window.clearInterval(id);
                }, 120);
              });
            }}
            onReject={(names) => setDropReject(`Format non accepté : ${names.join(", ")}`)}
          />
          {dropReject && <p style={{ color: "var(--color-danger)", fontSize: "var(--text-sm)" }}>{dropReject}</p>}
          {dropFiles.map((f) => (
            <FileTile key={f.name + f.progress} name={f.name} progress={f.progress} kind={f.name.endsWith(".pdf") ? "pdf" : "image"} />
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.h2}>AnswerCard</h2>
        <p className="muted">Fiche de réponse (pas une bulle), badge à vérifier, rangement.</p>
        <div style={{ maxWidth: 480 }}>
          <AnswerCard
            title="Plutôt sous-traiter pour l'instant"
            summary="Pour un besoin ponctuel, la sous-traitance coûte bien moins cher qu'un recrutement."
            confidence="to-check"
            keyPoints={["Besoin ponctuel : sous-traiter", "Plus de cinq à six affaires par an : recruter"]}
            sections={[
              {
                heading: "Pourquoi sous-traiter",
                text: "Un ingénieur structure coûte environ 65\u202f000\u00a0€ par an chargé.",
              },
            ]}
            recommendation="Faites valider le calcul par votre expert-comptable."
            sources={[{ label: "Facture sous-traitance structure Atelier Gaudin.pdf", detail: "Dossier « Affaires 2026 »" }]}
            savedTo={{ label: "Équipe" }}
          />
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.h2}>FindingCard</h2>
        <p className="muted">default, compact, expanded.</p>
        <div style={{ maxWidth: 420, display: "grid", gap: 12 }}>
          <FindingCard
            findingType="fact"
            title={`Taux horaire de revient : 58${NBSP}€ de l'heure`}
            topicLabel="Mes finances"
            createdAt="2026-12-15T07:00:00"
            today="2026-12-16"
            origin="conversation"
            confidence="confirmed"
          />
          <FindingCard
            variant="compact"
            findingType="decision"
            title="Priorité : connaître la rentabilité de chaque affaire"
            topicLabel="Mes finances"
            createdAt="2026-11-25T10:52:00"
            today="2026-12-16"
            origin="conversation"
            confidence="confirmed"
          />
          <FindingCard
            variant="expanded"
            findingType="fact"
            title={`18${NNBSP}400${NBSP}€ attendus de la mairie de Rezé`}
            topicLabel="Mes finances"
            createdAt="2026-12-16T08:00:00"
            today="2026-12-16"
            origin="gmail"
            confidence="to-check"
            summary="La situation n° 3 est échue depuis 38 jours."
          />
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.h2}>Notification</h2>
        <p className="muted">États non lue, lue, réglée.</p>
        <div style={{ maxWidth: 420, display: "grid", gap: 12 }}>
          <Notification
            kind="alert"
            status="unread"
            title={`Mairie de Rezé : situation n° 3 échue depuis 38 jours`}
            body={`18${NNBSP}400${NBSP}€ encore attendus.`}
            timeLabel="8 h"
            contextLabel="Finances"
            icon={<AlertTriangle size={18} strokeWidth={1.75} />}
            actionLabel="Préparer une relance"
            onAction={() => toast.show("Relance")}
          />
          <Notification
            kind="plan-reminder"
            status="read"
            title="Étape à faire avant le 14 déc."
            body="Repérer les affaires déficitaires."
            timeLabel="14 déc."
            contextLabel="Plans"
            icon={<ListChecks size={18} strokeWidth={1.75} />}
          />
          <Notification
            kind="deadline"
            status="settled"
            title="Renouvellement de l'assurance RC pro"
            body="Échéance le 1er février."
            timeLabel="5 déc."
            contextLabel="Juridique et administratif"
            icon={<CalendarClock size={18} strokeWidth={1.75} />}
            actionLabel="Demander une offre"
            onAction={() => toast.show("Masqué quand réglée")}
          />
          <Notification
            kind="source"
            status="read"
            title="J'ai trouvé 2 nouvelles factures dans Gmail"
            body="Elles attendent dans Documents."
            timeLabel="13 déc."
            contextLabel="Documents"
            icon={<FileSearch size={18} strokeWidth={1.75} />}
          />
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.h2}>DocumentCard</h2>
        <p className="muted">default avec actions et sujet en lien, compact, sans sujet.</p>
        <div style={{ maxWidth: 420, display: "grid", gap: 12 }}>
          <DocumentCard
            kindLabel="Facture"
            title="Situation n° 3 école Jean-Jaurès.pdf"
            summary="Situation de travaux adressée à la mairie de Rezé, échue depuis le 8 novembre."
            addedAt="2026-11-25T10:46:00"
            origin="gmail"
            subjectNode={<a href="#documentcard">Retards de paiement des collectivités</a>}
            findingCount={1}
            actions={
              <>
                <Button size="sm" variant="secondary">Changer de sujet</Button>
                <Button size="sm" variant="ghost">Détacher</Button>
              </>
            }
          />
          <DocumentCard
            variant="compact"
            kindLabel="Contrat"
            title="Bail bureaux quai de la Fosse.pdf"
            addedAt="2026-11-28T08:40:00"
            origin="drive"
            findingCount={1}
            onOpen={() => undefined}
          />
          <DocumentCard
            variant="compact"
            kindLabel="Relevé"
            title="Relevé bancaire novembre.pdf"
            addedAt="2026-12-01T20:25:00"
            origin="import"
            findingCount={0}
          />
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.h2}>Skeleton</h2>
        <div style={{ maxWidth: 320, display: "grid", gap: 12 }}>
          <Skeleton lines={3} />
          <Skeleton variant="block" height={88} />
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.h2}>Toast</h2>
        <Button onClick={() => toast.show("C'est noté dans Mes finances.")}>Afficher un toast</Button>
      </section>

      <section className={styles.section}>
        <h2 className={styles.h2}>DeviceFrame</h2>
        <p className="muted">Cadre générique pour l'émulateur du panneau démo (échelle réduite ici).</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "end" }}>
          <DeviceFrame kind="phone" scale={0.42}>
            <div style={{ height: "100%", display: "grid", placeItems: "center", background: "var(--color-bg)" }}>
              <span className="muted">390 × 844</span>
            </div>
          </DeviceFrame>
          <DeviceFrame kind="tablet" scale={0.28}>
            <div style={{ height: "100%", display: "grid", placeItems: "center", background: "var(--color-bg)" }}>
              <span className="muted">820 × 1180</span>
            </div>
          </DeviceFrame>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.h2}>Barre d'actions (ActionDock)</h2>
        <p className="muted">Sur mobile, remplace le composer quand un bloc attend un événement. Ici : état ouvert.</p>
        <div style={{ maxWidth: 420 }}>
          <ActionDock>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
              <Button variant="secondary" size="sm" icon={<ProviderLogo provider="gmail" size={16} labelled={false} />}>Gmail</Button>
              <Button variant="secondary" size="sm" icon={<ProviderLogo provider="outlook" size={16} labelled={false} />}>Outlook</Button>
              <Button variant="secondary" size="sm" icon={<ProviderLogo provider="drive" size={16} labelled={false} />}>Drive</Button>
            </div>
            <Button variant="secondary" full>Je préfère déposer mes factures</Button>
          </ActionDock>
        </div>
      </section>
    </div>
  );
}

function demoSteps(activeIndex: number): StepItem[] {
  const labels = [
    "Je repère les factures des trois derniers mois…",
    "Je lis les montants et les échéances…",
    "Je classe vos charges par nature…",
  ];
  return labels.map((label, i) => {
    let status: StepStatus = "pending";
    if (i < activeIndex) status = "done";
    else if (i === activeIndex) status = "active";
    return { id: `s-${i}`, label, status };
  });
}
