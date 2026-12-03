import { useEffect, useState } from "react";
import InvitationCover from "./components/InvitationCover";
import LoadingScreen from "./components/LoadingScreen";
import OpeningScene from "./components/OpeningScene";
import BackgroundTemplate from "./components/BackgroundTemplate";
import FloralCluster from "./components/sections/FloralCluster";
import CoupleSection from "./components/sections/CoupleSection";
import EventDetail from "./components/sections/EventDetail";
import LocationRsvpSection from "./components/sections/LocationRsvpSection";
import ThanksSection from "./components/sections/ThanksSection";
import MusicToggleButton from "./components/MusicToggleButton";
import { useBackgroundMusic } from "./hooks/useBackgroundMusic";
import "./App.css";

function App() {
  const [stage, setStage] = useState("cover");

  // 1. Panggil hook musik di sini
  const { startMusicFrom15, toggleMusic, isPlaying, progress } =
    useBackgroundMusic();

  const isOpeningMounted = stage === "loading" || stage === "opening";

  useEffect(() => {
    if (stage === "main") {
      window.scrollTo(0, 0);
      const openingEl = document.querySelector(".opening");
      if (openingEl) openingEl.scrollTop = 0;
    }
  }, [stage]);

  // 2. Jalankan musik mulai detik ke-15 saat tombol undangan ditekan
  const handleOpenInvitation = () => {
    startMusicFrom15();
    setStage("loading");
  };

  return (
    <main className="opening">
      {/* Tombol musik melayang (bisa digeser & klik ON/OFF + ring progress lagu) */}
      {stage !== "cover" && (
        <MusicToggleButton
          isPlaying={isPlaying}
          progress={progress}
          onToggle={toggleMusic}
        />
      )}

      {/* 1. Halaman Depan */}
      {stage === "cover" && (
        <InvitationCover onOpen={handleOpenInvitation} />
      )}

      {/* 2. Layar Loading Pertama */}
      {stage === "loading" && (
        <LoadingScreen onComplete={() => setStage("opening")} />
      )}

      {/* 3. Scene Opening (Otomatis ke loading-second setelah selesai) */}
      {isOpeningMounted && (
        <div
          className="opening-stage-wrap"
          style={{
            visibility: stage === "opening" ? "visible" : "hidden",
            pointerEvents: stage === "opening" ? "auto" : "none",
          }}
        >
          <OpeningScene
            isActive={stage === "opening"}
            onComplete={() => setStage("loading-second")}
          />
        </div>
      )}

      {/* 4. Layar Loading Kedua (Durasi sama seperti loading pertama) */}
      {stage === "loading-second" && (
        <LoadingScreen onComplete={() => setStage("main")} />
      )}

      {/* 5. Alur Section Utama */}
      {stage === "main" && (
        <div className="sections-flow">
          {/* Section Couple dengan BackgroundTemplate */}
          <BackgroundTemplate>
            <CoupleSection />
          </BackgroundTemplate>

          {/* Bunga Perbatasan Atas di Antara CoupleSection & EventDetail */}
          <div className="section-bridge-wrap bridge-couple-event">
            <FloralCluster variant="top" />
          </div>

          {/* Section EventDetail Mandiri */}
          <EventDetail />

          {/* Bunga Perbatasan Bawah di Antara EventDetail & GiftSection */}
          <div className="section-bridge-wrap bridge-event-gift">
            <FloralCluster variant="bottom" />
          </div>

          {/* Section Gift */}
          <LocationRsvpSection />

          <ThanksSection />
        </div>
      )}
    </main>
  );
}

export default App;