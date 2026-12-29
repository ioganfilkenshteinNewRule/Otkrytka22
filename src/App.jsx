import React, { useEffect, useRef, useState } from 'react';
import FireworksCanvas from './components/FireworksCanvas.jsx';
import './App.css';

// Jingle Bells melody (frequencies in Hz, 0 = rest)
const MELODY = [
  659, 659, 659, 0,
  659, 659, 659, 0,
  659, 784, 523, 587, 659, 0,
  698, 698, 698, 698,
  698, 659, 659, 659,
  659, 587, 587, 659, 587, 0, 784, 0,
];

function playMusicBoxNote(ctx, freq) {
  if (!freq || !ctx) return;
  const now = ctx.currentTime;

  // Warm triangle fundamental
  const mainOsc = ctx.createOscillator();
  const mainGain = ctx.createGain();
  mainOsc.type = 'triangle';
  mainOsc.frequency.setValueAtTime(freq, now);

  // Soft music-box chime overtone (octave higher)
  const overOsc = ctx.createOscillator();
  const overGain = ctx.createGain();
  overOsc.type = 'sine';
  overOsc.frequency.setValueAtTime(freq * 2, now);

  mainGain.gain.setValueAtTime(0.0001, now);
  mainGain.gain.exponentialRampToValueAtTime(0.08, now + 0.015);
  mainGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.29);

  overGain.gain.setValueAtTime(0.0001, now);
  overGain.gain.exponentialRampToValueAtTime(0.022, now + 0.01);
  overGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

  mainOsc.connect(mainGain);
  overOsc.connect(overGain);
  mainGain.connect(ctx.destination);
  overGain.connect(ctx.destination);

  mainOsc.start(now);
  overOsc.start(now);
  mainOsc.stop(now + 0.31);
  overOsc.stop(now + 0.18);
}

export default function App() {
  const fxRef = useRef(null);
  const audioCtxRef = useRef(null);
  const timerRef = useRef(null);
  const noteIdxRef = useRef(0);
  const [musicOn, setMusicOn] = useState(false);

  const stopMusic = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setMusicOn(false);
  };

  const toggleMusic = async () => {
    if (musicOn) {
      stopMusic();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    await audioCtxRef.current.resume();
    setMusicOn(true);
    playMusicBoxNote(audioCtxRef.current, MELODY[noteIdxRef.current++ % MELODY.length]);
    timerRef.current = window.setInterval(() => {
      playMusicBoxNote(audioCtxRef.current, MELODY[noteIdxRef.current++ % MELODY.length]);
    }, 240);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const handleBackgroundClick = (e) => {
    if (e.target.closest('.card')) return;
    fxRef.current?.burst(e.clientX, e.clientY, 68);
  };

  const handleDogClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    fxRef.current?.sparkle(rect.left + rect.width / 2, rect.top + rect.height * 0.42);
    fxRef.current?.burst(
      window.innerWidth * (0.2 + Math.random() * 0.6),
      window.innerHeight * (0.14 + Math.random() * 0.24),
      56
    );
  };

  const handleFireworkClick = () => {
    const x = window.innerWidth * (0.18 + Math.random() * 0.64);
    const y = window.innerHeight * (0.12 + Math.random() * 0.34);
    fxRef.current?.burst(x, y, 78);
  };

  return (
    <div className="page" onClick={handleBackgroundClick}>
      <div className="stars" aria-hidden="true" />
      <FireworksCanvas ref={fxRef} />

      <main className="card">
        <header className="card-header">
          <div className="kicker">✦ маленькое новогоднее послание ✦</div>
          <h1>Хороших смен тебе</h1>
        </header>

        <section className="scene" aria-label="Танцующая собачка в медицинском халате">
          <div className="scene-glow" aria-hidden="true" />

          {/* Clean SVG crescent moon without background-color seam */}
          <svg
            className="moon"
            viewBox="0 0 64 64"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M44.5 41.2A21 21 0 0 1 22.8 11.4a21.5 21.5 0 1 0 28.4 28.4 20.8 20.8 0 0 1-6.7 1.4Z"
              fill="#ffeab5"
            />
          </svg>

          <div className={`note ${musicOn ? 'is-playing' : ''}`} aria-hidden="true">
            ✦ ♪ ✧
          </div>
          <div className="ground" aria-hidden="true" />

          <button
            type="button"
            className="dog-wrap"
            onClick={handleDogClick}
            title="Нажми на собачку!"
            aria-label="Нажми на танцующую собачку для салюта"
          >
            <img
              className="dog"
              src="./dog-dance.gif"
              alt="Танцующая пиксельная чихуахуа в медицинском халате"
              width={384}
              height={512}
            />
          </button>

          <div className="hint" aria-hidden="true">
            нажми на собачку или небо для салюта ✨
          </div>
        </section>

        <div className="controls-area">
          <div className="controls">
            <button
              type="button"
              className={`btn ${musicOn ? 'is-active' : ''}`}
              onClick={toggleMusic}
              aria-pressed={musicOn}
            >
              {musicOn ? '♫ Выключить музыку' : '♫ Включить музыку'}
            </button>
            <button
              type="button"
              className="btn alt"
              onClick={handleFireworkClick}
            >
              ✧ Ещё фейерверк!
            </button>
          </div>
          <footer className="footer">
            Пусть смены будут спокойными, коллеги — добрыми,
            <br />
            а каждый день приносит повод улыбнуться.
          </footer>
        </div>
      </main>
    </div>
  );
}
