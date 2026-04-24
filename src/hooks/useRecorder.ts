import { useRef, useCallback, useEffect } from "react";
import { useRecorderStore } from "../store/recorderStore";
import { formatDuration, generateId, generateThumbnail } from "../utils/helpers";

// Tauri dialog plugin (falls back gracefully in browser dev mode)
let saveDialog: ((opts: unknown) => Promise<string | null>) | null = null;
try {
  import("@tauri-apps/plugin-dialog").then((m) => {
    saveDialog = m.save;
  });
} catch (_) {}

export function useRecorder() {
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const {
    status,
    source,
    elapsed,
    setStatus,
    setElapsed,
    setCurrentBlob,
    addRecording,
    clearCurrentBlob,
  } = useRecorderStore();

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  /** Start recording — requests screen/display/tab capture */
  const startRecording = useCallback(async () => {
    try {
      chunksRef.current = [];

      // Request display media based on source selection
      const displayMediaOptions: DisplayMediaStreamOptions = {
        video: {
          frameRate: { ideal: 30, max: 60 },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          sampleRate: 44100,
        },
      };

      // The browser will show native picker for screen/window/tab
      // "preferCurrentTab" hint is available in Chrome/Electron
      if (source === "tab") {
        (displayMediaOptions as any).preferCurrentTab = true;
      }

      const stream = await navigator.mediaDevices.getDisplayMedia(displayMediaOptions);

      // Also try to capture system audio on supported platforms
      // (Works on Windows/some Chrome builds; silently fails elsewhere)
      try {
        const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
        audioStream.getAudioTracks().forEach((track) => stream.addTrack(track));
      } catch (_) {
        // Microphone audio is optional — ignore error
      }

      streamRef.current = stream;

      // Choose the best supported MIME type
      const mimeType = getSupportedMimeType();
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: 8_000_000,
      });

      mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = handleRecordingStop;

      // Stop recording if user closes the share picker
      stream.getVideoTracks()[0].addEventListener("ended", () => {
        if (mediaRecorderRef.current?.state === "recording") {
          stopRecording();
        }
      });

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start(1000); // collect data every second

      // Start elapsed timer
      setElapsed(0);
      timerRef.current = setInterval(() => {
        setElapsed(useRecorderStore.getState().elapsed + 1);
      }, 1000);

      setStatus("recording");
    } catch (err) {
      console.error("Failed to start recording:", err);
      // User cancelled or permission denied — no-op
    }
  }, [source, setStatus, setElapsed]);

  /** Stop recording */
  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setStatus("preview");
  }, [setStatus]);

  /** Handle recording stop — finalize blob and show preview */
  const handleRecordingStop = useCallback(async () => {
    const mimeType = getSupportedMimeType();
    const blob = new Blob(chunksRef.current, { type: mimeType });
    const url = URL.createObjectURL(blob);

    // Generate thumbnail from first frame
    const thumbnail = await generateThumbnail(url);

    const recording = {
      id: generateId(),
      name: `Recording ${new Date().toLocaleString("id-ID", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })}`,
      duration: useRecorderStore.getState().elapsed,
      size: blob.size,
      createdAt: Date.now(),
      blobUrl: url,
      thumbnail,
    };

    setCurrentBlob(blob, url);
    addRecording(recording);
    useRecorderStore.getState().setActiveRecordingId(recording.id);
  }, [setCurrentBlob, addRecording]);

  /** Save to disk via Tauri save dialog */
  const saveRecording = useCallback(async (blob: Blob) => {
    try {
      const ext = blob.type.includes("mp4") ? "mp4" : "webm";
      
      let filePath: string | null = null;

      if (saveDialog) {
        // Tauri native dialog
        filePath = await saveDialog({
          defaultPath: `recording-${Date.now()}.${ext}`,
          filters: [{ name: "Video", extensions: [ext] }],
        });
      } else {
        // Browser fallback — trigger download
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `recording-${Date.now()}.${ext}`;
        a.click();
        return;
      }

      if (!filePath) return;

      // Write file via Tauri FS plugin
      const { writeFile } = await import("@tauri-apps/plugin-fs");
      const buffer = await blob.arrayBuffer();
      await writeFile(filePath, new Uint8Array(buffer));

      // Update recording with file path
      const recordings = useRecorderStore.getState().recordings;
      const activeId = useRecorderStore.getState().activeRecordingId;
      if (activeId) {
        const updated = recordings.map((r) =>
          r.id === activeId ? { ...r, filePath } : r
        );
        useRecorderStore.setState({ recordings: updated });
      }
    } catch (err) {
      console.error("Failed to save recording:", err);
    }
  }, []);

  /** Discard current preview and go back to idle */
  const discardRecording = useCallback(() => {
    clearCurrentBlob();
    setStatus("idle");
    setElapsed(0);
  }, [clearCurrentBlob, setStatus, setElapsed]);

  return {
    status,
    elapsed,
    startRecording,
    stopRecording,
    saveRecording,
    discardRecording,
  };
}

// ── Helpers ──

function getSupportedMimeType(): string {
  const types = [
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
    "video/mp4",
  ];
  for (const t of types) {
    if (MediaRecorder.isTypeSupported(t)) return t;
  }
  return "";
}
