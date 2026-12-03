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