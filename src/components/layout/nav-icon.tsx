import type { ConsoleNavIcon } from "@/components/layout/nav";

const iconClassName = "h-4 w-4 shrink-0";

export function NavIcon({ name }: { name: ConsoleNavIcon }) {
  if (name === "dashboard") {
    return (
      <svg viewBox="0 0 20 20" fill="none" className={iconClassName} aria-hidden="true">
        <path
          d="M3.5 3.5h5v6h-5v-6Zm8 0h5v4h-5v-4Zm0 6h5v7h-5v-7Zm-8 8h5v3h-5v-3Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (name === "inquiries") {
    return (
      <svg viewBox="0 0 20 20" fill="none" className={iconClassName} aria-hidden="true">
        <path
          d="M4 4.5h12v11H4v-11Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M7 8h6M7 11h4"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 20 20" fill="none" className={iconClassName} aria-hidden="true">
      <circle cx="10" cy="10" r="2.2" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M10 3.5v1.6M10 14.9v1.6M3.5 10h1.6M14.9 10h1.6M5.4 5.4l1.1 1.1M13.5 13.5l1.1 1.1M14.6 5.4l-1.1 1.1M6.5 13.5l-1.1 1.1"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
