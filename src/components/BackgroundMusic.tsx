import { useRef, useState } from "react";
import { Icon } from "@iconify/react";
import { useTranslations } from "@/i18n/useTranslations";
import { pauseOtherAudio } from "@/lib/pauseOtherAudio";

// "Lejos", con el audio en /public: sin el iframe de SoundCloud, que falla
// cuando el navegador bloquea las cookies de terceros. preload="none": nada se
// descarga hasta que alguien le da play.
const SRC = "/audio/lejos/lejos.mp3";

export default function BackgroundMusic() {
  const { t } = useTranslations();
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) audio.play().catch(() => setPlaying(false));
    else audio.pause();
  }

  return (
    <div className="fixed bottom-32 right-8 z-30">
      <audio
        ref={audioRef}
        src={SRC}
        preload="none"
        aria-label={t.player.label}
        onPlay={(e) => {
          pauseOtherAudio(e.currentTarget);
          setPlaying(true);
        }}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? t.player.pause : t.player.play}
        className="flex items-center gap-2 rounded-full border border-white/70 bg-black/40 px-4 py-2 text-sm text-white backdrop-blur transition duration-300 hover:bg-white hover:text-black"
      >
        <Icon icon={playing ? "mdi:pause" : "mdi:play"} className="text-lg" />
        {playing ? t.player.pause : t.player.play}
      </button>
    </div>
  );
}
