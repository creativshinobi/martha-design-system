import { useRef, type HTMLAttributes, type KeyboardEvent } from "react";
import { cx } from "../cx";

export interface TabItem {
  value: string;
  label: string;
}

export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  items: TabItem[];
  value: string;
  onChange?: (value: string) => void;
  /** Accessible name of the tab list. */
  label?: string;
}

/** Switch between views of the same content. Left/right arrows move between tabs. */
export function Tabs({ items, value, onChange, label, className, ...rest }: TabsProps) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const onKey = (e: KeyboardEvent, i: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const next = (i + (e.key === "ArrowRight" ? 1 : -1) + items.length) % items.length;
    refs.current[next]?.focus();
    onChange?.(items[next].value);
  };
  return (
    <div className={cx("m-tabs", className)} role="tablist" aria-label={label} {...rest}>
      {items.map((t, i) => (
        <button
          key={t.value}
          ref={(el) => { refs.current[i] = el; }}
          type="button"
          role="tab"
          className="m-tabs__tab"
          aria-selected={t.value === value}
          tabIndex={t.value === value ? 0 : -1}
          onClick={() => onChange?.(t.value)}
          onKeyDown={(e) => onKey(e, i)}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
