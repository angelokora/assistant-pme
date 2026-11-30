import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { DomainCard, Sheet } from "@elea/ds";
import type { DomainsBlock } from "../engine/types";
import { useMemory, useGauges } from "../memory/store";
import { domainCounts } from "../memory/domainCounts";
import { DomainView } from "../screens/DomainView";
import { Icon } from "./icons";
import { useStrip } from "./strip";
import type { BlockProps } from "./BlockRenderer";
import styles from "./blocks.module.css";

export function DomainGrid({ ids, compact }: { ids: string[]; compact?: boolean }) {
  const navigate = useNavigate();
  const location = useLocation();
  const domains = useMemory((s) => s.domains);
  const findings = useMemory((s) => s.findings);
  const subjects = useMemory((s) => s.subjects);
  const shown = useGauges((s) => s.shown);
  const pulses = useGauges((s) => s.pulses);
  const [openId, setOpenId] = useState<string | null>(null);
  const open = domains.find((d) => d.id === openId);
  const inNeed = location.pathname.startsWith("/besoin/");

  return (
    <>
      <div className={compact ? styles.dimStrip : styles.dimGrid}>
        {ids.map((id) => {
          const d = domains.find((x) => x.id === id);
          if (!d) return null;
          const counts = domainCounts(d.id, findings, subjects);
          return (
            <DomainCard
              key={d.id}
              id={d.id}
              label={d.label}
              icon={<Icon name={d.icon} />}
              tone={d.tone}
              summary={d.summary}
              notedCount={shown[d.id] ?? counts.noted}
              subjectCount={counts.subjects}
              pulseKey={pulses[d.id]}
              compact={compact}
              onClick={
                compact
                  ? undefined
                  : () => {
                      if (inNeed) setOpenId(d.id);
                      else navigate(`/entreprise/domaine/${d.id}`);
                    }
              }
            />
          );
        })}
      </div>
      <Sheet open={!!open} onClose={() => setOpenId(null)} title={open?.label}>
        {open && <DomainView domainId={open.id} embedded />}
      </Sheet>
    </>
  );
}

export function DomainsBlockView({ block }: BlockProps<DomainsBlock>) {
  const ref = useRef<HTMLDivElement>(null);
  const setStrip = useStrip((s) => s.set);

  // Le bandeau collant n'apparaît que lorsque ce bloc sort de l'écran.
  useEffect(() => {
    setStrip({ ids: block.domainIds });
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setStrip({ blockVisible: e.isIntersecting }), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, [block.domainIds, setStrip]);

  return (
    <section ref={ref} className={styles.domains}>
      {(block.title || block.subtitle) && (
        <header className={styles.dimHeader}>
          {block.title && <h2 className="voice">{block.title}</h2>}
          {block.subtitle && <p className="muted">{block.subtitle}</p>}
        </header>
      )}
      <DomainGrid ids={block.domainIds} compact={block.compact} />
    </section>
  );
}
