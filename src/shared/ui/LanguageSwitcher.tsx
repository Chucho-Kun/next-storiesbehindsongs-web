"use client";

import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { applyLanguage, getSavedLanguage, WIDGET_ELEMENT_ID } from "@/lib/google-translate";
import { SOURCE_LANGUAGE, TRANSLATE_LANGUAGES } from "@/lib/translate-languages";

const OPTIONS = [
  { code: SOURCE_LANGUAGE, label: "English (original)" },
  ...TRANSLATE_LANGUAGES,
];

export function LanguageSwitcher() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(SOURCE_LANGUAGE);
  const [failed, setFailed] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const pathname = usePathname();
  const previousPathname = useRef(pathname);

  // El widget no re-traduce de forma fiable el contenido que React monta al
  // navegar en cliente, así que con un idioma activo se fuerza carga completa.
  useEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;
    if (getSavedLanguage()) window.location.reload();
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    const saved = getSavedLanguage();
    if (!saved) return;
    applyLanguage(saved)
      .then(() => setActive(saved))
      .catch(() => setFailed(true));
  }, []);

  function handleSelect(code: string) {
    setOpen(false);
    buttonRef.current?.focus();
    if (code === active) return;

    setFailed(false);
    setActive(code);
    applyLanguage(code).catch(() => {
      setActive(SOURCE_LANGUAGE);
      setFailed(true);
      setOpen(true);
    });
  }

  return (
    <div
      ref={rootRef}
      translate="no"
      className="notranslate relative flex flex-col items-end gap-2"
    >
      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label="Choose a language"
          className="absolute bottom-full right-0 z-10 mb-2 max-h-[calc(100vh-13rem)] w-48 overflow-y-auto rounded-lg border border-neutral-700 bg-neutral-900 p-1 shadow-xl"
        >
          <ul>
            {OPTIONS.map((option) => (
              <li key={option.code}>
                <button
                  type="button"
                  lang={option.code}
                  aria-current={option.code === active ? "true" : undefined}
                  onClick={() => handleSelect(option.code)}
                  className={`flex w-full items-center justify-between rounded px-3 py-2 text-left text-sm hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-white ${
                    option.code === active ? "font-bold text-white" : "text-neutral-300"
                  }`}
                >
                  {option.label}
                  {option.code === active && <span aria-hidden="true">✓</span>}
                </button>
              </li>
            ))}
          </ul>
          {failed && (
            <p role="alert" className="px-3 py-2 text-xs text-red-400">
              Translation is unavailable right now. Please try again later.
            </p>
          )}
        </div>
      )}

      <button
        ref={buttonRef}
        type="button"
        aria-label="Translate this page"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen((value) => !value)}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-title text-white shadow-lg hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 512 512"
          className="h-6 w-6"
          fill="currentColor"
        >
          <path d="M478.33,433.6l-90-218a22,22,0,0,0-40.67,0l-90,218a22,22,0,1,0,40.67,16.79L316.66,406H419.33l18.33,44.39A22,22,0,0,0,458,464a22,22,0,0,0,20.32-30.4ZM334.83,362,368,281.65,401.17,362Z" />
          <path d="M267.84,342.92a22,22,0,0,0-4.89-30.7c-.2-.15-15-11.13-36.49-34.73,39.65-53.68,62.11-114.75,71.27-143.49H330a22,22,0,0,0,0-44H214V70a22,22,0,0,0-44,0V90H54a22,22,0,0,0,0,44H251.25c-9.52,26.95-27.05,69.5-53.79,108.36-31.41-41.68-43.08-68.65-43.17-68.87a22,22,0,0,0-40.58,17c.58,1.38,14.55,34.23,52.86,83.93.92,1.19,1.83,2.35,2.74,3.51-39.24,44.35-77.74,71.86-93.85,80.74a22,22,0,1,0,21.07,38.63c2.16-1.18,48.6-26.89,101.63-85.59,22.52,24.08,38,35.44,38.93,36.1a22,22,0,0,0,30.75-4.9Z" />
        </svg>
      </button>

      <div id={WIDGET_ELEMENT_ID} className="hidden" aria-hidden="true" />
    </div>
  );
}
