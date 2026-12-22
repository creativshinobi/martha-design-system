// Martha Design System — React components.
// Styles: import "@martha/design-system/styles.css" once at the root of the app,
// then set data-theme ("light" | "dark") and data-density ("comfortable" | "compact") on <html>.

export { IconButton } from "./components/icon-button";
export type { IconButtonProps } from "./components/icon-button";

export { TextArea, Select } from "./components/fields";
export { Checkbox, Radio, RadioGroup, Switch } from "./components/controls";
export { Link } from "./components/link";
export { TextField, PasswordField, PhoneField, EmailField, CodeField } from "./components/inputs";
export { MainButton } from "./components/main-button";
export type { MainButtonProps, MainButtonKind, MainButtonSize } from "./components/main-button";
export type { TextFieldProps, PasswordFieldProps, PhoneFieldProps, EmailFieldProps, CodeFieldProps, FieldSize, Strength } from "./components/inputs";
export type { TextAreaProps, SelectProps, SelectOption } from "./components/fields";
export type { CheckboxProps, RadioProps, RadioGroupProps, SwitchProps, ControlSize } from "./components/controls";
export type { LinkProps, LinkKind, LinkSize } from "./components/link";

export { ProvenanceMark, Passage, GeneratingIndicator, GeneratingStar, ChatMessage, Thread, PromptComposer, SourceCard } from "./components/ai";
export type { ProvenanceMarkProps, ProvenanceSource, PassageProps, GeneratingIndicatorProps, ChatMessageProps, PromptComposerProps, SourceCardProps, SourceStatus } from "./components/ai";

export { CostSummary, CreditBalance, formatFCFA } from "./components/commerce";
export type { CostSummaryProps, CreditBalanceProps } from "./components/commerce";

export { Toast, EmptyState, Skeleton } from "./components/feedback";
export { Alert } from "./components/alert";
export type { AlertProps, AlertKind, AlertAction } from "./components/alert";
export type { ToastProps, EmptyStateProps, SkeletonProps } from "./components/feedback";

export { Dialog, Tooltip } from "./components/overlay";
export type { DialogProps } from "./components/overlay";

export { Tabs } from "./components/navigation";
export type { TabsProps, TabItem } from "./components/navigation";

export { ProgressBar, StepProgress, DEFAULT_STEPS } from "./components/progress";
export type { ProgressBarProps, StepProgressProps } from "./components/progress";

export { Avatar } from "./components/display";
export { Badge, Tag, TagGroup } from "./components/badges";
export type { AvatarProps } from "./components/display";
export type { BadgeProps, BadgeKind, TagProps, TagSize, TagGroupProps } from "./components/badges";

export { Divider } from "./components/divider";
export type { DividerProps } from "./components/divider";

export { Card } from "./components/layout";
export type { CardProps } from "./components/layout";

export { DataTable } from "./components/data";
export type { DataTableProps, DataTableColumn } from "./components/data";

export { PageHeader, SidebarNav, BottomNav, StepBadge } from "./components/shell";
export type { PageHeaderProps, Crumb, SidebarNavProps, NavGroup, NavItem, BottomNavProps, StepBadgeProps } from "./components/shell";

export { ChoiceCard, FileDropzone } from "./components/choice";
export type { ChoiceCardProps, FileDropzoneProps } from "./components/choice";

export { StepList, DocumentCard, StatCard, ScoreScale, Kbd, DEFAULT_BANDS } from "./components/content";
export type { StepListProps, DocumentCardProps, StatCardProps, ScoreScaleProps, ScoreBand } from "./components/content";

export { Menu, MenuItem, MenuLabel, MenuSeparator, CoachMark, ToolTile, Toolbar, ToolbarSeparator } from "./components/menu";
export type { MenuProps, MenuItemProps, CoachMarkProps, ToolTileProps, ToolbarProps } from "./components/menu";

export * from "./icons";
export * from "./ui-icons";
export { cx } from "./cx";
