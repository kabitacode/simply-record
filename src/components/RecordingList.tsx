import { useRecorderStore, Recording } from "../store/recorderStore";
import { formatDuration, formatFileSize, relativeTime } from "../utils/helpers";

export function RecordingList() {
  const { recordings, activeRecordingId, setActiveRecordingId, deleteRecording } =
    useRecorderStore();

  if (recordings.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <div className="w-10 h-10 rounded-xl bg-surface-2 border border-border flex items-center justify-center mb-3">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <rect x="2" y="3" width="14" height="10" rx="2" stroke="white" strokeOpacity=".3" strokeWidth="1.2" />
            <circle cx="9" cy="8" r="2.5" stroke="white" strokeOpacity=".3" strokeWidth="1.2" />
          </svg>
        </div>
        <p className="text-xs text-white/30">No recordings yet</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5 overflow-y-auto max-h-[280px] pr-0.5">
      {recordings.map((recording) => (
        <RecordingItem
          key={recording.id}
          recording={recording}
          isActive={activeRecordingId === recording.id}
          onSelect={() => setActiveRecordingId(recording.id)}
          onDelete={() => deleteRecording(recording.id)}
        />
      ))}
    </div>
  );
}

interface RecordingItemProps {
  recording: Recording;
  isActive: boolean;
  onSelect: () => void;
  onDelete: () => void;
}

function RecordingItem({ recording, isActive, onSelect, onDelete }: RecordingItemProps) {
  return (
    <div
      onClick={onSelect}
      className={`
        group flex items-center gap-3 p-2.5 rounded-xl border cursor-pointer
        transition-all duration-150
        ${isActive
          ? "bg-accent-muted border-accent/30"
          : "bg-surface-2 border-border hover:border-border-hover hover:bg-surface-3"
        }
      `}
    >
      <div className="w-14 h-9 rounded-lg overflow-hidden bg-surface-3 shrink-0 border border-border flex items-center justify-center">
        {recording.thumbnail ? (
          <img
            src={recording.thumbnail}
            alt=""
            className="w-full h-full object-cover"
          />
        ) : (
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M2 4a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V4z" stroke="white" strokeOpacity=".2" strokeWidth="1" />
            <path d="M6 6l4 2-4 2V6z" fill="white" fillOpacity=".3" />
          </svg>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-white/80 truncate">{recording.name}</p>
        <div className="flex items-center gap-1.5 mt-0.5">
          <span className="text-[11px] text-white/35 font-mono">
            {formatDuration(recording.duration)}
          </span>
          <span className="text-white/20">·</span>
          <span className="text-[11px] text-white/35">
            {formatFileSize(recording.size)}
          </span>
          <span className="text-white/20">·</span>
          <span className="text-[11px] text-white/30">
            {relativeTime(recording.createdAt)}
          </span>
        </div>
      </div>

      <div className="shrink-0 flex items-center">
        {recording.filePath ? (
          <div className="opacity-100 group-hover:opacity-0 transition-opacity">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/60 block" title="Saved to disk" />
          </div>
        ) : null}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="hidden group-hover:flex items-center justify-center w-6 h-6 rounded-lg hover:bg-accent-muted text-white/30 hover:text-accent transition-colors"
          title="Delete"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M2 2l8 8M2 10L10 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}
