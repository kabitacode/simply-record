import { useRecorder } from "../hooks/useRecorder";
import { formatDuration } from "../utils/helpers";

export function RecordButton() {
  const { status, elapsed, startRecording, stopRecording } = useRecorder();
  const isRecording = status === "recording";

  return (
    <div className="flex flex-col items-center gap-4">
      <button
        onClick={isRecording ? stopRecording : startRecording}
        disabled={status === "preview"}
        className={`
          relative w-20 h-20 rounded-full flex items-center justify-center
          transition-all duration-300 cursor-pointer
          ${status === "preview" ? "opacity-30 cursor-not-allowed" : ""}
          ${isRecording
            ? "bg-accent recording-pulse hover:bg-accent-hover"
            : "bg-surface-2 border-2 border-border hover:border-accent/60 hover:bg-surface-3"
          }
        `}
      >
        {isRecording ? (
          <div className="w-6 h-6 rounded-sm bg-white" />
        ) : (
          <div className="w-7 h-7 rounded-full bg-accent" />
        )}
      </button>

      <div className="text-center">
        <p className="text-sm font-medium text-white/80">
          {isRecording ? "Recording..." : status === "preview" ? "Recorded" : "Start Recording"}
        </p>
        {isRecording && (
          <p className="text-xs font-mono text-white/40 mt-0.5">
            {formatDuration(elapsed)}
          </p>
        )}
        {status === "idle" && (
          <p className="text-xs text-white/30 mt-0.5">Click to begin</p>
        )}
      </div>
    </div>
  );
}
