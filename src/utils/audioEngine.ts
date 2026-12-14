import type { EmotionId } from '../data/emotions';

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.14,
  delay = 0,
) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function unlockAudioContext() {
  getAudioContext();
}

export function playQuestionChime() {
  // Friendly rising two-note chime (C5 -> G5)
  playTone(523.25, 0.18, 'triangle', 0.14, 0);
  playTone(783.99, 0.26, 'triangle', 0.14, 0.12);
}

export function playCountdownTick(urgent: boolean) {
  if (urgent) {
    // Crisp high woodblock accent for last 3 seconds
    playTone(987.77, 0.08, 'sine', 0.15, 0);
  } else {
    // Soft classroom clock tick
    playTone(660, 0.055, 'sine', 0.08, 0);
  }
}

export function playRevealChime(emotionId: EmotionId) {
  if (emotionId === 'sad') {
    // Gentle warm resolving triad
    playTone(440, 0.18, 'triangle', 0.12, 0);
    playTone(523.25, 0.22, 'triangle', 0.12, 0.11);
    playTone(659.25, 0.35, 'triangle', 0.13, 0.22);
    return;
  }
  // Celebratory bright major arpeggio (C5 - E5 - G5 - C6)
  playTone(523.25, 0.15, 'triangle', 0.13, 0);
  playTone(659.25, 0.15, 'triangle', 0.13, 0.09);
  playTone(783.99, 0.16, 'triangle', 0.13, 0.18);
  playTone(1046.5, 0.34, 'triangle', 0.15, 0.27);
}

export function playCompletionFanfare() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    playTone(freq, idx === notes.length - 1 ? 0.5 : 0.18, 'triangle', 0.14, idx * 0.12);
  });
}

export interface SpeakOptions {
  rate?: number;
  voiceURI?: string;
}

export function getEnglishVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return [];
  }
  return window.speechSynthesis
    .getVoices()
    .filter((v) => v.lang.toLowerCase().startsWith('en'));
}

export function stopSpeaking() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore browser speech synthesis cancellation errors
  }
}

export function speakEnglish(text: string, options: SpeakOptions = {}) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = options.rate ?? 0.9;
    utterance.pitch = 1.06;

    const voices = getEnglishVoices();
    if (options.voiceURI) {
      const matched = voices.find((v) => v.voiceURI === options.voiceURI);
      if (matched) utterance.voice = matched;
    } else if (voices.length > 0) {
      const preferred =
        voices.find(
          (v) =>
            v.lang === 'en-US' &&
            (v.name.includes('Natural') ||
              v.name.includes('Google') ||
              v.name.includes('Samantha') ||
              v.name.includes('Jenny')),
        ) ||
        voices.find((v) => v.lang === 'en-US') ||
        voices[0];
      if (preferred) utterance.voice = preferred;
    }

    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore if speech synthesis is blocked before user gesture
  }
}
