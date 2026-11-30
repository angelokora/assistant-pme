/** @deprecated Remplacé par `Elephant` (#33). Conservé pour référence Classique. */
export { Orb, type OrbState } from "./ui/Orb/Orb";
export {
  Elephant,
  ELEPHANT_MIN_SIZE,
  type ElephantState,
  type ElephantMic,
} from "./ui/Elephant/Elephant";
export { Button, IconButton } from "./ui/Button/Button";
export { Avatar } from "./ui/Avatar/Avatar";
export { Chip } from "./ui/Chip/Chip";
export { Card } from "./ui/Card/Card";
export { Gauge } from "./ui/Gauge/Gauge";
export { DomainCard, type DomainTone } from "./ui/DomainCard/DomainCard";
/** @deprecated Utiliser `DomainCard`. */
export { DimensionCard, type DimensionTone } from "./ui/DimensionCard/DimensionCard";
export { NotedTag } from "./ui/NotedTag/NotedTag";
export { ConfidenceBadge, type Confidence } from "./ui/ConfidenceBadge/ConfidenceBadge";
export { TranscriptText } from "./ui/TranscriptText/TranscriptText";
export { Waveform } from "./ui/Waveform/Waveform";
export { Callout } from "./ui/Callout/Callout";
export { ChoiceCard, ChoiceGroup } from "./ui/ChoiceCard/ChoiceCard";
export { DateField } from "./ui/DateField/DateField";
export { StepList, type StepItem, type StepStatus } from "./ui/StepList/StepList";
export { ProviderLogo, type ProviderId } from "./ui/ProviderLogo/ProviderLogo";
export { Sheet } from "./ui/Sheet/Sheet";
export { ActionDock } from "./ui/ActionDock/ActionDock";
export { DropZone, type DropZoneAccept } from "./ui/DropZone/DropZone";
export { FileTile } from "./ui/FileTile/FileTile";
export { FindingCard, type FindingType, type FindingOrigin } from "./ui/FindingCard/FindingCard";
export {
  Notification,
  type NotificationKind,
  type NotificationStatus,
} from "./ui/Notification/Notification";
export { DocumentCard, type DocumentOrigin } from "./ui/DocumentCard/DocumentCard";
export { AnswerCard, type AnswerSection, type AnswerSource } from "./ui/AnswerCard/AnswerCard";
export {
  MoneyPhraseEditor,
  parseMoneyPhrase,
  applyMoneyAmount,
  replaceMoneyAmount,
  formatAmountDraft,
  type MoneyParts,
} from "./ui/MoneyPhrase/MoneyPhrase";
export { Skeleton } from "./ui/Skeleton/Skeleton";
export { ToastProvider, useToast } from "./ui/Toast/Toast";
export {
  DeviceFrame,
  DEVICE_SCREEN,
  type DeviceKind,
  type DeviceOrientation,
} from "./ui/DeviceFrame/DeviceFrame";
export { spring, blockList, blockItem, press } from "./motion/springs";
export { formatEuro, formatDate, formatRelativeDate, hardenMoneySpaces, NNBSP, NBSP } from "./format";
