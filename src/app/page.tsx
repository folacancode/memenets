"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import * as htmlToImage from 'html-to-image';

import { cardsData } from "./cardsData";
import ThreeBackground from "./components/ThreeBackground";

const themes = {
  red: "bg-[#E6051B]", // Vibrant retro red
  blue: "bg-[#0D19F7]", // Vibrant retro blue matching screenshot
  black: "bg-[#111111]",
};

type ThemeKey = keyof typeof themes;

export default function Home() {
  const [theme, setTheme] = useState<ThemeKey>("blue");
  const [soundOn, setSoundOn] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isFading, setIsFading] = useState(false);
  const lastVisualTrigger = useRef(0);
  const ambientRef = useRef<{ ctx: AudioContext; gain: GainNode } | null>(null);

  const [audioInitialized, setAudioInitialized] = useState(false);

  // Initialize audio context on first interaction if sound is enabled
  useEffect(() => {
    const handleFirstInteraction = () => {
      if (soundOn && !audioInitialized) {
        setAudioInitialized(true);
      }
    };

    window.addEventListener('click', handleFirstInteraction, { once: true });
    window.addEventListener('keydown', handleFirstInteraction, { once: true });
    window.addEventListener('touchstart', handleFirstInteraction, { once: true });

    return () => {
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
    };
  }, [soundOn, audioInitialized]);

  // Oppenheimer-inspired ambient score — solo violin + string orchestra + synth
  useEffect(() => {
    if (soundOn && audioInitialized) {
      try {
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(0, ctx.currentTime);
        masterGain.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 5); // Slow cinematic fade-in
        masterGain.connect(ctx.destination);

        const nodes: OscillatorNode[] = [];

        // Helper: create a bowed string voice with vibrato + filtering
        const createStringVoice = (
          freq: number,
          vol: number,
          vibratoRate: number,
          vibratoDepth: number,
          filterFreq: number,
          filterQ: number,
          type: OscillatorType = 'sawtooth'
        ) => {
          const osc = ctx.createOscillator();
          const oscGain = ctx.createGain();
          const filter = ctx.createBiquadFilter();

          osc.type = type;
          osc.frequency.setValueAtTime(freq, ctx.currentTime);
          oscGain.gain.setValueAtTime(vol, ctx.currentTime);

          // Bandpass filter simulates the resonant body of a bowed string
          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(filterFreq, ctx.currentTime);
          filter.Q.setValueAtTime(filterQ, ctx.currentTime);

          osc.connect(filter);
          filter.connect(oscGain);
          oscGain.connect(masterGain);

          // Vibrato — critical for violin expressiveness
          const vibrato = ctx.createOscillator();
          const vibGain = ctx.createGain();
          vibrato.type = 'sine';
          vibrato.frequency.setValueAtTime(vibratoRate, ctx.currentTime);
          vibGain.gain.setValueAtTime(vibratoDepth, ctx.currentTime);
          vibrato.connect(vibGain);
          vibGain.connect(osc.frequency);
          vibrato.start();
          nodes.push(vibrato);

          // Slow intensity tremolo — the "neurotic" wavering
          const tremolo = ctx.createOscillator();
          const tremGain = ctx.createGain();
          tremolo.type = 'sine';
          tremolo.frequency.setValueAtTime(0.15 + Math.random() * 0.2, ctx.currentTime);
          tremGain.gain.setValueAtTime(vol * 0.3, ctx.currentTime);
          tremolo.connect(tremGain);
          tremGain.connect(oscGain.gain);
          tremolo.start();
          nodes.push(tremolo);

          osc.start();
          nodes.push(osc);
        };

        // === SOLO VIOLIN — high, expressive, prominent ===
        createStringVoice(659.25, 0.12, 5.5, 3.5, 2000, 2); // E5
        createStringVoice(622.25, 0.06, 5.2, 2.8, 1800, 2.5); // Eb5 — slight dissonance, tension

        // === SECOND VIOLIN — supporting, slightly lower ===
        createStringVoice(440, 0.08, 5.0, 2.5, 1500, 1.8); // A4
        createStringVoice(493.88, 0.05, 4.8, 2.0, 1400, 2); // B4

        // === VIOLA — mid-range warmth ===
        createStringVoice(261.63, 0.07, 4.5, 2.0, 900, 1.5); // C4
        createStringVoice(293.66, 0.05, 4.2, 1.8, 800, 1.5); // D4

        // === CELLO — deep emotional foundation ===
        createStringVoice(130.81, 0.09, 4.0, 1.5, 500, 1.2); // C3
        createStringVoice(110, 0.07, 3.8, 1.2, 400, 1.0); // A2

        // === SYNTH SUB PAD — deep, ominous undertone ===
        const subOsc = ctx.createOscillator();
        const subGain = ctx.createGain();
        const subFilter = ctx.createBiquadFilter();
        subOsc.type = 'sine';
        subOsc.frequency.setValueAtTime(55, ctx.currentTime); // A1 sub-bass
        subGain.gain.setValueAtTime(0.04, ctx.currentTime);
        subFilter.type = 'lowpass';
        subFilter.frequency.setValueAtTime(120, ctx.currentTime);
        subOsc.connect(subFilter);
        subFilter.connect(subGain);
        subGain.connect(masterGain);
        subOsc.start();
        nodes.push(subOsc);

        // Slow filter sweep on the sub for breathing movement
        const sweepLfo = ctx.createOscillator();
        const sweepGain = ctx.createGain();
        sweepLfo.type = 'sine';
        sweepLfo.frequency.setValueAtTime(0.03, ctx.currentTime);
        sweepGain.gain.setValueAtTime(40, ctx.currentTime);
        sweepLfo.connect(sweepGain);
        sweepGain.connect(subFilter.frequency);
        sweepLfo.start();
        nodes.push(sweepLfo);

        ambientRef.current = { ctx, gain: masterGain };

        return () => {
          masterGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 3);
          setTimeout(() => {
            nodes.forEach(n => { try { n.stop(); } catch { } });
            ctx.close();
          }, 3200);
          ambientRef.current = null;
        };
      } catch { }
    } else {
      if (ambientRef.current) {
        const { ctx, gain } = ambientRef.current;
        gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 2);
        setTimeout(() => ctx.close(), 2200);
        ambientRef.current = null;
      }
    }
  }, [soundOn, audioInitialized]);

  const playClick = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(400, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.025);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.025);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.025);
    } catch { }
  };

  const handleTransition = (indexUpdater: (prev: number) => number) => {
    // 1. Advance the deck immediately so holding the button skips sequentially perfectly.
    setCardIndex(indexUpdater);

    // 1b. Rapidly sequence physical haptics confirming the increment mechanically!
    playClick();

    // 2. ONLY sequence a visual physical cutover if one hasn't been fired recently.
    // This totally isolates rapid-fire key spamming from completely freezing the Tailwind visibility bounds!
    const now = Date.now();
    if (now - lastVisualTrigger.current < 200) {
      return;
    }
    lastVisualTrigger.current = now;

    // 3. Flash the fade bounds downwards.
    setIsFading(true);

    // 4. Release it cleanly at 150ms exactly as the initial default bounds were configured.
    setTimeout(() => {
      setIsFading(false);
    }, 150);
  };

  const handleDownload = async () => {
    if (!cardRef.current) return;
    setIsCapturing(true);

    const clone = cardRef.current.cloneNode(true) as HTMLDivElement;

    // Wrapper to protect clone positioning from layout quirks and viewport bounds trimming
    const wrapper = document.createElement('div');
    wrapper.style.position = 'fixed';
    wrapper.style.top = '0';
    wrapper.style.left = '0';
    wrapper.style.width = '100vw';
    wrapper.style.height = '100vh';
    wrapper.style.pointerEvents = 'none';
    wrapper.style.zIndex = '-9999'; // Tucked cleanly away behind the layout layer!

    // Restore raw sizing uninhibited by the physics engine bounds
    clone.style.transform = 'none';
    clone.style.position = 'relative';
    clone.style.width = `${cardRef.current.offsetWidth}px`;

    // Expand the scrolling body natively
    const scrollDiv = clone.querySelector('.overflow-y-auto') as HTMLDivElement;
    if (scrollDiv) {
      scrollDiv.style.overflow = 'visible';
      scrollDiv.classList.remove('fade-mask', 'pr-4');
    }

    const innerCard = clone.querySelector('.overflow-hidden') as HTMLDivElement;
    if (innerCard) {
      innerCard.classList.remove('overflow-hidden', 'h-full');
      // Set to auto temporarily so we can measure the unconstrained inner layout height natively
      innerCard.style.height = 'max-content';
    }

    const btn = clone.querySelector('button');
    if (btn) btn.innerHTML = `<span class="font-mono tracking-widest uppercase">>> ANT'S BOOK <<</span>`;

    wrapper.appendChild(clone);
    document.body.appendChild(wrapper);

    // Let the layout flow unconditionally into the DOM for measurement tracking
    await new Promise(r => requestAnimationFrame(r));

    // Explicit flex stretching override mapping directly to native coordinate sizes
    if (innerCard) {
      const targetSize = cardRef.current.offsetWidth;
      // Precisely hard-map the rigid pixel sizes to force html-to-image to stretch flex children bounds properly!
      const finalHeight = Math.max(innerCard.scrollHeight, targetSize);

      clone.style.height = `${finalHeight}px`;
      clone.style.minHeight = `${finalHeight}px`;

      innerCard.style.height = `${finalHeight}px`;
      innerCard.style.minHeight = `${finalHeight}px`;
    }

    // Wait exactly two animation frames to guarantee the forced dynamic heights flush fully before capturing pixels
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

    try {
      const dataUrl = await htmlToImage.toPng(clone, {
        pixelRatio: 4,
      });

      const link = document.createElement('a');
      link.download = `AntsBook-${currentCard.numberBg}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Failed to capture image', err);
    } finally {
      document.body.removeChild(wrapper);
      setIsCapturing(false);
    }
  };

  const cardRef = useRef<HTMLDivElement>(null);
  const physicsState = useRef({
    isDragging: false,
    startX: 0,
    startY: 0,
    currentX: 0,
    currentY: 0,
    cursorX: 0,
    cursorY: 0,
    targetX: 0,
    targetY: 0,
    rotation: 0,
  });

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    let rafId: number;

    const updatePhysics = () => {
      const s = physicsState.current;

      if (s.isDragging) {
        // Find 1:1 target based on mapped cursor offsets
        s.targetX = s.cursorX - s.startX;
        s.targetY = s.cursorY - s.startY;
      }

      // Constantly lerp toward target (0.12 creates a nice heavy drag constraint)
      s.currentX += (s.targetX - s.currentX) * 0.12;
      s.currentY += (s.targetY - s.currentY) * 0.12;

      // Add a dynamic weight-tilt depending on how much the card is lagging behind the cursor
      const targetRotation = s.isDragging ? (s.targetX - s.currentX) * 0.05 : 0;
      s.rotation += (targetRotation - s.rotation) * 0.15;

      el.style.transform = `translate3d(${s.currentX}px, ${s.currentY}px, 0) rotate(${s.rotation}deg)`;

      rafId = requestAnimationFrame(updatePhysics);
    };

    rafId = requestAnimationFrame(updatePhysics);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const onDragStart = (e: React.PointerEvent) => {
    // Only capture if not clicking a button
    if ((e.target as HTMLElement).closest('button')) return;

    const s = physicsState.current;
    s.isDragging = true;

    // Lock the delta between cursor and current transform exactly so it doesn't jump
    s.startX = e.clientX - s.currentX;
    s.startY = e.clientY - s.currentY;
    s.cursorX = e.clientX;
    s.cursorY = e.clientY;

    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onDragMove = (e: React.PointerEvent) => {
    if (physicsState.current.isDragging) {
      physicsState.current.cursorX = e.clientX;
      physicsState.current.cursorY = e.clientY;
    }
  };

  const onDragEnd = (e: React.PointerEvent) => {
    physicsState.current.isDragging = false;
    try { (e.target as HTMLElement).releasePointerCapture(e.pointerId); } catch (err) { }
  };

  const nextCard = () => {
    handleTransition((prev) => (prev + 1) % cardsData.length);
  };

  const prevCard = () => {
    handleTransition((prev) => (prev - 1 + cardsData.length) % cardsData.length);
  };

  const shuffleCard = () => {
    handleTransition((prev) => {
      let newIndex = Math.floor(Math.random() * cardsData.length);
      if (cardsData.length > 1 && newIndex === prev) {
        newIndex = (newIndex + 1) % cardsData.length;
      }
      return newIndex;
    });
  };

  const resetPosition = () => {
    playClick();
    physicsState.current.targetX = 0;
    physicsState.current.targetY = 0;
  };

  // Keyboard navigation mappings
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // If the user legally tab-focuses a button, allow native web behavior to execute on space instead of override
      if (document.activeElement?.tagName === 'BUTTON' && e.code === 'Space') return;

      if (e.code === 'Space') {
        e.preventDefault(); // Halt native window scrolling down
        shuffleCard();
      } else if (e.code === 'ArrowRight') {
        nextCard();
      } else if (e.code === 'ArrowLeft') {
        prevCard();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const currentCard = cardsData[cardIndex];

  return (
    <main className="relative flex flex-col h-screen w-full overflow-hidden bg-black selection:bg-[#f0f0f0] selection:text-black">
      {/* Absolute WebGL Runtime - Rendering ThreeJS Native Scene beneath UI Layer */}
      <ThreeBackground />

      {/* Header */}
      <header className="absolute top-0 left-0 w-full z-50 pointer-events-none">
        {/* Sound Toggle */}
        <button
          onClick={() => {
            const nextState = !soundOn;
            setSoundOn(nextState);
            playClick();
          }}
          className="absolute top-0 left-0 bg-[#f0f0f0] border-b-2 border-r-2 border-black p-[10px] w-[52px] sm:w-auto h-[52px] flex items-center justify-center uppercase text-sm sm:text-lg font-medium tracking-wide pointer-events-auto"
        >
          <span className="hidden sm:inline">[MUSIC: {soundOn ? "ON" : "OFF"}]</span>
          <span className="sm:hidden">
            {soundOn ? (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>
            )}
          </span>
        </button>

        {/* Title */}
        <button
          onClick={resetPosition}
          className="absolute top-0 left-1/2 -translate-x-1/2 bg-[#f0f0f0] border-b-2 border-x-2 border-black p-[10px] h-[52px] flex items-center justify-center uppercase text-sm sm:text-lg font-medium tracking-wide text-center whitespace-nowrap pointer-events-auto origin-top active:scale-[0.97]"
        >
          &gt;&gt; ANT'S BOOK &lt;&lt;
        </button>

        {/* Theme Swatches Array */}
        <div className="absolute top-0 right-0 flex border-b-2 border-l-2 border-black bg-black pointer-events-auto h-[52px]">

          {/* Mobile Single Loop */}
          <button
            onClick={() => {
              const themeKeys = Object.keys(themes) as ThemeKey[];
              const nextIndex = (themeKeys.indexOf(theme) + 1) % themeKeys.length;
              playClick();
              setTheme(themeKeys[nextIndex]);
            }}
            className={`w-[52px] h-full sm:hidden ${themes[theme]} flex items-center justify-center block`}
            aria-label="Cycle theme color"
          >
            <div className="w-3 h-3 bg-[#f0f0f0]" />
          </button>

          {/* Desktop Splitting */}
          <div className="hidden sm:flex h-full">
            {(Object.keys(themes) as ThemeKey[]).map((t) => (
              <button
                key={t}
                onClick={() => {
                  playClick();
                  setTheme(t);
                }}
                className={`w-14 h-full ${themes[t]} flex items-center justify-center`}
                aria-label={`Change theme to ${t}`}
              >
                {theme === t && <div className="w-4 h-4 bg-[#f0f0f0]" />}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="relative z-40 flex-1 flex items-center justify-center p-4">


        {/* Central Card Wrapper (Physics Container) */}
        {/* Note: NO TRANSITIONS on background color - matches brutalist/retro spec */}
        <div
          ref={cardRef}
          onPointerDown={onDragStart}
          onPointerMove={onDragMove}
          onPointerUp={onDragEnd}
          onPointerCancel={onDragEnd}
          className="touch-none pointer-events-auto select-none hover:cursor-grab active:cursor-grabbing shrink-0 w-[90vw] h-[420px] max-h-[70vh] sm:w-[min(62.5vh,90vw)] sm:h-[min(62.5vh,90vw)]"
        >
          <div
            className={`w-full h-full ${themes[theme]} text-[#f0f0f0] flex flex-col p-6 sm:p-8 font-[family-name:var(--font-geist)] relative overflow-hidden transition-all duration-150 ease-in-out ${isFading ? 'opacity-40 scale-95 blur-[1px] translate-y-2' : 'opacity-100 scale-100 blur-0 translate-y-0'}`}
            style={{
              boxShadow: '6px 8px 22px 0px rgba(0,0,0,0.10), 25px 31px 40px 0px rgba(0,0,0,0.09), 58px 70px 55px 0px rgba(0,0,0,0.05), 103px 124px 65px 0px rgba(0,0,0,0.01)'
            }}
          >

            {/* Faded Background Number */}
            <div className={`absolute inset-0 flex items-center justify-center pointer-events-none select-none text-[10rem] sm:text-[20rem] font-bold leading-none ${theme === 'black' ? 'opacity-[0.016]' : 'opacity-[0.055]'}`}>
              {currentCard.numberBg}
            </div>

            <div className="relative z-10 flex flex-col flex-1 h-full">
              {/* Card Header */}
              <div className="flex justify-between items-baseline border-b border-[#f0f0f0]/50 pb-2 mb-4 tracking-wide">
                <h2 className="text-[18px] leading-[28px] font-semibold">{currentCard.title}</h2>
              </div>

              {/* Scrollable Content inside Card */}
              <div
                className="flex-1 overflow-y-auto pr-4 fade-mask touch-auto select-text hover:cursor-auto"
                onPointerDown={(e) => e.stopPropagation()}
              >
                {currentCard.content}
              </div>

              {/* Bottom Button Fixed in Card */}
              <div className="pt-4 flex justify-center shrink-0 w-full relative z-20">
                <button
                  onClick={() => {
                    playClick();
                    handleDownload();
                  }}
                  disabled={isCapturing}
                  className="border-2 border-[#f0f0f0] rounded-full px-6 py-2 text-sm sm:text-base font-medium flex items-center gap-2 hover:bg-[#f0f0f0] hover:text-black transition-colors disabled:opacity-50"
                >
                  {isCapturing ? <span className="font-mono tracking-widest uppercase">{">> ANT'S BOOK <<"}</span> : "Share"}
                  {!isCapturing && (
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 18h4a7 7 0 0 0 7-7V7" />
                      <polyline points="11 12 16 7 21 12" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Unified Navigation Cluster (Bottom Center) */}
      <div className="absolute bottom-20 left-1/2 -translate-x-1/2 flex gap-4 z-50 pointer-events-none">
        <button
          onClick={prevCard}
          aria-label="Previous Card"
          className="w-12 h-12 bg-[#f0f0f0] border-2 border-black flex items-center justify-center active:scale-95 transition-transform pointer-events-auto text-black"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 14 4 9l5-5" />
            <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11" />
          </svg>
        </button>

        <button
          onClick={shuffleCard}
          aria-label="Shuffle Cards"
          className="w-12 h-12 bg-[#f0f0f0] border-2 border-black flex items-center justify-center active:scale-95 transition-transform pointer-events-auto text-black"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22" />
            <path d="m18 2 4 4-4 4" />
            <path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2" />
            <path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8" />
            <path d="m18 14 4 4-4 4" />
          </svg>
        </button>

        <button
          onClick={nextCard}
          aria-label="Next Card"
          className="w-12 h-12 bg-[#f0f0f0] border-2 border-black flex items-center justify-center active:scale-95 transition-transform pointer-events-auto text-black"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 14l5-5-5-5" />
            <path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5v0A5.5 5.5 0 0 0 9.5 20H13" />
          </svg>
        </button>
      </div>

      {/* Footer Marquee */}
      <footer className="relative z-50 w-full bg-[#f0f0f0] border-t-2 border-black p-[10px] overflow-hidden flex items-center shadow-[0_-4px_0_rgba(0,0,0,0.1)]">
        <div className="pause-on-hover w-full overflow-hidden flex">
          <div className="animate-marquee flex text-[18px] leading-[28px] font-medium w-max">
            {/* First Set */}
            <div className="flex shrink-0">
              {Array(4).fill(0).map((_, i) => (
                <div key={`first-${i}`} className="flex gap-4 pr-4 items-center whitespace-nowrap">
                  <span>&gt;&gt;</span>
                  <Link href="https://t.me/antsplays" target="_blank" rel="noopener noreferrer" className="hover:underline underline-offset-2">JOIN <span className="underline underline-offset-2">ANTS CAPITAL</span> ON TELEGRAM</Link>
                  <span>&lt;&lt;</span>
                  <span className="italic">NOT FINANCIAL ADVICE. DO YOUR OWN RESEARCH</span>
                  <span>&gt;&gt;</span>
                  <Link href="https://folarinwa.framer.website" target="_blank" rel="noopener noreferrer" className="hover:underline underline-offset-2">WEBSITE BY <span className="underline underline-offset-2">FOLARIN.PRO</span></Link>
                  <span>&lt;&lt;</span>
                  <span className="italic">HODL! HODL! HODL!</span>
                </div>
              ))}
            </div>
            {/* Duplicate Set for smooth infinite scroll */}
            <div className="flex shrink-0">
              {Array(4).fill(0).map((_, i) => (
                <div key={`second-${i}`} className="flex gap-4 pr-4 items-center whitespace-nowrap overflow-hidden">
                  <span>&gt;&gt;</span>
                  <Link href="https://t.me/antsplays" target="_blank" rel="noopener noreferrer" className="hover:underline underline-offset-2">JOIN <span className="underline underline-offset-2">ANTS CAPITAL</span> ON TELEGRAM</Link>
                  <span>&lt;&lt;</span>
                  <span className="italic">NOT FINANCIAL ADVICE. DO YOUR OWN RESEARCH</span>
                  <span>&gt;&gt;</span>
                  <Link href="https://folarinwa.framer.website" target="_blank" rel="noopener noreferrer" className="hover:underline underline-offset-2">WEBSITE BY <span className="underline underline-offset-2">FOLARIN.PRO</span></Link>
                  <span>&lt;&lt;</span>
                  <span className="italic">HODL! HODL! HODL!</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}
