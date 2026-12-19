import { forwardRef, type HTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";
import { cx } from "../cx";
import { Avatar } from "./display";
import { MainButton } from "./main-button";

export type ProvenanceSource = "author" | "ai" | "mixed";

const provenanceLabel: Record<ProvenanceSource, string> = {
  author: "Écrit par toi",
  ai: "Proposé par Martha",
  mixed: "Reformulé avec Martha",
};

export interface ProvenanceMarkProps extends HTMLAttributes<HTMLSpanElement> {
  source?: ProvenanceSource;
  /** Defaults to the official French label for the source. */
  children?: ReactNode;
}

/** Shows who wrote what (Authenticity value). Never hide the AI mark. The label is required: colour alone is not enough. */
export function ProvenanceMark({ source = "author", className, children, ...rest }: ProvenanceMarkProps) {
  return (
    <span className={cx("m-provenance", className)} data-source={source === "author" ? undefined : source} {...rest}>
      {children ?? provenanceLabel[source]}
    </span>
  );
}

export interface PassageProps extends HTMLAttributes<HTMLParagraphElement> {
  source?: Exclude<ProvenanceSource, "mixed">;
}

/** A block of thesis text with its provenance border (editor). */
export function Passage({ source = "author", className, ...rest }: PassageProps) {
  return <p className={cx("m-passage m-body-md", className)} data-source={source === "ai" ? "ai" : undefined} {...rest} />;
}

/** The twinkling star alone (used by AI loading states). */
export function GeneratingStar() {
  return <span className="m-generating__star" aria-hidden="true" />;
}

export interface GeneratingIndicatorProps extends HTMLAttributes<HTMLSpanElement> {
  /** Say what is happening: « Martha cherche des articles… », never « Chargement… ». */
  label?: ReactNode;
}

/** Shows that Martha is working. Animation stops under prefers-reduced-motion. */
export function GeneratingIndicator({ label = "Martha cherche…", className, ...rest }: GeneratingIndicatorProps) {
  return (
    <span className={cx("m-generating", className)} role="status" aria-live="polite" {...rest}>
      <GeneratingStar />
      {label}
    </span>
  );
}

export interface ChatMessageProps extends HTMLAttributes<HTMLDivElement> {
  role: "assistant" | "student";
  /** Shows GeneratingIndicator instead of the bubble while the answer streams in. */
  streaming?: boolean;
  streamingLabel?: ReactNode;
  /** Provenance of an assistant message. Defaults to "ai". */
  provenance?: ProvenanceSource;
  /** Cited sources (SourceCard), shown under the bubble. */
  sources?: ReactNode;
  children?: ReactNode;
}

/** One turn of the conversation. Martha's bubble always carries provenance. */
export function ChatMessage({ role, streaming, streamingLabel, provenance = "ai", sources, className, children, ...rest }: ChatMessageProps) {
  if (role === "student") {
    return (
      <div className={cx("m-msg", className)} data-role="student" {...rest}>
        <div className="m-msg__bubble">{children}</div>
      </div>
    );
  }
  return (
    <div className={cx("m-msg", className)} data-role="assistant" {...rest}>
      <Avatar kind="martha" />
      {streaming ? (
        <GeneratingIndicator label={streamingLabel ?? "Martha réfléchit…"} />
      ) : (
        <div>
          <div className="m-msg__bubble">{children}</div>
          {sources ? <div className="m-msg__sources">{sources}</div> : null}
          <div className="m-msg__meta">
            <ProvenanceMark source={provenance} />
          </div>
        </div>
      )}
    </div>
  );
}

/** Vertical list of chat messages. */
export function Thread({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx("m-thread", className)} {...rest} />;
}

export interface PromptComposerProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "onSubmit"> {
  onSubmit?: (value: string) => void;
  /** If the request costs credits, shown in the button, e.g. « 3 100 FCFA ». */
  cost?: string;
  submitLabel?: string;
  /** Extra controls on the left of the bar (attach, etc.). */
  tools?: ReactNode;
}

/** Where the student writes to Martha. Enter sends, Shift+Enter adds a line. */
export const PromptComposer = forwardRef<HTMLTextAreaElement, PromptComposerProps>(function PromptComposer(
  { onSubmit, cost, submitLabel = "Envoyer", tools, placeholder = "Pose ta question sur ton mémoire…", className, onKeyDown, ...rest },
  ref,
) {
  return (
    <form
      className={cx("m-composer", className)}
      onSubmit={(e) => {
        e.preventDefault();
        const ta = e.currentTarget.querySelector("textarea");
        if (ta && ta.value.trim()) onSubmit?.(ta.value);
      }}
    >
      <textarea
        ref={ref}
        aria-label="Message à Martha"
        placeholder={placeholder}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            e.currentTarget.form?.requestSubmit();
          }
        }}
        {...rest}
      />
      <div className="m-composer__bar">
        {tools}
        <span className="m-caption">Entrée pour envoyer</span>
        <MainButton type="submit" size="sm">{cost ? `${submitLabel} – ${cost}` : submitLabel}</MainButton>
      </div>
    </form>
  );
});

export type SourceStatus = "verified" | "unverified" | "unreachable";

export interface SourceCardProps extends HTMLAttributes<HTMLElement> {
  title: string;
  authors: string;
  year: number;
  /** Never a source without a verifiable link. */
  url: string;
  publication?: string;
  status?: SourceStatus;
  icon?: ReactNode;
}

/** A source the student can verify and show their supervisor (Rigor value). */
export function SourceCard({ title, authors, year, url, publication, status = "unverified", icon, className, ...rest }: SourceCardProps) {
  return (
    <article className={cx("m-source", className)} {...rest}>
      <span className="m-source__icon">{icon}</span>
      <div>
        <h4 className="m-source__title">{title}</h4>
        <p className="m-source__meta">{[authors, year, publication].filter(Boolean).join(" · ")}</p>
        <div className="m-source__foot">
          {status === "verified" && <span className="m-badge" data-tone="success">Source vérifiée</span>}
          {status === "unverified" && <span className="m-badge">À vérifier</span>}
          {status === "unreachable" && <span className="m-badge" data-tone="warning">Lien inaccessible. Vérifie avant de citer.</span>}
          {status !== "unreachable" && (
            <a className="m-link m-body-sm" href={url} target="_blank" rel="noreferrer">Ouvrir l'article</a>
          )}
        </div>
      </div>
    </article>
  );
}
