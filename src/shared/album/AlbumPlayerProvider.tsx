"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  isYouTubeWidgetOrigin,
  youtubeWidgetVideoId,
} from "@/lib/video-facade";

type AlbumPlayerContextValue = {
  playing: boolean;
  /** Video que se cargó explícitamente en el iframe (o null si es la playlist). */
  selectedVideoId: string | null;
  /** Video que está sonando según YouTube; cae al seleccionado si no hay señal. */
  activeVideoId: string | null;
  startPlaylist: () => void;
  playTrack: (videoId: string) => void;
};

const AlbumPlayerContext = createContext<AlbumPlayerContextValue | null>(null);

/**
 * Estado compartido entre la fachada de «Full Album» y el Tracklist de un
 * álbum con playlist. Solo se monta en páginas con lista disponible.
 */
export function AlbumPlayerProvider({
  children,
  initialVideoId = null,
}: {
  children: ReactNode;
  initialVideoId?: string | null;
}) {
  const [playing, setPlaying] = useState(false);
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const [currentVideoId, setCurrentVideoId] = useState<string | null>(null);

  const startPlaylist = useCallback(() => {
    setPlaying(true);
    setCurrentVideoId(initialVideoId);
  }, [initialVideoId]);

  const playTrack = useCallback((videoId: string) => {
    setSelectedVideoId(videoId);
    setCurrentVideoId(videoId);
    setPlaying(true);
  }, []);

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (!isYouTubeWidgetOrigin(event.origin)) return;
      const videoId = youtubeWidgetVideoId(event.data);
      if (videoId) setCurrentVideoId(videoId);
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const activeVideoId = currentVideoId ?? selectedVideoId;

  const value = useMemo(
    () => ({
      playing,
      selectedVideoId,
      activeVideoId,
      startPlaylist,
      playTrack,
    }),
    [playing, selectedVideoId, activeVideoId, startPlaylist, playTrack],
  );

  return (
    <AlbumPlayerContext.Provider value={value}>
      {children}
    </AlbumPlayerContext.Provider>
  );
}

/** Devuelve `null` fuera del provider para no alterar otras páginas. */
export function useAlbumPlayer(): AlbumPlayerContextValue | null {
  return useContext(AlbumPlayerContext);
}
