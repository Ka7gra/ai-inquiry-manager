export const FOCUS_RING =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]";

export const PRIMARY_BUTTON_CLASS = `inline-flex items-center justify-center rounded-md bg-[var(--accent)] px-3 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS_RING}`;

export const SECONDARY_BUTTON_CLASS = `inline-flex items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm font-medium text-[var(--text)] hover:bg-[var(--background)] disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS_RING}`;

export const CARD_CLASS =
  "rounded-lg border border-[var(--border)] bg-[var(--surface)]";
