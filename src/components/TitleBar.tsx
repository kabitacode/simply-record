import { useRecorderStore } from "../store/recorderStore";
import { formatDuration } from "../utils/helpers";

export function TitleBar() {
  const { status, elapsed } = useRecorderStore();

  return (
    <div
      data-tauri-drag-region
      className="h-10 flex items-center justify-between px-4 shrink-0"
    >
      <div className="flex items-center gap-2">
        <div className="w-5 h-5 rounded-md bg-accent flex items-center justify-center">
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <circle cx="5" cy="5" r="3.5" fill="white" />
          </svg>
        </div>
        <span className="text-[13px] font-medium text-white/80">ScreenRec</span>
      </div>

      {status === "recording" && (
        <div className="flex items-center gap-1.5">
          <span className="timer-dot w-1.5 h-1.5 rounded-full bg-accent" />
          <span className="text-[13px] font-mono text-white/70">
            {formatDuration(elapsed)}
          </span>
        </div>
      )}

      <WindowControls />
    </div>
  );
}

function WindowControls() {
  const closeWindow = async () => {
    try {
      const { getCurrentWindow } = await import("@tauri-apps/api/window");
      await getCurrentWindow().close();
    } catch (_) {}
  };

  const minimizeWindow = async () => {
    try {
      const { getCurrentWindow } = await import("@tauri-apps/api/window");
      await getCurrentWindow().minimize();
    } catch (_) {}
  };

  return (
    <div className="flex items-center gap-1.5">
      <button
        onClick={minimizeWindow}
        className="w-3 h-3 rounded-full bg-white/10 hover:bg-yellow-400/80 transition-colors"
        title="Minimize"
      />
      <button
        onClick={closeWindow}
        className="w-3 h-3 rounded-full bg-white/10 hover:bg-accent/80 transition-colors"
        title="Close"
      />
    </div>
  );
}
