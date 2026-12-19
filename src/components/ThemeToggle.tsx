"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

const THEME_KEY = "tokentrim_theme";

export function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(THEME_KEY);
    const shouldBeDark = saved === "light" ? false : saved === "dark" ? true : window.matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.classList.toggle("dark", shouldBeDark);
    queueMicrotask(() => setDark(shouldBeDark));
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem(THEME_KEY, next ? "dark" : "light");
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={toggle}
      className="relative inline-flex h-7 w-13 cursor-pointer items-center rounded-full border p-0.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
      style={{
        backgroundColor: dark ? "#047857" : "#e2e8f0",
        borderColor: dark ? "#059669" : "#cbd5e1",
      }}
    >
      <span
        className={`inline-flex h-5.5 w-5.5 transform items-center justify-center rounded-full shadow-sm transition-transform ${
          dark ? "translate-x-6" : "translate-x-0"
        }`}
        style={{ backgroundColor: "#ffffff" }}
      >
        {dark ? (
          <Moon
            className="h-3.5 w-3.5"
            style={{ color: "#047857" }}
            aria-hidden="true"
          />
        ) : (
          <Sun
            className="h-3.5 w-3.5"
            style={{ color: "#d97706" }}
            aria-hidden="true"
          />
        )}
      </span>
    </button>
  );
}