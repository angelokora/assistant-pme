import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useParams, useSearchParams } from "react-router-dom";
import { MotionConfig } from "motion/react";
import { ToastProvider } from "@elea/ds";
import { Home } from "../screens/Home";
import { Company } from "../screens/Company";
import { Topic } from "../screens/Topic";
import { Documents } from "../screens/Documents";
import { DomainPage } from "../screens/DomainPage";
import { FindingPage } from "../screens/FindingPage";
import { Profile } from "../screens/Profile";
import { Plans } from "../screens/Plans";
import { PlanDetail } from "../screens/PlanDetail";
import { Notifications } from "../screens/Notifications";
import { NeedView } from "../screens/NeedView";
import { DemoPanel } from "../demo/DemoPanel";
import { DeviceStage } from "../demo/DeviceStage";
import { useDemo } from "../demo/demo";
import { clearLegacyFrameKeys, isFrameMode } from "../demo/bridge";
import { useDemoBridge } from "../demo/useDemoBridge";
import { useMediaQuery } from "../composer/useMediaQuery";

clearLegacyFrameKeys();

import { FlightLayer } from "../blocks/flight/FlightLayer";
import { Shell } from "../shell/Shell";

function LegacySubjectRedirect() {
  const { subjectId = "" } = useParams();
  return <Navigate to={`/sujet/${subjectId}`} replace />;
}

function LegacyDomainRedirect() {
  const { domainId = "" } = useParams();
  return <Navigate to={`/entreprise/domaine/${domainId}`} replace />;
}

/** Ancienne recherche globale : vers Mon entreprise, en gardant ?find=. */
function RechercheRedirect() {
  const [params] = useSearchParams();
  const find = params.get("find");
  const to = find === "a" || find === "b" ? `/entreprise?find=${find}` : "/entreprise";
  return <Navigate to={to} replace />;
}

function PrototypeRoutes() {
  useDemoBridge();

  return (
    <Routes>
      <Route element={<Shell />}>
        <Route path="/" element={<Home />} />
        <Route path="/entreprise" element={<Company />} />
        <Route path="/entreprise/domaine/:domainId" element={<DomainPage />} />
        <Route path="/entreprise/dimension/:domainId" element={<LegacyDomainRedirect />} />
        <Route path="/sujet/:subjectId" element={<Topic />} />
        <Route path="/entreprise/:subjectId" element={<LegacySubjectRedirect />} />
        <Route path="/documents" element={<Documents />} />
        <Route path="/plans" element={<Plans />} />
        <Route path="/plans/:planId" element={<PlanDetail />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/recherche" element={<RechercheRedirect />} />
        <Route path="/profil" element={<Profile />} />
        <Route path="/finding/:findingId" element={<FindingPage />} />
        <Route path="/besoin/:scenarioId" element={<NeedView />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export function App() {
  const animations = useDemo((s) => s.animations);
  const device = useDemo((s) => s.device);
  const setDevice = useDemo((s) => s.setDevice);
  const desktop = useMediaQuery("(min-width: 1024px)");
  const framed = isFrameMode();

  useEffect(() => {
    if (!framed && !desktop && device !== "desktop") setDevice("desktop");
  }, [framed, desktop, device, setDevice]);

  useEffect(() => {
    document.documentElement.dataset.animations = animations ? "on" : "off";
  }, [animations]);

  const deviceHost = !framed && desktop && device !== "desktop";

  return (
    <MotionConfig reducedMotion={animations ? "never" : "always"}>
      <ToastProvider>
        <BrowserRouter
          basename={import.meta.env.BASE_URL.replace(/\/$/, "") || undefined}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          {deviceHost ? (
            <>
              <DeviceStage />
              <DemoPanel host />
            </>
          ) : (
            <>
              <PrototypeRoutes />
              {!framed && <DemoPanel />}
              <FlightLayer />
            </>
          )}
        </BrowserRouter>
      </ToastProvider>
    </MotionConfig>
  );
}
