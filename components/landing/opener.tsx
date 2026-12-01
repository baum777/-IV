"use client";

import { useEffect, useRef } from "react";
import styles from "./opener.module.css";

const SESSION_KEY = "iv-opener:v2";

export function LandingOpener() {
  const dialog = useRef<HTMLDialogElement>(null);
  const destination = useRef<"enter" | "manifesto">("enter");
  const previousOverflow = useRef("");

  useEffect(() => {
    const node = dialog.current;
    if (!node || window.location.hash) return;
    try {
      if (sessionStorage.getItem(SESSION_KEY) === "seen") return;
    } catch { /* Storage is optional. */ }
    if (!node.open) {
      previousOverflow.current = document.body.style.overflow;
      node.showModal();
      document.body.style.overflow = "hidden";
    }
    return () => {
      if (node.open) node.close();
      document.body.style.overflow = previousOverflow.current;
    };
  }, []);

  function dismiss(target: "enter" | "manifesto") {
    destination.current = target;
    dialog.current?.close();
  }

  function onClose() {
    // Ignore a queued close event if React has reopened the dialog.
    if (dialog.current?.open) return;
    document.body.style.overflow = previousOverflow.current;
    try { sessionStorage.setItem(SESSION_KEY, "seen"); } catch { /* Optional. */ }
    const target = destination.current === "manifesto"
      ? document.getElementById("manifesto")
      : document.querySelector<HTMLElement>(".landing h1");
    if (target) {
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
      if (destination.current === "manifesto") {
        history.replaceState(null, "", "#manifesto");
        target.scrollIntoView({ block: "start" });
      }
    }
  }

  return (
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="iv-opener-title"
      aria-describedby="iv-opener-description" onClose={onClose}>
      <div className={styles.panel}>
        <div className={styles.rings} aria-hidden="true"><i /><i /><i /></div>
        <div className={styles.grid} aria-hidden="true" />
        <span className={styles.corner + " " + styles.tl} aria-hidden="true" />
        <span className={styles.corner + " " + styles.tr} aria-hidden="true" />
        <span className={styles.corner + " " + styles.bl} aria-hidden="true" />
        <span className={styles.corner + " " + styles.br} aria-hidden="true" />
        <header className={styles.top}>
          <span>THE FOURTH / GENESIS</span>
          <button type="button" className={styles.close} aria-label="Close introduction"
            onClick={() => dismiss("enter")}>×</button>
        </header>
        <div className={styles.mark} aria-hidden="true">
          <svg viewBox="0 0 360 200" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path fill="currentColor" d="M37 78C96 36 173 10 244 9L209 25 161 46 109 175 132 72 76 89 37 78Z"/>
            <path fill="currentColor" d="M181 65L216 43 198 133C231 99 264 65 303 46L326 43C268 86 220 145 179 190L181 65Z"/>
            <path d="M30 154C62 164 141 131 203 93C264 56 322 7 296 7C263 3 144 64 58 124C-1 166 32 174 96 151" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"/>
            <path d="M103 182L143 83M177 184L195 132" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round"/>
          </svg>
        </div>
        <p className={styles.wordmark}>THE FOURTH <span>· $IV</span></p>
        <div className={styles.rule} aria-hidden="true"><span /></div>
        <h2 id="iv-opener-title" className={styles.title}>Intelligence made matter.</h2>
        <p className={styles.subtitle}>Four intelligences. One shared reality.</p>
        <p id="iv-opener-description" className={styles.description}>
          Four independent cognitive perspectives study markets and culture, test hypotheses and revise from outcomes. Governed autonomy and a revenue-backed economy are the vision. Elysium / HYPE is the candidate environment; live execution and self-funding are not established.
        </p>
        <div className={styles.flow} aria-label="Research cycle">
          <span>Observe</span><span>Test</span><span>Reconcile</span><span>Learn</span>
        </div>
        <div className={styles.actions}>
          <button type="button" autoFocus className={styles.primary}
            onClick={() => dismiss("enter")}>Enter <span aria-hidden="true">↗</span></button>
          <button type="button" className={styles.secondary}
            onClick={() => dismiss("manifesto")}>Read manifesto</button>
        </div>
        <p className={styles.note}>Experimental system · Architecture vision · No guaranteed returns</p>
      </div>
    </dialog>
  );
}
