"use client";

import { useState } from "react";
import Link from "next/link";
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

  const nextCard = () => {
    setCardIndex((prev) => (prev + 1) % cardsData.length);
  };

  const prevCard = () => {
    setCardIndex((prev) => (prev - 1 + cardsData.length) % cardsData.length);
  };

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
          onClick={() => setSoundOn(!soundOn)}
          className="absolute top-0 left-0 bg-white border-b-2 border-r-2 border-black p-[10px] h-[52px] flex items-center justify-center uppercase text-sm sm:text-lg font-medium tracking-wide pointer-events-auto"
        >
          [SOUND: {soundOn ? "ON" : "OFF"}]
        </button>

        {/* Title */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-white border-b-2 border-x-2 border-black p-[10px] h-[52px] flex items-center justify-center uppercase text-sm sm:text-lg font-medium tracking-wide text-center whitespace-nowrap pointer-events-auto">
          &gt;&gt; ANT'S LAWS &lt;&lt;
        </div>

        {/* Theme Swatches */}
        <div className="absolute top-0 right-0 flex border-b-2 border-l-2 border-black bg-black pointer-events-auto h-[52px]">
          {(Object.keys(themes) as ThemeKey[]).map((t) => (
            <button
              key={t}
              onClick={() => setTheme(t)}
              className={`w-12 h-full sm:w-14 ${themes[t]} flex items-center justify-center`}
              aria-label={`Change theme to ${t}`}
            >
              {theme === t && <div className="w-3 h-3 sm:w-4 sm:h-4 bg-white" />}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content Area */}
      <div className="relative z-40 flex-1 flex items-center justify-center p-4">

        {/* Arrow Left (Desktop) */}
        <button onClick={prevCard} className="hidden md:flex absolute left-8 w-12 h-12 bg-white border-2 border-black items-center justify-center font-bold text-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[2px] hover:translate-x-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all pointer-events-auto z-50">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" strokeLinejoin="miter">
            <path d="M9 14l-4-4 4-4" />
            <path d="M5 10h11a4 4 0 0 1 0 8h-1" />
          </svg>
        </button>

        {/* Central Card */}
        {/* Note: NO TRANSITIONS on background color - matches brutalist/retro spec */}
        <div className={`w-full max-w-lg ${themes[theme]} text-white border-none min-h-[400px] flex flex-col p-6 sm:p-8 font-[family-name:var(--font-geist)] relative overflow-hidden pointer-events-auto`}>

          {/* Faded Background Number */}
          <div className="absolute inset-0 flex items-center justify-center opacity-[0.04] pointer-events-none select-none text-[20rem] font-bold leading-none tracking-tighter">
            {currentCard.numberBg}
          </div>

          <div className="relative z-10 flex flex-col h-full">
            {/* Card Header */}
            <div className="flex justify-between items-baseline border-b border-white/50 pb-2 mb-6 tracking-wide">
              <h2 className="text-xl sm:text-2xl font-semibold">{currentCard.title}</h2>
              <span className="text-lg sm:text-xl font-bold">{currentCard.number}</span>
            </div>

            {/* Scrollable Content inside Card */}
            <div className="flex-1 overflow-y-auto pr-2 pb-16 fade-mask scrollbar-hide">
              {currentCard.content}
            </div>

            {/* Bottom Button Fixed in Card */}
            <div className="absolute bottom-6 left-0 w-full flex justify-center px-6">
              <button className="border-2 border-white rounded-full px-6 py-2 text-sm sm:text-base font-medium flex items-center gap-2 hover:bg-white hover:text-black transition-colors">
                Spread The Law
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M7 17l9.2-9.2M17 17V7H7" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Arrow Right (Desktop) */}
        <button onClick={nextCard} className="hidden md:flex absolute right-8 w-12 h-12 bg-white border-2 border-black items-center justify-center font-bold text-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[2px] hover:translate-x-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all pointer-events-auto z-50">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" strokeLinejoin="miter">
            <path d="M15 14l4-4-4-4" />
            <path d="M19 10H8a4 4 0 0 0 0 8h1" />
          </svg>
        </button>

      </div>

      {/* Mobile Navigation Arrows (Bottom Thumb Zone overlaying grass) */}
      <div className="md:hidden absolute bottom-20 left-0 w-full flex justify-between px-4 z-50 pointer-events-none">
        <button onClick={prevCard} className="w-12 h-12 bg-white border-2 border-black flex items-center justify-center font-bold text-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-[2px] active:translate-x-[2px] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] pointer-events-auto">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" strokeLinejoin="miter">
            <path d="M9 14l-4-4 4-4" />
            <path d="M5 10h11a4 4 0 0 1 0 8h-1" />
          </svg>
        </button>
        <button onClick={nextCard} className="w-12 h-12 bg-white border-2 border-black flex items-center justify-center font-bold text-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-[2px] active:translate-x-[2px] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] pointer-events-auto">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" strokeLinejoin="miter">
            <path d="M15 14l4-4-4-4" />
            <path d="M19 10H8a4 4 0 0 0 0 8h1" />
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
