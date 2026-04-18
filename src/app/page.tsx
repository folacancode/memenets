"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import * as htmlToImage from 'html-to-image';
import { WebHaptics } from "web-haptics";
import { cardsData } from "./cardsData";

const themes = {
  red: "bg-[#FA1A30]", // Vibrant retro red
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
  const hapticsRef = useRef<any>(null);

  useEffect(() => {
    // Only initialize hardware binding on the client side
    hapticsRef.current = new WebHaptics();
  }, []);

  const triggerHaptic = () => {
    // Only fire hardware vibration if the globally mapped sound hook is active!
    if (soundOn) {
      // 1. Fire Physical Motor
      if (hapticsRef.current) {
        hapticsRef.current.trigger([{ duration: 10 }], { intensity: 1 });
      }
      
      // 2. Synthesize Audible Mechanical Sound natively
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContextClass) {
          const ctx = new AudioContextClass();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          
          osc.connect(gain);
          gain.connect(ctx.destination);
          
          // Rigid, low-frequency mechanical snap sound calculation
          osc.type = 'square';
          osc.frequency.setValueAtTime(100, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.04);
          
          gain.gain.setValueAtTime(0.15, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.04);
          
          osc.start(ctx.currentTime);
          osc.stop(ctx.currentTime + 0.04);
        }
      } catch (err) {
        // Ignore audio errors (e.g. strict browser auto-play blocks)
      }
    }
  };

  const handleTransition = (indexUpdater: (prev: number) => number) => {
    // 1. Advance the deck immediately so holding the button skips sequentially perfectly.
    setCardIndex(indexUpdater);
    
    // 1b. Rapidly sequence physical haptics confirming the increment mechanically!
    triggerHaptic();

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
    if (btn) btn.innerHTML = `<span class="font-mono tracking-widest uppercase">>> ANT'S LAWS <<</span>`;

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
      link.download = `AntsLaw-${currentCard.numberBg}.png`;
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
    triggerHaptic();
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
    <main className="relative flex flex-col h-screen w-full overflow-hidden sky-gradient selection:bg-white selection:text-black">
      {/* Distant Birds Layer */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-[30%] left-[-10%] cloud-anim text-black font-bold text-xs">v</div>
        <div className="absolute top-[20%] left-[-20%] cloud-anim-fast text-black font-bold text-xs" style={{ animationDelay: "5s" }}>v</div>
        <div className="absolute top-[40%] left-[-30%] cloud-anim-slow text-black font-bold text-xs">v <span className="relative -top-2 left-1">v</span></div>
        <div className="absolute top-[25%] left-[-50%] cloud-anim text-black font-bold text-xs" style={{ animationDelay: "12s" }}>v</div>
      </div>

      {/* Ground Layer (Grass) */}
      <div
        className="absolute bottom-6 w-full h-[30vh] z-10"
        style={{
          backgroundImage: `url('/grass.png')`,
          backgroundSize: '150px auto',
          backgroundRepeat: 'repeat-x',
          backgroundPosition: 'bottom',
          imageRendering: 'pixelated', // Web 1.0 feel
        }}
      ></div>

      {/* Header */}
      <header className="absolute top-0 left-0 w-full z-50 pointer-events-none">
        {/* Sound Toggle */}
        <button
          onClick={() => {
            const nextState = !soundOn;
            setSoundOn(nextState);
            // Fire confirmation feedback when strictly toggling it on
            if (nextState && hapticsRef.current) {
              hapticsRef.current.trigger([{ duration: 10 }], { intensity: 1 });
            }
          }}
          className="absolute top-0 left-0 bg-white border-b-2 border-r-2 border-black p-[10px] w-[52px] sm:w-auto h-[52px] flex items-center justify-center uppercase text-sm sm:text-lg font-medium tracking-wide pointer-events-auto"
        >
          <span className="hidden sm:inline">[SOUND: {soundOn ? "ON" : "OFF"}]</span>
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
          className="absolute top-0 left-1/2 -translate-x-1/2 bg-white border-b-2 border-x-2 border-black p-[10px] h-[52px] flex items-center justify-center uppercase text-sm sm:text-lg font-medium tracking-wide text-center whitespace-nowrap pointer-events-auto origin-top active:scale-[0.97]"
        >
          &gt;&gt; ANT'S LAWS &lt;&lt;
        </button>

        {/* Theme Swatches Array */}
        <div className="absolute top-0 right-0 flex border-b-2 border-l-2 border-black bg-black pointer-events-auto h-[52px]">
          
          {/* Mobile Single Loop */}
          <button
            onClick={() => {
              const themeKeys = Object.keys(themes) as ThemeKey[];
              const nextIndex = (themeKeys.indexOf(theme) + 1) % themeKeys.length;
              triggerHaptic();
              setTheme(themeKeys[nextIndex]);
            }}
            className={`w-[52px] h-full sm:hidden ${themes[theme]} flex items-center justify-center block`}
            aria-label="Cycle theme color"
          >
            <div className="w-3 h-3 bg-white" />
          </button>

          {/* Desktop Splitting */}
          <div className="hidden sm:flex h-full">
            {(Object.keys(themes) as ThemeKey[]).map((t) => (
              <button
                key={t}
                onClick={() => {
                  triggerHaptic();
                  setTheme(t);
                }}
                className={`w-14 h-full ${themes[t]} flex items-center justify-center`}
                aria-label={`Change theme to ${t}`}
              >
                {theme === t && <div className="w-4 h-4 bg-white" />}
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
          className="touch-none pointer-events-auto select-none hover:cursor-grab active:cursor-grabbing shrink-0 w-[90vw] h-[480px] max-h-[70vh] sm:w-[min(62.5vh,90vw)] sm:h-[min(62.5vh,90vw)]"
        >
          <div
            className={`w-full h-full ${themes[theme]} text-white flex flex-col p-6 sm:p-8 font-[family-name:var(--font-geist)] relative overflow-hidden transition-all duration-150 ease-in-out ${isFading ? 'opacity-40 scale-95 blur-[1px] translate-y-2' : 'opacity-100 scale-100 blur-0 translate-y-0'}`}
            style={{
              boxShadow: '6px 8px 22px 0px rgba(0,0,0,0.10), 25px 31px 40px 0px rgba(0,0,0,0.09), 58px 70px 55px 0px rgba(0,0,0,0.05), 103px 124px 65px 0px rgba(0,0,0,0.01)'
            }}
          >

            {/* Faded Background Number */}
            <div className={`absolute inset-0 flex items-center justify-center pointer-events-none select-none text-[20rem] font-bold leading-none tracking-tighter ${theme === 'black' ? 'opacity-[0.015]' : 'opacity-[0.025]'}`}>
              {currentCard.numberBg}
            </div>

            <div className="relative z-10 flex flex-col flex-1 h-full">
              {/* Card Header */}
              <div className="flex justify-between items-baseline border-b border-white/50 pb-2 mb-4 tracking-wide">
                <h2 className="text-[18px] leading-[28px] font-semibold">{currentCard.title}</h2>
                <span className="text-[18px] leading-[28px] font-bold">{currentCard.number}</span>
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
                    triggerHaptic();
                    handleDownload();
                  }}
                  disabled={isCapturing}
                  className="border-2 border-white rounded-full px-6 py-2 text-sm sm:text-base font-medium flex items-center gap-2 hover:bg-white hover:text-black transition-colors disabled:opacity-50"
                >
                  {isCapturing ? <span className="font-mono tracking-widest uppercase">{">> ANT'S LAWS <<"}</span> : "Spread The Law"}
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
          className="w-12 h-12 bg-white border-2 border-black flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-[2px] active:translate-x-[2px] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[2px] hover:translate-x-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all pointer-events-auto text-black"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 14 4 9l5-5" />
            <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11" />
          </svg>
        </button>

        <button
          onClick={shuffleCard}
          aria-label="Shuffle Cards"
          className="w-12 h-12 bg-white border-2 border-black flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-[2px] active:translate-x-[2px] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[2px] hover:translate-x-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all pointer-events-auto text-black"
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
          className="w-12 h-12 bg-white border-2 border-black flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-[2px] active:translate-x-[2px] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[2px] hover:translate-x-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all pointer-events-auto text-black"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 14l5-5-5-5" />
            <path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5v0A5.5 5.5 0 0 0 9.5 20H13" />
          </svg>
        </button>
      </div>

      {/* Footer Marquee */}
      <footer className="relative z-50 w-full bg-white border-t-2 border-black p-[10px] overflow-hidden flex items-center shadow-[0_-4px_0_rgba(0,0,0,0.1)]">
        <div className="pause-on-hover w-full overflow-hidden flex">
          <div className="animate-marquee flex text-[18px] leading-[28px] font-medium w-max">
            {/* First Set */}
            <div className="flex shrink-0">
              {Array(4).fill(0).map((_, i) => (
                <div key={`first-${i}`} className="flex gap-4 pr-4 items-center whitespace-nowrap">
                  <span>&gt;&gt;</span>
                  <Link href="https://t.me/AntsJournal" target="_blank" rel="noopener noreferrer" className="hover:underline underline-offset-2">JOIN <span className="underline underline-offset-2">ANT'S JOURNAL</span> ON TELEGRAM</Link>
                  <span>&lt;&lt;</span>
                  <span className="italic">LET THESE LAWS GUIDE YOU INTO THE ARENA</span>
                  <span>&gt;&gt;</span>
                  <Link href="https://x.com/antsmaxxing" target="_blank" rel="noopener noreferrer" className="hover:underline underline-offset-2">FOLLOW <span className="underline underline-offset-2">ANTS</span> ON X</Link>
                  <span>&lt;&lt;</span>
                  <span className="italic">STAY (HYPER)LIQUID</span>
                  <span>&gt;&gt;</span>
                  <Link href="https://folarin.pro" target="_blank" rel="noopener noreferrer" className="hover:underline underline-offset-2">WEBSITE BY <span className="underline underline-offset-2">FOLARIN.PRO</span></Link>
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
                  <Link href="https://t.me/AntsJournal" target="_blank" rel="noopener noreferrer" className="hover:underline underline-offset-2">JOIN <span className="underline underline-offset-2">ANT'S JOURNAL</span> ON TELEGRAM</Link>
                  <span>&lt;&lt;</span>
                  <span className="italic">LET THESE LAWS GUIDE YOU INTO THE ARENA</span>
                  <span>&gt;&gt;</span>
                  <Link href="https://x.com/antsmaxxing" target="_blank" rel="noopener noreferrer" className="hover:underline underline-offset-2">FOLLOW <span className="underline underline-offset-2">ANTS</span> ON X</Link>
                  <span>&lt;&lt;</span>
                  <span className="italic">STAY (HYPER)LIQUID</span>
                  <span>&gt;&gt;</span>
                  <Link href="https://folarin.pro" target="_blank" rel="noopener noreferrer" className="hover:underline underline-offset-2">WEBSITE BY <span className="underline underline-offset-2">FOLARIN.PRO</span></Link>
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
