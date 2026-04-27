"use client";

const storageKey = "senim-theme";

function applyTheme(theme: "light" | "dark") {
  document.documentElement.dataset.theme = theme;
  window.localStorage.setItem(storageKey, theme);
}

export function ThemeToggle() {
  function handleToggle() {
    const currentTheme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    applyTheme(currentTheme === "dark" ? "light" : "dark");
  }

  return (
    <button
      className="bubble-button fixed right-3 top-3 z-50 inline-flex h-12 items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--background-elevated)] px-4 text-sm font-semibold text-[var(--foreground)] shadow-[var(--shadow)] backdrop-blur md:right-5 md:top-5"
      type="button"
      onClick={handleToggle}
      aria-label="Переключить тему Senim Flow"
    >
      <span className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--brand)]" />
      <span>Сменить тему</span>
    </button>
  );
}
