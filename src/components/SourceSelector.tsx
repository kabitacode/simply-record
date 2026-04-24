import { useRecorderStore, RecordingSource } from "../store/recorderStore";

const SOURCES: { id: RecordingSource; label: string; icon: React.ReactNode }[] = [
  {
    id: "screen",
    label: "Screen",
    icon: (
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <rect x="1" y="2" width="12" height="8.5" rx="1.5" stroke="currentColor" strokeWidth="1.2" />
        <path d="M4.5 10.5L4 12M9.5 10.5L10 12M4 12h6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "window",
    label: "Window",
    icon: (
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <rect x="1.5" y="1.5" width="11" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.2" />
        <path d="M1.5 4h11" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="3.5" cy="2.75" r="0.6" fill="currentColor" />
        <circle cx="5.5" cy="2.75" r="0.6" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: "tab",
    label: "Tab",
    icon: (
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <rect x="1.5" y="3.5" width="11" height="8.5" rx="1.5" stroke="currentColor" strokeWidth="1.2" />
        <path d="M1.5 6.5h4v-3h-4" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
      </svg>
    ),
  },
];

export function SourceSelector() {
  const { source, setSource, status } = useRecorderStore();
  const disabled = status === "recording";

  return (
    <div className="flex items-center gap-1.5 p-1 bg-surface-2 rounded-xl border border-border">
      {SOURCES.map((s) => (
        <button
          key={s.id}
          onClick={() => !disabled && setSource(s.id)}
          disabled={disabled}
          className={`source-chip ${
            source === s.id ? "source-chip-active" : "source-chip-inactive"
          } ${disabled ? "opacity-40 cursor-not-allowed" : ""}`}
        >
          {s.icon}
          {s.label}
        </button>
      ))}
    </div>
  );
}
