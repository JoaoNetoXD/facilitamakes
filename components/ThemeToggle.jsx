"use client";

import { useEffect, useState } from "react";

// Teste A/B de fundo: branco (ivory) vs bege. Persiste no localStorage.
export default function ThemeToggle() {
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    const saved = localStorage.getItem("facilita-theme");
    if (saved === "beige") {
      setTheme("beige");
      document.documentElement.dataset.theme = "beige";
    }
  }, []);

  function toggle() {
    const next = theme === "beige" ? "light" : "beige";
    setTheme(next);
    if (next === "beige") {
      document.documentElement.dataset.theme = "beige";
    } else {
      delete document.documentElement.dataset.theme;
    }
    localStorage.setItem("facilita-theme", next);
  }

  return (
    <button
      onClick={toggle}
      aria-label={theme === "beige" ? "Mudar fundo para branco" : "Mudar fundo para bege"}
      title={theme === "beige" ? "Fundo branco" : "Fundo bege"}
      className="p-2 hover:text-brand-red transition-colors"
    >
      <span
        className="block w-[19px] h-[19px] rounded-full border border-current overflow-hidden transition-transform duration-300"
        style={{ transform: theme === "beige" ? "rotate(180deg)" : "none" }}
      >
        <span className="block w-1/2 h-full bg-current" />
      </span>
    </button>
  );
}
