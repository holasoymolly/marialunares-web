// Solo suena un reproductor a la vez: al arrancar uno se pausan los demás
// <audio> de la página (el de fondo y el de la canción).
export function pauseOtherAudio(current: HTMLAudioElement) {
  document.querySelectorAll("audio").forEach((audio) => {
    if (audio !== current && !audio.paused) audio.pause();
  });
}
