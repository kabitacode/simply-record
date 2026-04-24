import { TitleBar } from "./components/TitleBar";
import { SourceSelector } from "./components/SourceSelector";
import { RecordButton } from "./components/RecordButton";
import { VideoPreview } from "./components/VideoPreview";
import { RecordingList } from "./components/RecordingList";
import { useRecorderStore } from "./store/recorderStore";

export default function App() {
  const { status } = useRecorderStore();

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-surface">
      <TitleBar />

      <div className="h-px bg-border mx-4" />

      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 flex flex-col gap-5 p-5 overflow-y-auto">
          <div className="flex flex-col gap-2">
            <label className="text-[11px] font-medium text-white/30 uppercase tracking-wider">
              Capture Source
            </label>
            <SourceSelector />
          </div>
          <div className="flex justify-center py-4">
            <RecordButton />
          </div>

          {status === "preview" ? (
            <div className="flex flex-col gap-2">
              <label className="text-[11px] font-medium text-white/30 uppercase tracking-wider">
                Preview
              </label>
              <VideoPreview />
            </div>
          ) : status === "idle" ? (
            <IdleHint />
          ) : null}
        </div>

  
        <div className="w-72 border-l border-border flex flex-col overflow-hidden">
          <div className="p-4 pb-2">
            <h2 className="text-[11px] font-medium text-white/30 uppercase tracking-wider">
              Recordings
            </h2>
          </div>
          <div className="flex-1 overflow-y-auto px-4 pb-4">
            <RecordingList />
          </div>
        </div>
      </div>


      <div className="h-6 flex items-center px-4 border-t border-border bg-surface-1">
        <StatusDot />
      </div>
    </div>
  );
}

function IdleHint() {
  return (
    <div className="flex flex-col gap-2 p-4 rounded-xl bg-surface-2 border border-border animate-fade-in">
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg bg-surface-3 border border-border flex items-center justify-center shrink-0">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="6" stroke="white" strokeOpacity=".3" strokeWidth="1.2" />
            <path d="M8 5v3.5M8 10.5v.5" stroke="white" strokeOpacity=".4" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        </div>
        <div>
          <p className="text-xs font-medium text-white/60 mb-1">How to record</p>
          <ul className="text-[11px] text-white/30 space-y-1">
            <li>1. Choose your capture source above</li>
            <li>2. Click the record button to start</li>
            <li>3. Select your screen in the browser picker</li>
            <li>4. Click stop to finish — preview & save</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function StatusDot() {
  const { status } = useRecorderStore();

  const configs = {
    idle: { color: "bg-white/20", label: "Ready" },
    recording: { color: "bg-accent recording-pulse", label: "Recording" },
    preview: { color: "bg-emerald-500/70", label: "Preview ready" },
  };

  const { color, label } = configs[status];

  return (
    <div className="flex items-center gap-1.5">
      <span className={`w-1.5 h-1.5 rounded-full ${color}`} />
      <span className="text-[11px] text-white/30">{label}</span>
    </div>
  );
}
