import { create } from "zustand";
import { persist } from "zustand/middleware";

export type RecordingSource = "screen" | "window" | "tab";
export type RecordingStatus = "idle" | "recording" | "preview";

export interface Recording {
  id: string;
  name: string;
  duration: number; // seconds
  size: number; // bytes
  createdAt: number; // timestamp
  blobUrl?: string; // temporary preview URL
  filePath?: string; // saved path
  thumbnail?: string; // base64 thumbnail
}

interface RecorderStore {
  // Status
  status: RecordingStatus;
  source: RecordingSource;
  elapsed: number; // seconds
  
  // Current recording
  currentBlob: Blob | null;
  currentBlobUrl: string | null;
  
  // History
  recordings: Recording[];
  activeRecordingId: string | null;

  // Actions
  setStatus: (s: RecordingStatus) => void;
  setSource: (s: RecordingSource) => void;
  setElapsed: (n: number) => void;
  setCurrentBlob: (blob: Blob | null, url: string | null) => void;
  addRecording: (r: Recording) => void;
  deleteRecording: (id: string) => void;
  setActiveRecordingId: (id: string | null) => void;
  clearCurrentBlob: () => void;
}

export const useRecorderStore = create<RecorderStore>()(
  persist(
    (set, get) => ({
      status: "idle",
      source: "screen",
      elapsed: 0,
      currentBlob: null,
      currentBlobUrl: null,
      recordings: [],
      activeRecordingId: null,

      setStatus: (status) => set({ status }),
      setSource: (source) => set({ source }),
      setElapsed: (elapsed) => set({ elapsed }),
      
      setCurrentBlob: (currentBlob, currentBlobUrl) =>
        set({ currentBlob, currentBlobUrl }),
      
      addRecording: (r) =>
        set((state) => ({ recordings: [r, ...state.recordings] })),
      
      deleteRecording: (id) =>
        set((state) => ({
          recordings: state.recordings.filter((r) => r.id !== id),
          activeRecordingId:
            state.activeRecordingId === id ? null : state.activeRecordingId,
        })),

      setActiveRecordingId: (id) => set({ activeRecordingId: id }),

      clearCurrentBlob: () => {
        const url = get().currentBlobUrl;
        if (url) URL.revokeObjectURL(url);
        set({ currentBlob: null, currentBlobUrl: null });
      },
    }),
    {
      name: "screenrec-storage",
      // Only persist the recordings list (not blob data)
      partialize: (state) => ({ recordings: state.recordings }),
    }
  )
);
