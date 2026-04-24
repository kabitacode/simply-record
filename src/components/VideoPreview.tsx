import { useRef, useEffect, useState } from "react";
import { useRecorder } from "../hooks/useRecorder";
import { useRecorderStore } from "../store/recorderStore";
import { formatDuration, formatFileSize } from "../utils/helpers";

export function VideoPreview() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [saving, setSaving] = useState(false);

  const { saveRecording, discardRecording } = useRecorder();
  const { currentBlobUrl, currentBlob, elapsed } = useRecorderStore();

  useEffect(() => {
    if (videoRef.current && currentBlobUrl) {
      videoRef.current.src = currentBlobUrl;
    }
  }, [currentBlobUrl]);

  if (!currentBlobUrl) return null;

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (playing) {
      videoRef.current.pause();
    } else {
      videoRef.current.play();
    }
    setPlaying(!playing);
  };

  const handleSave = async () => {
    if (!currentBlob) return;
    setSaving(true);
    await saveRecording(currentBlob);
    setSaving(false);
  };

  return (
    <div className="flex flex-col gap-3 animate-slide-up">
      <div className="relative rounded-xl overflow-hidden bg-black border border-border aspect-video">
        <video
          ref={videoRef}
          className="w-full h-full object-contain"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
        />

        <button
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center group"
        >
          <div
            className={`
              w-12 h-12 rounded-full bg-black/60 backdrop-blur-sm
              flex items-center justify-center transition-opacity duration-200
              ${playing ? "opacity-0 group-hover:opacity-100" : "opacity-100"}
            `}
          >
            {playing ? (
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <rect x="4" y="3" width="3.5" height="12" rx="1" fill="white" />
                <rect x="10.5" y="3" width="3.5" height="12" rx="1" fill="white" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M6 4.5l9 4.5-9 4.5V4.5z" fill="white" />
              </svg>
            )}
          </div>
        </button>
      </div>

      <div className="flex items-center justify-between text-xs text-white/40">
        <span>{formatDuration(elapsed)} • {currentBlob ? formatFileSize(currentBlob.size) : ""}</span>
        <span className="px-2 py-0.5 rounded-md bg-surface-2 border border-border text-white/50">
          {currentBlob?.type.includes("mp4") ? "MP4" : "WebM"}
        </span>
      </div>

      <div className="flex gap-2">
        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-primary flex-1 flex items-center justify-center gap-2"
        >
          {saving ? (
            <>
              <svg className="animate-spin" width="14" height="14" viewBox="0 0 14 14" fill="none">
                <circle cx="7" cy="7" r="5" stroke="white" strokeWidth="2" strokeDasharray="8 20" strokeLinecap="round" />
              </svg>
              Saving…
            </>
          ) : (
            <>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M7 1v8M4 6l3 3 3-3M2 11h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Save File
            </>
          )}
        </button>

        <button
          onClick={discardRecording}
          className="btn-ghost flex items-center gap-1.5"
          title="Discard recording"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M2 2l10 10M2 12L12 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          Discard
        </button>
      </div>
    </div>
  );
}
