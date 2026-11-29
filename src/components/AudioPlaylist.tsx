import { useEffect, useRef, useState } from "react";
import { Icon } from "@iconify/react";
import { useTranslations } from "@/i18n/useTranslations";
import { pauseOtherAudio } from "@/lib/pauseOtherAudio";

interface PlaylistTrack {
  title: string;
  audio: string;
  durationSeconds?: number;
}

interface AudioPlaylistProps {
  tracks: PlaylistTrack[];
}

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

// Reproductor propio: el audio vive en /public, así que no depende de cookies
// de terceros (el de Bandcamp falla en iPhone con cookies bloqueadas y en el
// navegador de Instagram). preload="none": nada se descarga hasta darle play.
export default function AudioPlaylist({ tracks }: AudioPlaylistProps) {
  const { t } = useTranslations();
  const audioRef = useRef<HTMLAudioElement>(null);
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(tracks[0]?.durationSeconds ?? 0);

  const track = tracks[current];

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTime = () => setTime(audio.currentTime);
    const onMeta = () => setDuration(audio.duration);
    const onPlay = () => {
      pauseOtherAudio(audio);
      setPlaying(true);
    };
    const onPause = () => setPlaying(false);
    const onEnded = () => {
      if (current < tracks.length - 1) select(current + 1);
      else setPlaying(false);
    };
    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);
    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnded);
    };
  });

  function play(audio: HTMLAudioElement) {
    audio.play().catch(() => setPlaying(false));
  }

  function select(index: number) {
    const audio = audioRef.current;
    if (!audio) return;
    if (index === current && audio.getAttribute("src")) {
      if (audio.paused) play(audio);
      else audio.pause();
      return;
    }
    setCurrent(index);
    setTime(0);
    setDuration(tracks[index].durationSeconds ?? 0);
    audio.src = tracks[index].audio;
    play(audio);
  }

  function toggle() {
    select(current);
  }

  function seek(value: number) {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = value;
    setTime(value);
  }

  if (!track) return null;

  return (
    <div className="w-full max-w-[34rem] rounded-lg border border-white/15 bg-white/[0.03] p-4">
      {/* El src se pone a mano en select(): si React lo cambiara al re-renderizar, interrumpiría el play(). */}
      <audio ref={audioRef} preload="none" />

      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={toggle}
          aria-label={`${playing ? t.release.pauseTrack : t.release.playTrack}: ${track.title}`}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/70 transition duration-300 hover:bg-white hover:text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          <Icon
            icon={playing ? "mdi:pause" : "mdi:play"}
            className="text-2xl"
            aria-hidden="true"
          />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold">{track.title}</p>
          <div className="mt-2 flex items-center gap-3 text-xs tabular-nums opacity-70">
            <span>{formatTime(time)}</span>
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={1}
              value={Math.min(time, duration || 0)}
              onChange={(e) => seek(Number(e.target.value))}
              aria-label={t.release.seek}
              className="h-1 flex-1 cursor-pointer accent-white"
            />
            <span>{formatTime(duration)}</span>
          </div>
        </div>
      </div>

      {tracks.length > 1 && (
        <ol className="mt-4 flex flex-col border-t border-white/10 pt-2">
          {tracks.map((item, i) => {
            const active = i === current;
            return (
              <li key={item.audio}>
                <button
                  type="button"
                  onClick={() => select(i)}
                  aria-current={active ? "true" : undefined}
                  className={`flex w-full items-center gap-3 rounded px-2 py-2 text-left text-sm transition hover:bg-white/10 ${
                    active ? "opacity-100" : "opacity-60"
                  }`}
                >
                  <span className="w-5 text-xs tabular-nums opacity-60">
                    {active && playing ? (
                      <Icon icon="mdi:volume-high" aria-hidden="true" />
                    ) : (
                      String(i + 1).padStart(2, "0")
                    )}
                  </span>
                  <span className="flex-1 truncate">{item.title}</span>
                  {item.durationSeconds && (
                    <span className="text-xs tabular-nums opacity-60">
                      {formatTime(item.durationSeconds)}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
