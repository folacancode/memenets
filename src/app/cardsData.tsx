import { ReactNode } from "react";

export type CardData = {
  numberBg: string;
  number: string;
  title: string;
  content: ReactNode;
};

export const cardsData: CardData[] = [
  {
    numberBg: "01",
    number: "01/09",
    title: "Portfolio Rules (Don't Break This)",
    content: (
      <>
        <ul className="space-y-4 text-sm sm:text-base font-medium mb-6">
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span><span className="font-bold">Max per trade:</span> 5-15% of portfolio</span>
          </li>
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span><span className="font-bold">Never all-in</span> on one coin</span>
          </li>
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span><span className="font-bold">Hold 30-50% stable (USDC/ETH/SOL)</span> for opportunities</span>
          </li>
        </ul>
        <div className="mb-3 text-sm sm:text-base font-medium">Example: ($1000)</div>
        <ul className="space-y-4 text-sm sm:text-base font-medium pl-4">
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>5 postions of ~$150-$200 each</span>
          </li>
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>Rest = dry powder</span>
          </li>
        </ul>
      </>
    ),
  },
  {
    numberBg: "02",
    number: "02/09",
    title: "Market Cap Rules",
    content: (
      <>
        <div className="font-bold mb-3 text-sm sm:text-base">Tier 1: $50k - $500k MC (High Risk / High Reward)</div>
        <ul className="space-y-4 text-sm sm:text-base font-medium mb-6">
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>Where 50x-100x lives</span>
          </li>
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>Only allocate <span className="font-bold">small size size (5% max)</span></span>
          </li>
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>Must be <span className="font-bold">VERY</span> early</span>
          </li>
        </ul>

        <div className="mb-3 text-sm sm:text-base font-medium">Buy ONLY if:</div>
        <ul className="space-y-4 text-sm sm:text-base font-medium mb-6">
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>Liquidity locked</span>
          </li>
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>No obvious scam wallet distribution</span>
          </li>
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>Volume just starting (not peaked)</span>
          </li>
        </ul>

        <div className="mb-3 text-sm sm:text-base font-medium">Avoid if:</div>
        <ul className="space-y-4 text-sm sm:text-base font-medium mb-6">
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>Already trending everywhere</span>
          </li>
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>Chart already did 5x+</span>
          </li>
        </ul>

        <div className="font-bold mb-3 text-sm sm:text-base">Tier 2: $500k - $5M MC (Sweet Spot Risk)</div>
        <ul className="space-y-4 text-sm sm:text-base font-medium mb-6">
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>Best balance of risk/reward</span>
          </li>
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>Where most 10x-30x plays happen</span>
          </li>
        </ul>

        <div className="mb-3 text-sm sm:text-base font-medium">This is your main focus</div>
        <ul className="space-y-4 text-sm sm:text-base font-medium mb-6">
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>Allocate bigger size (10-15%)</span>
          </li>
        </ul>

        <div className="mb-3 text-sm sm:text-base font-medium">Look for:</div>
        <ul className="space-y-4 text-sm sm:text-base font-medium mb-6">
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>Strong narrative (AI, memes, metatrends)</span>
          </li>
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>Growing volume</span>
          </li>
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>Healthy pullbacks (not straight up)</span>
          </li>
        </ul>

        <div className="font-bold mb-3 text-sm sm:text-base">Tier 3: $5M - $50M MC (Safer but lower upside)</div>
        <ul className="space-y-4 text-sm sm:text-base font-medium mb-6">
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>Mostly 2x-10x plays</span>
          </li>
        </ul>

        <div className="mb-3 text-sm sm:text-base font-medium">Use this for:</div>
        <ul className="space-y-4 text-sm sm:text-base font-medium mb-6">
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>Compounding profits</span>
          </li>
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>Safer rotations</span>
          </li>
        </ul>
      </>
    ),
  },
  {
    numberBg: "03",
    number: "03/09",
    title: "Entry Rules",
    content: (
      <>
        <div className="mb-3 text-sm sm:text-base font-medium">Only enter when:</div>
        <ul className="space-y-4 text-sm sm:text-base font-medium mb-6">
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span><span className="font-bold">After first pump &rarr; pullback (30-60%)</span></span>
          </li>
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>Volume is still alive</span>
          </li>
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>Chart is forming higher low</span>
          </li>
        </ul>
        <div className="mb-3 text-sm sm:text-base font-medium">Never buy:</div>
        <ul className="space-y-4 text-sm sm:text-base font-medium">
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>Green candles</span>
          </li>
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>Breakouts after 3-5x already</span>
          </li>
        </ul>
      </>
    ),
  },
  {
    numberBg: "04",
    number: "04/09",
    title: "Exit Rules (Most Important)",
    content: (
      <>
        <div className="mb-3 text-sm sm:text-base font-medium">You MUST take proft like this:</div>
        <ul className="space-y-4 text-sm sm:text-base font-medium mb-6">
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>At <span className="font-bold">2x &rarr; take out initial capital</span></span>
          </li>
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>At <span className="font-bold">3x-5x &rarr; take 30-50% profit</span></span>
          </li>
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>Let the rest ride for moonshot</span>
          </li>
        </ul>
        <div className="mt-6 text-sm sm:text-base font-medium">
          If you don't secure profit, you will round-trip gains to zero.
        </div>
      </>
    ),
  },
  {
    numberBg: "05",
    number: "05/09",
    title: "Stop Loss Rules",
    content: (
      <>
        <ul className="space-y-4 text-sm sm:text-base font-medium mb-6">
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>Cut at -30% to -50% MAX</span>
          </li>
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>If volume dies &rarr; EXIT immediately</span>
          </li>
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>If dev/team acts weird &rarr; EXIT</span>
          </li>
        </ul>
        <div className="mt-6 text-sm sm:text-base font-medium">
          No emotional holding
        </div>
      </>
    ),
  },
  {
    numberBg: "06",
    number: "06/09",
    title: "Red Flag Checklist (Instant Avoid)",
    content: (
      <>
        <ul className="space-y-4 text-sm sm:text-base font-medium mb-6">
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>Dev holds huge supply</span>
          </li>
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>No locked liquidity</span>
          </li>
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>Telegram full of bots</span>
          </li>
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>No real buyers (fake volume)</span>
          </li>
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>Influencers shilling late</span>
          </li>
        </ul>
        <div className="mt-6 text-sm sm:text-base font-medium">
          If 2-3 of these show up &rarr; <span className="font-bold">don't touch it</span>
        </div>
      </>
    ),
  },
  {
    numberBg: "07",
    number: "07/09",
    title: "Rotation Strategy (How You Grow)",
    content: (
      <>
        <div className="mb-3 text-sm sm:text-base font-medium">This is how people win:</div>
        <ul className="space-y-4 text-sm sm:text-base font-medium mb-6 pl-0">
          <li className="flex items-start gap-2">
            <span>1.</span>
            <span>Hit a <span className="font-bold">2x-5x</span></span>
          </li>
          <li className="flex items-start gap-2">
            <span>2.</span>
            <span>Pull profits</span>
          </li>
          <li className="flex items-start gap-2">
            <span>3.</span>
            <span>Rotate into a <span className="font-bold">new low-cap</span> play</span>
          </li>
          <li className="flex items-start gap-2">
            <span>4.</span>
            <span>Repeat</span>
          </li>
        </ul>
        <div className="font-bold mb-2 text-sm sm:text-base">Not:</div>
        <div className="text-sm sm:text-base font-medium">
          &ldquo;Hold one coin hoping for 100x&rdquo;
        </div>
      </>
    ),
  },
  {
    numberBg: "08",
    number: "08/09",
    title: "Timing Rule",
    content: (
      <>
        <ul className="space-y-4 text-sm sm:text-base font-medium mb-6">
          <li className="flex items-start border-none">
            <span className="mr-3">•</span>
            <span>When <span className="font-bold">alts are pumping hard &rarr; avoid memes</span></span>
          </li>
          <li className="flex items-start border-none">
            <span className="mr-3">•</span>
            <span>When <span className="font-bold">alts go sideways &rarr; memes run</span></span>
          </li>
        </ul>
        <div className="mt-6 text-sm sm:text-base font-medium">
          Liquidity rotation is real. Respect it.
        </div>
      </>
    ),
  },
  {
    numberBg: "09",
    number: "09/09",
    title: "Risk Mindset",
    content: (
      <>
        <ul className="space-y-4 text-sm sm:text-base font-medium mb-6">
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>You will lose on many trades</span>
          </li>
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>You only need <span className="font-bold">1-2 big wins</span></span>
          </li>
          <li className="flex items-start">
            <span className="mr-3">•</span>
            <span>Survival &gt; hype</span>
          </li>
        </ul>
      </>
    ),
  }
];
