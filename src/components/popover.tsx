"use client";

import clsx from "clsx";
import { type ReactNode, useCallback, useLayoutEffect, useMemo, useRef } from "react";

import { useDismiss } from "@/lib/hooks";

type Side = "top" | "bottom";

/** Gap between the trigger and the panel, in px (Tailwind's mb-2 / mt-2). */
const GAP = 8;

/** The part of the screen `el` can actually show: the visual viewport cut down by every ancestor that clips. */
function visibleBounds(el: HTMLElement): { top: number; bottom: number } {
  const vv = window.visualViewport;
  let top = vv?.offsetTop ?? 0;
  let bottom = top + (vv?.height ?? window.innerHeight);
  for (let node = el.parentElement; node; node = node.parentElement) {
    if (getComputedStyle(node).overflowY === "visible") continue;
    const r = node.getBoundingClientRect();
    top = Math.max(top, r.top);
    bottom = Math.min(bottom, r.bottom);
  }
  return { top, bottom };
}

/**
 * Trigger + floating panel, positioned relative to the wrapper. Closes on outside click or Escape.
 * With `side`, the panel opens on that side of the trigger, flips to the other side when it doesn't fit and the
 * other side has more room, and gets the room it has as `--popover-room` (px) so tall content can shrink to fit.
 */
export function Popover({
  open,
  onOpenChange,
  trigger,
  children,
  className,
  wrapperClassName,
  side,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger: ReactNode;
  children: ReactNode;
  /** Positions the panel, e.g. "bottom-full left-0 mb-2". With `side`, only the horizontal part, e.g. "left-0". */
  className?: string;
  wrapperClassName?: string;
  side?: Side;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const refs = useMemo(() => [ref], []);
  const close = useCallback(() => onOpenChange(false), [onOpenChange]);
  useDismiss(refs, close, open);

  // Measured before paint. Written to the panel directly: the panel is new on every open, so nothing goes stale.
  useLayoutEffect(() => {
    const wrapper = ref.current;
    const panel = panelRef.current;
    if (!open || !side || !wrapper || !panel) return;
    const bounds = visibleBounds(wrapper);
    const r = wrapper.getBoundingClientRect();
    const room: Record<Side, number> = { top: r.top - bounds.top - GAP, bottom: bounds.bottom - r.bottom - GAP };
    const other: Side = side === "top" ? "bottom" : "top";
    const pick = panel.offsetHeight > room[side] && room[other] > room[side] ? other : side;
    panel.dataset.side = pick;
    panel.style.setProperty("--popover-room", `${Math.max(0, Math.floor(room[pick]))}px`);
  }, [open, side]);

  return (
    <div ref={ref} className={clsx("relative", wrapperClassName)}>
      {trigger}
      {open && (
        <div
          ref={panelRef}
          data-side={side}
          className={clsx(
            "absolute z-40",
            "data-[side=top]:bottom-full data-[side=top]:mb-2 data-[side=bottom]:top-full data-[side=bottom]:mt-2",
            className,
          )}
        >
          {children}
        </div>
      )}
    </div>
  );
}

export function MenuItem({
  icon,
  children,
  onClick,
  danger,
}: {
  icon?: ReactNode;
  children: ReactNode;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={clsx(
        "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm hover:bg-surface-2",
        danger && "text-danger",
      )}
    >
      {icon}
      {children}
    </button>
  );
}
