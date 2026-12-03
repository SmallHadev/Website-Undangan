import { useCallback, useEffect, useRef, useState } from "react";

const AUDIO_SRC = "/assets/sound.mp3";
const START_SECOND = 15; // Mulai & loop kembali ke detik ke-15
const END_SECOND = null; // Isi angka (misal 120) jika ingin loop sebelum lagu habis, atau null sampai akhir lagu

export function useBackgroundMusic() {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0); // 0 -> 1

  const updateProgress = useCallback((audio) => {
    if (!audio) return;
    const effectiveEnd =
      END_SECOND && audio.duration
        ? Math.min(END_SECOND, audio.duration)
        : audio.duration;

    if (!effectiveEnd || effectiveEnd <= START_SECOND) {
      setProgress(0);
      return;
    }

    const totalSpan = effectiveEnd - START_SECOND;
    const currentSpan = Math.max(0, audio.currentTime - START_SECOND);
    const ratio = Math.min(1, Math.max(0, currentSpan / totalSpan));
    setProgress(ratio);
  }, []);

  useEffect(() => {
    const audio = new Audio(AUDIO_SRC);
    audio.preload = "auto";
    audio.loop = false;
    audioRef.current = audio;

    const handleLoadedMetadata = () => {
      if (audio.duration > START_SECOND) {
        audio.currentTime = START_SECOND;
      }
      updateProgress(audio);
    };

    const loopBackToStart = () => {
      const targetTime =
        audio.duration && audio.duration > START_SECOND ? START_SECOND : 0;
      audio.currentTime = targetTime;
      setProgress(0);
      if (!audio.paused) {
        audio.play().catch(() => {});
      }
    };

    const handleTimeUpdate = () => {
      if (END_SECOND && audio.currentTime >= END_SECOND) {
        loopBackToStart();
        return;
      }
      updateProgress(audio);
    };

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("ended", loopBackToStart);
    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);

    return () => {
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("ended", loopBackToStart);
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
      audio.pause();
      audioRef.current = null;
    };
  }, [updateProgress]);

  const startMusicFrom15 = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;

    try {
      if (audio.readyState < 1) {
        await new Promise((resolve) => {
          const onReady = () => {
            audio.removeEventListener("loadedmetadata", onReady);
            resolve();
          };
          audio.addEventListener("loadedmetadata", onReady, { once: true });
        });
      }

      if (audio.duration && audio.duration <= START_SECOND) {
        audio.currentTime = 0;
      } else {
        audio.currentTime = START_SECOND;
      }

      updateProgress(audio);
      await audio.play();
      setIsPlaying(true);
    } catch (err) {
      console.warn("Gagal memutar backsound otomatis:", err);
    }
  }, [updateProgress]);

  const toggleMusic = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.paused) {
      audio.pause();
      setIsPlaying(false);
    } else {
      try {
        if (audio.readyState < 1) {
          await new Promise((resolve) => {
            const onReady = () => {
              audio.removeEventListener("loadedmetadata", onReady);
              resolve();
            };
            audio.addEventListener("loadedmetadata", onReady, { once: true });
          });
        }

        if (
          audio.duration > START_SECOND &&
          audio.currentTime < START_SECOND
        ) {
          audio.currentTime = START_SECOND;
        }

        updateProgress(audio);
        await audio.play();
        setIsPlaying(true);
      } catch (err) {
        console.warn("Gagal melanjutkan musik:", err);
      }
    }
  }, [updateProgress]);

  return { startMusicFrom15, toggleMusic, isPlaying, progress };
}