import { useCallback, useEffect, useRef, useState } from "react";

const AUDIO_SRC = "/assets/sound.mp3";
const START_SECOND = 15; // Mulai & loop kembali ke detik ke-15
const END_SECOND = null; // Isi angka (misal 120) jika ingin loop sebelum lagu habis, atau null sampai akhir lagu

export function useBackgroundMusic() {
  const audioRef = useRef(null);
  const listenersRef = useRef(new Set());
  const [isPlaying, setIsPlaying] = useState(false);

  const getRatio = useCallback((audio) => {
    if (!audio) return 0;
    const effectiveEnd =
      END_SECOND && audio.duration
        ? Math.min(END_SECOND, audio.duration)
        : audio.duration;

    if (!effectiveEnd || effectiveEnd <= START_SECOND) return 0;

    const totalSpan = effectiveEnd - START_SECOND;
    const currentSpan = Math.max(0, audio.currentTime - START_SECOND);
    return Math.min(1, Math.max(0, currentSpan / totalSpan));
  }, []);

  const notifyProgress = useCallback(
    (audio) => {
      const ratio = getRatio(audio);
      listenersRef.current.forEach((fn) => fn(ratio));
    },
    [getRatio]
  );

  const subscribeProgress = useCallback((fn) => {
    listenersRef.current.add(fn);
    if (audioRef.current) {
      fn(getRatio(audioRef.current));
    }
    return () => {
      listenersRef.current.delete(fn);
    };
  }, [getRatio]);

  useEffect(() => {
    const audio = new Audio(AUDIO_SRC);
    audio.preload = "auto";
    audio.loop = false;
    audioRef.current = audio;

    const applyStartTime = () => {
      if (audio.duration && audio.duration > START_SECOND) {
        try {
          audio.currentTime = START_SECOND;
        } catch {
          // Abaikan jika belum bisa seek
        }
      }
      notifyProgress(audio);
    };

    const loopBackToStart = () => {
      if (audio.duration && audio.duration > START_SECOND) {
        audio.currentTime = START_SECOND;
      } else {
        audio.currentTime = 0;
      }
      notifyProgress(audio);
      if (!audio.paused) {
        audio.play().catch(() => {});
      }
    };

    const handleTimeUpdate = () => {
      if (END_SECOND && audio.currentTime >= END_SECOND) {
        loopBackToStart();
        return;
      }
      notifyProgress(audio);
    };

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    audio.addEventListener("loadedmetadata", applyStartTime);
    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("ended", loopBackToStart);
    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);

    return () => {
      audio.removeEventListener("loadedmetadata", applyStartTime);
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("ended", loopBackToStart);
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
      audio.pause();
      audioRef.current = null;
    };
  }, [notifyProgress]);

  const startMusicFrom15 = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const playNow = () => {
      if (audio.duration && audio.duration > START_SECOND) {
        audio.currentTime = START_SECOND;
      }
      notifyProgress(audio);
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch((err) => {
          console.warn("Gagal memutar backsound:", err);
        });
    };

    if (audio.readyState >= 1) {
      playNow();
    } else {
      audio.addEventListener("loadedmetadata", playNow, { once: true });
      audio.load();
    }
  }, [notifyProgress]);

  const toggleMusic = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.paused) {
      audio.pause();
      setIsPlaying(false);
    } else {
      if (
        audio.duration &&
        audio.duration > START_SECOND &&
        audio.currentTime < START_SECOND
      ) {
        audio.currentTime = START_SECOND;
      }
      notifyProgress(audio);
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch((err) => {
          console.warn("Gagal melanjutkan musik:", err);
        });
    }
  }, [notifyProgress]);

  return { startMusicFrom15, toggleMusic, subscribeProgress, isPlaying };
}