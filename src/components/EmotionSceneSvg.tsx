import type { EmotionId } from '../data/emotions';

interface EmotionSceneSvgProps {
  emotionId: EmotionId;
  className?: string;
}

/**
 * Hand-crafted expressive storybook-style vector scenes (no text inside SVG!)
 * Used both as Scene B visual variety and as a resilient image fallback.
 */
export function EmotionSceneSvg({
  emotionId,
  className = 'w-full h-full',
}: EmotionSceneSvgProps) {
  if (emotionId === 'happy') {
    return (
      <svg
        viewBox="0 0 800 600"
        className={className}
        role="img"
        aria-label="A cheerful child celebrating outdoors with bright balloons and sunshine"
      >
        <defs>
          <linearGradient id="happySky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FEF3C7" />
            <stop offset="65%" stopColor="#FFFBEB" />
            <stop offset="100%" stopColor="#DCFCE7" />
          </linearGradient>
        </defs>
        <rect width="800" height="600" fill="url(#happySky)" />
        {/* Warm sun */}
        <circle cx="670" cy="110" r="56" fill="#FBBF24" />
        <g stroke="#F59E0B" strokeWidth="7" strokeLinecap="round">
          <line x1="670" y1="26" x2="670" y2="42" />
          <line x1="670" y1="178" x2="670" y2="194" />
          <line x1="586" y1="110" x2="602" y2="110" />
          <line x1="738" y1="110" x2="754" y2="110" />
          <line x1="611" y1="51" x2="623" y2="63" />
          <line x1="717" y1="157" x2="729" y2="169" />
          <line x1="729" y1="51" x2="717" y2="63" />
          <line x1="623" y1="157" x2="611" y2="169" />
        </g>
        {/* Rolling green hill */}
        <path d="M0 440 Q240 375 470 430 T800 410 L800 600 L0 600 Z" fill="#86EFAC" />
        <path d="M0 480 Q320 435 800 485 L800 600 L0 600 Z" fill="#4ADE80" />
        {/* Balloons */}
        <path d="M210 265 Q235 330 265 380" stroke="#94A3B8" strokeWidth="3" fill="none" />
        <ellipse cx="205" cy="215" rx="40" ry="50" fill="#FB7185" />
        <circle cx="192" cy="196" r="9" fill="#FECDD3" opacity="0.7" />
        <path d="M585 245 Q555 320 530 375" stroke="#94A3B8" strokeWidth="3" fill="none" />
        <ellipse cx="590" cy="192" rx="42" ry="52" fill="#38BDF8" />
        <circle cx="576" cy="173" r="9" fill="#BAE6FD" opacity="0.75" />
        {/* Joyful Kid */}
        {/* Raised arms */}
        <path d="M335 340 Q275 265 255 215" stroke="#FDBA74" strokeWidth="26" strokeLinecap="round" fill="none" />
        <path d="M465 340 Q525 265 545 215" stroke="#FDBA74" strokeWidth="26" strokeLinecap="round" fill="none" />
        {/* Legs jumping */}
        <path d="M375 450 L352 525" stroke="#1E3A8A" strokeWidth="28" strokeLinecap="round" />
        <path d="M425 450 L452 518" stroke="#1E3A8A" strokeWidth="28" strokeLinecap="round" />
        <ellipse cx="344" cy="532" rx="22" ry="12" fill="#EF4444" />
        <ellipse cx="460" cy="524" rx="22" ry="12" fill="#EF4444" />
        {/* Shirt */}
        <rect x="330" y="315" width="140" height="145" rx="34" fill="#F59E0B" />
        <circle cx="400" cy="382" r="24" fill="#FEF3C7" />
        {/* Head */}
        <circle cx="400" cy="238" r="88" fill="#FED7AA" />
        {/* Curly hair */}
        <circle cx="336" cy="182" r="36" fill="#78350F" />
        <circle cx="378" cy="156" r="42" fill="#78350F" />
        <circle cx="426" cy="158" r="40" fill="#78350F" />
        <circle cx="466" cy="184" r="34" fill="#78350F" />
        {/* Rosy cheeks */}
        <ellipse cx="346" cy="256" rx="18" ry="11" fill="#FCA5A5" opacity="0.75" />
        <ellipse cx="454" cy="256" rx="18" ry="11" fill="#FCA5A5" opacity="0.75" />
        {/* Happy curved eyes */}
        <path d="M352 225 Q368 205 384 225" stroke="#1E293B" strokeWidth="7" strokeLinecap="round" fill="none" />
        <path d="M416 225 Q432 205 448 225" stroke="#1E293B" strokeWidth="7" strokeLinecap="round" fill="none" />
        {/* Big beaming smile */}
        <path d="M358 262 Q400 315 442 262 Z" fill="#991B1B" />
        <path d="M366 264 Q400 278 434 264 Z" fill="#FFFFFF" />
        <ellipse cx="400" cy="285" rx="18" ry="10" fill="#FB7185" />
        {/* Confetti stars */}
        <circle cx="155" cy="120" r="8" fill="#F59E0B" />
        <circle cx="515" cy="105" r="7" fill="#10B981" />
        <circle cx="295" cy="112" r="7" fill="#EC4899" />
      </svg>
    );
  }

  if (emotionId === 'sad') {
    return (
      <svg
        viewBox="0 0 800 600"
        className={className}
        role="img"
        aria-label="A sad child looking out a rainy window with teardrops"
      >
        <defs>
          <linearGradient id="sadBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E0F2FE" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>
        </defs>
        <rect width="800" height="600" fill="url(#sadBg)" />
        {/* Rain clouds */}
        <g fill="#94A3B8">
          <circle cx="170" cy="105" r="45" />
          <circle cx="220" cy="92" r="55" />
          <circle cx="272" cy="108" r="42" />
          <rect x="165" y="105" width="112" height="45" rx="20" />
        </g>
        <g fill="#94A3B8">
          <circle cx="560" cy="115" r="40" />
          <circle cx="610" cy="100" r="50" />
          <circle cx="658" cy="115" r="38" />
          <rect x="556" y="115" width="106" height="40" rx="18" />
        </g>
        {/* Raindrops */}
        <g stroke="#0EA5E9" strokeWidth="5" strokeLinecap="round" opacity="0.65">
          <line x1="185" y1="175" x2="175" y2="215" />
          <line x1="230" y1="190" x2="220" y2="230" />
          <line x1="270" y1="172" x2="260" y2="212" />
          <line x1="580" y1="180" x2="570" y2="220" />
          <line x1="628" y1="195" x2="618" y2="235" />
          <line x1="665" y1="175" x2="655" y2="215" />
        </g>
        {/* Floor */}
        <rect x="0" y="475" width="800" height="125" fill="#94A3B8" opacity="0.45" />
        {/* Puddle */}
        <ellipse cx="400" cy="532" rx="180" ry="26" fill="#7DD3FC" opacity="0.65" />
        {/* Slumped shoulders & body */}
        <rect x="325" y="340" width="150" height="150" rx="44" fill="#3B82F6" />
        <path d="M335 375 Q305 425 322 470" stroke="#1D4ED8" strokeWidth="24" strokeLinecap="round" fill="none" />
        <path d="M465 375 Q495 425 478 470" stroke="#1D4ED8" strokeWidth="24" strokeLinecap="round" fill="none" />
        {/* Head tilted slightly down */}
        <circle cx="400" cy="252" r="90" fill="#FED7AA" />
        {/* Hair */}
        <path d="M308 242 Q315 148 400 148 Q485 148 492 242 Q462 195 400 198 Q340 195 308 242 Z" fill="#451A03" />
        {/* Droopy sad eyebrows */}
        <path d="M342 222 Q362 214 378 205" stroke="#1E293B" strokeWidth="6" strokeLinecap="round" fill="none" />
        <path d="M458 222 Q438 214 422 205" stroke="#1E293B" strokeWidth="6" strokeLinecap="round" fill="none" />
        {/* Watery eyes */}
        <circle cx="364" cy="242" r="11" fill="#1E293B" />
        <circle cx="360" cy="238" r="4" fill="#FFFFFF" />
        <circle cx="436" cy="242" r="11" fill="#1E293B" />
        <circle cx="432" cy="238" r="4" fill="#FFFFFF" />
        {/* Falling teardrops */}
        <path d="M352 258 Q342 276 352 284 Q362 276 352 258 Z" fill="#38BDF8" />
        <path d="M448 262 Q438 280 448 288 Q458 280 448 262 Z" fill="#38BDF8" />
        {/* Downturned frown */}
        <path d="M366 302 Q400 274 434 302" stroke="#7C2D12" strokeWidth="7" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (emotionId === 'nervous') {
    return (
      <svg
        viewBox="0 0 800 600"
        className={className}
        role="img"
        aria-label="A nervous child standing in a spotlight with tense shoulders and sweat drop"
      >
        <defs>
          <linearGradient id="nervousBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#EDE9FE" />
            <stop offset="100%" stopColor="#DDD6FE" />
          </linearGradient>
        </defs>
        <rect width="800" height="600" fill="url(#nervousBg)" />
        {/* Spotlight cone */}
        <polygon points="400,20 190,560 610,560" fill="#FAF5FF" opacity="0.65" />
        {/* Floor shadow */}
        <ellipse cx="400" cy="528" rx="115" ry="20" fill="#A78BFA" opacity="0.45" />
        {/* Shaking lines around knees & hands */}
        <g stroke="#7C3AED" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.65">
          <path d="M275 350 Q262 365 275 380" />
          <path d="M258 355 Q245 370 258 385" />
          <path d="M525 350 Q538 365 525 380" />
          <path d="M542 355 Q555 370 542 385" />
          <path d="M330 455 Q318 470 330 485" />
          <path d="M470 455 Q482 470 470 485" />
        </g>
        {/* Legs slightly knocking */}
        <path d="M376 440 L368 515" stroke="#334155" strokeWidth="24" strokeLinecap="round" />
        <path d="M424 440 L432 515" stroke="#334155" strokeWidth="24" strokeLinecap="round" />
        <ellipse cx="364" cy="522" rx="20" ry="10" fill="#475569" />
        <ellipse cx="436" cy="522" rx="20" ry="10" fill="#475569" />
        {/* Sweater */}
        <rect x="330" y="322" width="140" height="130" rx="34" fill="#8B5CF6" />
        {/* Hands clenched nervously in front */}
        <path d="M332 350 Q312 390 385 395" stroke="#FDBA74" strokeWidth="22" strokeLinecap="round" fill="none" />
        <path d="M468 350 Q488 390 415 395" stroke="#FDBA74" strokeWidth="22" strokeLinecap="round" fill="none" />
        <circle cx="392" cy="395" r="16" fill="#FED7AA" />
        <circle cx="410" cy="395" r="16" fill="#FED7AA" />
        {/* Head */}
        <circle cx="400" cy="242" r="88" fill="#FED7AA" />
        {/* Hair */}
        <path d="M312 225 Q318 142 400 142 Q482 142 488 225 Q450 185 400 190 Q350 185 312 225 Z" fill="#57534E" />
        {/* Sweat drop */}
        <path d="M474 198 Q462 222 474 234 Q486 222 474 198 Z" fill="#38BDF8" />
        {/* Raised worried eyebrows */}
        <path d="M342 204 Q362 192 380 202" stroke="#1E293B" strokeWidth="6" strokeLinecap="round" fill="none" />
        <path d="M458 204 Q438 192 420 202" stroke="#1E293B" strokeWidth="6" strokeLinecap="round" fill="none" />
        {/* Wide nervous eyes */}
        <circle cx="364" cy="232" r="18" fill="#FFFFFF" stroke="#1E293B" strokeWidth="4" />
        <circle cx="367" cy="232" r="8" fill="#1E293B" />
        <circle cx="436" cy="232" r="18" fill="#FFFFFF" stroke="#1E293B" strokeWidth="4" />
        <circle cx="433" cy="232" r="8" fill="#1E293B" />
        {/* Wavy tense mouth */}
        <path
          d="M362 284 Q375 275 388 284 Q400 293 412 284 Q425 275 438 284"
          stroke="#7C2D12"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
        />
        {/* Blushing cheeks */}
        <ellipse cx="342" cy="264" rx="16" ry="9" fill="#FCA5A5" opacity="0.7" />
        <ellipse cx="458" cy="264" rx="16" ry="9" fill="#FCA5A5" opacity="0.7" />
      </svg>
    );
  }

  // Angry
  return (
    <svg
      viewBox="0 0 800 600"
      className={className}
      role="img"
      aria-label="An angry child with furrowed eyebrows, puffed cheeks, and steam puffs"
    >
      <defs>
        <linearGradient id="angryBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FEE2E2" />
          <stop offset="100%" stopColor="#FECACA" />
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#angryBg)" />
      {/* Steam puffs above head */}
      <g fill="#FFFFFF" opacity="0.88">
        <circle cx="325" cy="108" r="24" />
        <circle cx="352" cy="96" r="28" />
        <circle cx="455" cy="104" r="25" />
        <circle cx="482" cy="92" r="22" />
      </g>
      {/* Comic anger symbols */}
      <g stroke="#DC2626" strokeWidth="6" strokeLinecap="round" fill="none">
        <path d="M510 160 Q525 172 540 160" />
        <path d="M510 185 Q525 173 540 185" />
      </g>
      {/* Floor */}
      <rect x="0" y="485" width="800" height="115" fill="#FCA5A5" opacity="0.55" />
      {/* Stomping legs */}
      <path d="M372 440 L345 505" stroke="#1E293B" strokeWidth="28" strokeLinecap="round" />
      <path d="M430 440 L446 518" stroke="#1E293B" strokeWidth="28" strokeLinecap="round" />
      <ellipse cx="338" cy="512" rx="24" ry="12" fill="#DC2626" />
      <ellipse cx="452" cy="524" rx="24" ry="12" fill="#DC2626" />
      {/* Dust puff under stomping foot */}
      <circle cx="305" cy="520" r="14" fill="#FFFFFF" opacity="0.85" />
      <circle cx="375" cy="526" r="12" fill="#FFFFFF" opacity="0.85" />
      {/* Body */}
      <rect x="326" y="325" width="148" height="135" rx="32" fill="#DC2626" />
      {/* Crossed / fist arms */}
      <path d="M326 352 L284 405 L314 422" stroke="#FDBA74" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M474 352 L516 405 L486 422" stroke="#FDBA74" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx="314" cy="422" r="17" fill="#FED7AA" />
      <circle cx="486" cy="422" r="17" fill="#FED7AA" />
      {/* Head */}
      <circle cx="400" cy="242" r="90" fill="#FED7AA" />
      {/* Spiky hair */}
      <path
        d="M310 228 L322 162 L356 178 L394 138 L428 174 L468 152 L490 228 Q445 192 400 196 Q355 192 310 228 Z"
        fill="#451A03"
      />
      {/* Puffed red cheeks */}
      <circle cx="338" cy="264" r="22" fill="#F87171" opacity="0.65" />
      <circle cx="462" cy="264" r="22" fill="#F87171" opacity="0.65" />
      {/* Sharp V-shaped angry eyebrows */}
      <line x1="336" y1="202" x2="386" y2="224" stroke="#1E293B" strokeWidth="9" strokeLinecap="round" />
      <line x1="464" y1="202" x2="414" y2="224" stroke="#1E293B" strokeWidth="9" strokeLinecap="round" />
      {/* Glaring eyes */}
      <circle cx="364" cy="238" r="11" fill="#1E293B" />
      <circle cx="436" cy="238" r="11" fill="#1E293B" />
      {/* Tight scowl */}
      <path d="M362 292 Q400 264 438 292" stroke="#7F1D1D" strokeWidth="8" strokeLinecap="round" fill="none" />
    </svg>
  );
}
