"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { CookieChoice } from "@/content/cookie-choice";
import { createNoticeCheck } from "@/content/cookie-notice";
import { chooseCookies, watchCookieChoice } from "./analytics-client";

const firstNoticeInTab = createNoticeCheck();

export function CookieChoices() {
  // Both routers can retain the footer across pages. Start a new notice
  // check only on a new path, never for a query or fragment change.
  const pathname = usePathname();
  return pathname ? <CookieControls key={pathname} /> : null;
}

function CookieControls() {
  const [choice, setChoice] = useState<CookieChoice | null>();
  const [editing, setEditing] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [failed, setFailed] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const firstVisit = useRef<boolean | undefined>(undefined);
  const open = editing || (!dismissed && choice === null);
  const compact = !editing;

  useEffect(() => {
    const stop = watchCookieChoice((next) => {
      setChoice(next);
      if (next) {
        setFailed(false);
        setDismissed(true);
      } else {
        // Effect replay and tab visibility updates share the original result.
        firstVisit.current ??= firstNoticeInTab();
        if (!firstVisit.current) setDismissed(true);
      }
    });
    function restored(event: PageTransitionEvent) {
      if (event.persisted) {
        setEditing(false);
        setDismissed(true);
      }
    }
    window.addEventListener("pageshow", restored);
    return () => {
      stop();
      window.removeEventListener("pageshow", restored);
    };
  }, []);
  useEffect(() => {
    if (editing || failed) panel.current?.focus();
  }, [editing, failed]);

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

  function close() {
    if (editing) trigger.current?.focus({ preventScroll: true });
    setEditing(false);
    setDismissed(true);
  }

  function choose(value: CookieChoice) {
    const saved = chooseCookies(value);
    setChoice(saved ? value : null);
    setFailed(!saved);
    if (saved) close();
    else setEditing(true);
  }

  return (
    <>
      <button
        ref={trigger}
        type="button"
        className="cookie-settings"
        aria-expanded={editing}
        aria-controls={editing ? "cookie-choices" : undefined}
        onClick={() => (editing ? close() : setEditing(true))}
      >
        Cookie settings
      </button>
      {open &&
        createPortal(
          <aside
            id="cookie-choices"
            className={compact ? "cookie-panel cookie-notice" : "cookie-panel"}
            aria-label="Cookie choices"
            ref={panel}
            tabIndex={-1}
            onKeyDown={(event) => {
              if (event.key === "Escape") close();
            }}
          >
            {compact ? (
              <CookieNotice choose={choose} />
            ) : (
              <>
                <div>
                  <h2>Cookie choices</h2>
                  <p>
                    Optional Google Analytics cookies help me see which pages
                    people visit. I don’t use marketing cookies.{" "}
                    <Link href="/privacy/" prefetch={false}>
                      Privacy
                    </Link>
                  </p>
                  {failed && (
                    <p role="status">
                      Your browser couldn’t save this choice. Analytics stays
                      off while storage is blocked or read-only. An old choice
                      may return when storage works again. Clear this site’s
                      data in your browser to reset it.{" "}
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
              </>
            )}
          </aside>,
          document.body,
        )}
    </>
  );
}

export function CookieNotice({
  choose,
}: {
  choose: (value: CookieChoice) => void;
}) {
  return (
    <>
      <svg
        aria-hidden="true"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path
          d="M21.5 12A9.5 9.5 0 1 1 12 2.5a4.8 4.8 0 0 0 4.8 5A4.6 4.6 0 0 0 21.5 12Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <circle cx="8" cy="10" r="1.25" />
        <circle cx="10" cy="16" r="1.25" />
        <circle cx="15" cy="13" r="1.25" />
      </svg>
      <p>
        I use Google Analytics cookies to see which pages people visit. Close
        for essential cookies only.{" "}
        <Link href="/privacy/" prefetch={false}>
          Privacy policy
        </Link>
      </p>
      <div>
        <button
          type="button"
          className="cookie-accept"
          onClick={() => choose("analytics")}
        >
          Accept cookies
        </button>
        <button
          type="button"
          className="cookie-close"
          title="Essential only"
          aria-label="Essential only"
          onClick={() => choose("essential")}
        >
          ×
        </button>
      </div>
    </>
  );
}
