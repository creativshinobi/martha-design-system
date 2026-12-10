import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../cx";

/** Format an amount the Martha way: « 3 100 FCFA » with non-breaking spaces. */
export function formatFCFA(amount: number): string {
  const n = Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${n} FCFA`;
}

export interface CostSummaryProps extends HTMLAttributes<HTMLDivElement> {
  /** Amount in FCFA. */
  cost: number;
  /** Balance after the action, in FCFA. */
  balanceAfter: number;
  /** What happens if it fails. */
  failurePolicy?: ReactNode;
}

/** Before a paid action: the cost, the remaining balance, and what happens if it fails (voice rule #3). Always shown before spending credits. */
export function CostSummary({ cost, balanceAfter, failurePolicy = "Si ça échoue, tes crédits ne sont pas débités.", className, ...rest }: CostSummaryProps) {
  return (
    <div className={cx("m-cost", className)} {...rest}>
      <div className="m-cost__row"><span>Coût</span><strong>{formatFCFA(cost)}</strong></div>
      <div className="m-cost__row"><span>Il te restera</span><strong>{formatFCFA(balanceAfter)}</strong></div>
      <p className="m-cost__note">{failurePolicy}</p>
    </div>
  );
}

export interface CreditBalanceProps extends HTMLAttributes<HTMLSpanElement> {
  /** Amount in FCFA. */
  amount: number;
  icon?: ReactNode;
}

/** The student's remaining credits. */
export function CreditBalance({ amount, icon, className, ...rest }: CreditBalanceProps) {
  return (
    <span className={cx("m-credits", className)} {...rest}>
      {icon}
      {formatFCFA(amount)}
    </span>
  );
}
