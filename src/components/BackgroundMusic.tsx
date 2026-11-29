import { useRef, useState } from "react";
import { Icon } from "@iconify/react";
import { useTranslations } from "@/i18n/useTranslations";
import { pauseOtherAudio } from "@/lib/pauseOtherAudio";
import { releases } from "@/data/releases";

// Música de fondo: toda la música con audio propio (public/audio), de la más
// nueva a la más vieja. La cola sale sola de releases.ts ordenada por año (a
// igual año, el orden del array), así que una canción nueva entra sola al
// principio. Sencillo = su `audio`; disco = cada pista con `audio`
// (o solo las de `backgroundTracks`, si el disco lo pone). Lo que no
// tiene audio propio (Jueves, en SoundCloud) no entra.
type QueueItem = { title: string; src: string };

const QUEUE: QueueItem[] = [...releases]
  .sort((a, b) => (b.year ?? 0) - (a.year ?? 0))
  .flatMap((release) => {
    if (release.audio) return [{ title: release.title, src: release.audio }];
    return (release.tracks ?? []).flatMap((track, i) =>
      track.audio &&
      (!release.backgroundTracks || release.backgroundTracks.includes(i + 1))
        ? [{ title: track.title, src: track.audio }]
        : [],
    );
  });

export default function BackgroundMusic() {
  const { t } = useTranslations();
  const audioRef = useRef<HTMLAudioElement>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  // El src se pone a mano: si React lo cambiara al re-renderizar, cortaría el
  // play(). preload="none" y sin src de entrada: nada se descarga hasta el play.
  function playAt(i: number) {
    const audio = audioRef.current;
    if (!audio) return;
    audio.src = QUEUE[i].src;
    setIndex(i);
    audio.play().catch(() => setPlaying(false));
  }

  function toggle() {
    const audio = audioRef.current;
    if (!audio || QUEUE.length === 0) return;
    if (!audio.getAttribute("src")) playAt(index);
    else if (audio.paused) audio.play().catch(() => setPlaying(false));
    else audio.pause();
  }

  // Al terminar una canción pasa a la siguiente; tras la última, para y vuelve
  // al principio.
  function next() {
    if (index + 1 < QUEUE.length) {
      playAt(index + 1);
    } else {
      audioRef.current?.removeAttribute("src");
      setIndex(0);
      setPlaying(false);
    }
  }

  if (QUEUE.length === 0) return null;
  const label = playing ? t.player.pause : t.player.play;

  return (
    <div className="fixed bottom-32 right-8 z-30">
      <audio
        ref={audioRef}
        preload="none"
        aria-label={t.player.label}
        onPlay={(e) => {
          pauseOtherAudio(e.currentTarget);
          setPlaying(true);
        }}
        onPause={() => setPlaying(false)}
        onEnded={next}
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? `${label}: ${QUEUE[index].title}` : label}
        className="flex max-w-[16rem] items-center gap-2 rounded-full border border-white/70 bg-black/40 px-4 py-2 text-sm text-white backdrop-blur transition duration-300 hover:bg-white hover:text-black"
      >
        <Icon icon={playing ? "mdi:pause" : "mdi:play"} className="shrink-0 text-lg" />
        {playing ? (
          <span className="truncate" aria-hidden="true">
            {QUEUE[index].title}
          </span>
        ) : (
          label
        )}
      </button>
    </div>
  );
}
