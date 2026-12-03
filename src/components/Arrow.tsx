/** Flèche qui suit le sens de lecture (retournée en arabe). */
export function Arrow({ back = false, className = "" }: { back?: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={`inline-block h-3.5 w-3.5 rtl:-scale-x-100 ${back ? "-scale-x-100 rtl:scale-x-100" : ""} ${className}`}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <path d="M2 8h11M9 4l4 4-4 4" />
    </svg>
  );
}
