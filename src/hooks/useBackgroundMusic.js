import { useCallback, useEffect, useRef } from "react";

const AUDIO_SRC = "/assets/sound.mp3";
const START_SECOND = 15; // Mulai & loop kembali ke detik ke-15
const END_SECOND = null; // Isi angka (misal 120) jika ingin loop sebelum lagu habis, atau null sampai akhir lagu

export function useBackgroundMusic() {
  const audioRef = useRef(null);

  useEffect(() => {
    const audio = new Audio(AUDIO_SRC);
    audio.preload = "auto";
    audio.loop = false; // Kita atur loop manual ke START_SECOND agar tidak kembali ke detik 0
    audioRef.current = audio;

    const handleLoadedMetadata = () => {
      // Pastikan posisi awal berada di detik ke-15 (selama durasi lagu > 15 detik)
      if (audio.duration > START_SECOND) {
        audio.currentTime = START_SECOND;
      }
    };

    const loopBackToStart = () => {
      const targetTime =
        audio.duration && audio.duration > START_SECOND ? START_SECOND : 0;
      audio.currentTime = targetTime;
      audio.play().catch(() => {});
    };

    const handleTimeUpdate = () => {
      if (END_SECOND && audio.currentTime >= END_SECOND) {
        loopBackToStart();
      }
    };

    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("ended", loopBackToStart);

    return () => {
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("ended", loopBackToStart);
      audio.pause();
      audioRef.current = null;
    };
  }, []);

  const startMusicFrom15 = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;

    try {
      // Tunggu metadata siap jika belum ter-load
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

      await audio.play();
    } catch (err) {
      console.warn("Gagal memutar backsound otomatis:", err);
    }
  }, []);

  return { startMusicFrom15 };
}