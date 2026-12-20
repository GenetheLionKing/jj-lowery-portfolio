"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { CookieChoice } from "@/content/cookie-choice";
import { chooseCookies, watchCookieChoice } from "./analytics-client";

export function CookieChoices() {
  const [choice, setChoice] = useState<CookieChoice | null>();
  const [editing, setEditing] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [failed, setFailed] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const open = editing || (!dismissed && choice === null);

  useEffect(
    () =>
      watchCookieChoice((next) => {
        setChoice(next);
        if (next) {
          setFailed(false);
          setDismissed(false);
        }
      }),
    [],
  );
  useEffect(() => {
    if (editing) panel.current?.focus();
  }, [editing]);

  useEffect(() => {
    if (!open) return;
    // A sticky notice can cover a target that the browser considers visible.
    // Measure after native focus scrolling, including for wrapped or zoomed text.
    let frame: number;
    function revealFocus() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const target = document.activeElement;
        const notice = panel.current;
        if (
          !notice ||
          !target ||
          target === document.body ||
          notice.contains(target) ||
          target.closest("dialog, [aria-modal=true]")
        )
          return;
        const bounds = target.getBoundingClientRect();
        const overlap = bounds.bottom + 12 - notice.getBoundingClientRect().top;
        const offset = Math.min(overlap, bounds.top - 12);
        if (offset > 0) window.scrollBy({ top: offset, behavior: "instant" });
      });
    }
    document.addEventListener("focusin", revealFocus);
    window.addEventListener("resize", revealFocus);
    revealFocus();
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("focusin", revealFocus);
      window.removeEventListener("resize", revealFocus);
    };
  }, [open]);

  // Only expose interactive controls once JavaScript is available.
  if (choice === undefined) return null;

  function close(dismiss = true) {
    if (editing) trigger.current?.focus({ preventScroll: true });
    setEditing(false);
    setDismissed(dismiss);
  }

  function choose(value: CookieChoice) {
    const saved = chooseCookies(value);
    setChoice(saved ? value : null);
    setFailed(!saved);
    if (saved) close(false);
  }

  return (
    <>
      <button
        ref={trigger}
        type="button"
        className="cookie-settings"
        aria-expanded={open}
        aria-controls={open ? "cookie-choices" : undefined}
        onClick={() => (editing ? close() : setEditing(true))}
      >
        Cookie settings
      </button>
      {open &&
        createPortal(
          <aside
            id="cookie-choices"
            className="cookie-panel"
            aria-labelledby="cookie-heading"
            ref={panel}
            tabIndex={-1}
            onKeyDown={(event) => {
              if (event.key === "Escape") close();
            }}
          >
            <div>
              <h2 id="cookie-heading">Cookie choices</h2>
              <p>
                Optional Google Analytics cookies help me see which pages people
                visit. I don’t use marketing cookies.{" "}
                <Link href="/privacy/" prefetch={false}>
                  Privacy
                </Link>
              </p>
              {failed && (
                <p role="status">
                  Your browser couldn’t save this choice. Analytics stays off
                  while storage is blocked or read-only. An old choice may
                  return when storage works again. Clear this site’s data in
                  your browser to reset it.{" "}
                  <button type="button" onClick={() => close()}>
                    Close
                  </button>
                </p>
              )}
            </div>
            <div className="cookie-actions">
              <button
                type="button"
                aria-pressed={choice === "essential"}
                onClick={() => choose("essential")}
              >
                Essential only
              </button>
              <button
                type="button"
                aria-pressed={choice === "analytics"}
                onClick={() => choose("analytics")}
              >
                Allow analytics
              </button>
            </div>
          </aside>,
          document.body,
        )}
    </>
  );
}
