import { useCallback, useEffect, useRef, useState } from "react";
import { MusicIcon, MusicOffIcon } from "./Icons";
import { usePage } from "./PageContext";

const STORAGE_KEY = "fig:music";
const TARGET_VOLUME = 0.3;
const FADE_MS = 1200;

function readPref(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "on";
  } catch {
    return false;
  }
}

function writePref(on: boolean) {
  try {
    window.localStorage.setItem(STORAGE_KEY, on ? "on" : "off");
  } catch {
    // Safari private mode, bị chặn cookie… bỏ qua.
  }
}

/** Thay đổi âm lượng mượt trong `ms` mili giây. */
function fade(audio: HTMLAudioElement, to: number, ms: number, done?: () => void): () => void {
  const from = audio.volume;
  const start = performance.now();
  let frame = 0;
  const step = (now: number) => {
    const p = Math.min(1, (now - start) / ms);
    audio.volume = from + (to - from) * p;
    if (p < 1) frame = requestAnimationFrame(step);
    else done?.();
  };
  frame = requestAnimationFrame(step);
  return () => cancelAnimationFrame(frame);
}

/**
 * Nhạc nền không lời. Mặc định tắt; chỉ phát sau thao tác của người dùng.
 * Nếu lần trước người dùng đã bật, nhạc sẽ phát ở lần chạm/bấm phím đầu tiên.
 * Không có file nhạc (hoặc file không phát được) thì ẩn nút.
 */
export function MusicToggle() {
  const { cafe, ui } = usePage();
  const url = cafe.musicUrl;
  // Lúc build đã bỏ musicUrl nếu chưa có file (xem app/loader.ts); file lỗi khi phát cũng ẩn nút.
  const [available, setAvailable] = useState(Boolean(url));
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cancelFade = useRef<() => void>(() => {});

  const play = useCallback(() => {
    if (!url) return;
    let audio = audioRef.current;
    if (!audio) {
      audio = new Audio(url);
      audio.loop = true;
      audio.preload = "auto";
      audio.addEventListener("error", () => {
        setAvailable(false);
        setPlaying(false);
      });
      audioRef.current = audio;
    }
    cancelFade.current();
    audio.volume = 0;
    const a = audio;
    a.play()
      .then(() => {
        setPlaying(true);
        cancelFade.current = fade(a, TARGET_VOLUME, FADE_MS);
      })
      .catch(() => setPlaying(false));
  }, [url]);

  const pause = useCallback(() => {
    const audio = audioRef.current;
    setPlaying(false);
    if (!audio) return;
    cancelFade.current();
    cancelFade.current = fade(audio, 0, FADE_MS / 2, () => audio.pause());
  }, []);

  // Nhớ lựa chọn: đã bật lần trước → phát ở thao tác đầu tiên (trình duyệt chặn tự phát).
  useEffect(() => {
    if (!available || !readPref()) return;
    const start = () => {
      if (!audioRef.current || audioRef.current.paused) play();
    };
    const opts = { once: true, capture: true } as const;
    window.addEventListener("pointerdown", start, opts);
    window.addEventListener("keydown", start, opts);
    return () => {
      window.removeEventListener("pointerdown", start, opts);
      window.removeEventListener("keydown", start, opts);
    };
  }, [available, play]);

  useEffect(
    () => () => {
      cancelFade.current();
      audioRef.current?.pause();
    },
    [],
  );

  if (!url || !available) return null;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        const next = !playing;
        writePref(next);
        if (next) play();
        else pause();
      }}
      aria-pressed={playing}
      aria-label={playing ? ui.music.pause : ui.music.play}
      title={playing ? ui.music.pause : ui.music.play}
      className="flex size-10 items-center justify-center rounded-pill border border-current/30 transition-colors duration-[var(--m-ui)] hover:bg-current/10"
    >
      {playing ? <MusicIcon /> : <MusicOffIcon />}
    </button>
  );
}
