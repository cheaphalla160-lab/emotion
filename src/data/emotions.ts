export type EmotionId = 'happy' | 'sad' | 'nervous' | 'angry';

export type SceneVariant = 'storybook' | 'vector';

export interface EmotionConfig {
  id: EmotionId;
  word: string;
  sentence: string;
  zhMeaning: string;
  sceneHint: string;
  tprTip: string;
  storybookImage: string;
  vectorSceneTitle: string;
  accentHex: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  badgeBgClass: string;
}

export interface QuizQuestion {
  uid: string;
  emotionId: EmotionId;
  variant: SceneVariant;
  index: number;
}

export const EMOTIONS: Record<EmotionId, EmotionConfig> = {
  happy: {
    id: 'happy',
    word: 'happy',
    sentence: "I'm happy!",
    zhMeaning: '开心的',
    sceneHint: '阳光草地张开双臂微笑',
    tprTip: '双手向上高举，露出大大的笑脸一起喊 "I\'m happy!"',
    storybookImage: '/src/assets/images/emotion_happy_1797242066842.jpg',
    vectorSceneTitle: '阳光笑脸与彩色气球',
    accentHex: '#D97706',
    bgClass: 'bg-amber-50',
    textClass: 'text-amber-800',
    borderClass: 'border-amber-200',
    badgeBgClass: 'bg-amber-500',
  },
  sad: {
    id: 'sad',
    word: 'sad',
    sentence: "I'm sad.",
    zhMeaning: '难过的',
    sceneHint: '雨天长椅掉落冰淇淋',
    tprTip: '肩膀微微下垂，手背抹眼泪动作轻声说 "I\'m sad."',
    storybookImage: '/src/assets/images/emotion_sad_1797242066192.jpg',
    vectorSceneTitle: '小雨云下的失落表情',
    accentHex: '#0284C7',
    bgClass: 'bg-sky-50',
    textClass: 'text-sky-800',
    borderClass: 'border-sky-200',
    badgeBgClass: 'bg-sky-600',
  },
  nervous: {
    id: 'nervous',
    word: 'nervous',
    sentence: "I'm nervous.",
    zhMeaning: '紧张的',
    sceneHint: '上台前在幕布旁双手紧握',
    tprTip: '双手紧握放在胸前微微颤抖，吸一口气说 "I\'m nervous."',
    storybookImage: '/src/assets/images/emotion_nervous_1797242069002.jpg',
    vectorSceneTitle: '登台前的忐忑小人',
    accentHex: '#7C3AED',
    bgClass: 'bg-violet-50',
    textClass: 'text-violet-800',
    borderClass: 'border-violet-200',
    badgeBgClass: 'bg-violet-600',
  },
  angry: {
    id: 'angry',
    word: 'angry',
    sentence: "I'm angry!",
    zhMeaning: '生气的',
    sceneHint: '皱眉鼓腮跺脚生气',
    tprTip: '双手叉腰或握拳鼓起腮帮子，有节奏地读 "I\'m angry!"',
    storybookImage: '/src/assets/images/emotion_angry_1797242068372.jpg',
    vectorSceneTitle: '冒烟生气的鼓腮小脸',
    accentHex: '#DC2626',
    bgClass: 'bg-rose-50',
    textClass: 'text-rose-800',
    borderClass: 'border-rose-200',
    badgeBgClass: 'bg-rose-600',
  },
};

export const EMOTION_LIST: EmotionConfig[] = [
  EMOTIONS.happy,
  EMOTIONS.sad,
  EMOTIONS.nervous,
  EMOTIONS.angry,
];

export const TRANSITION_SECONDS = 1;

export function calculateQuestionCount(
  targetMinutes: 3 | 4 | 5,
  thinkSeconds: number,
  revealSeconds: number,
): number {
  const roundSeconds = thinkSeconds + revealSeconds + TRANSITION_SECONDS;
  const targetTotalSeconds = targetMinutes * 60;
  return Math.max(8, Math.round(targetTotalSeconds / roundSeconds));
}

export function formatDurationClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generates a balanced, randomized question sequence that avoids repeating
 * the exact same emotion+variant consecutively while hitting the 3-5 minute duration.
 */
export function generateQuizPlaylist(
  targetMinutes: 3 | 4 | 5,
  thinkSeconds: number,
  revealSeconds: number,
  includeVectorVariants: boolean,
): QuizQuestion[] {
  const totalCount = calculateQuestionCount(targetMinutes, thinkSeconds, revealSeconds);
  const ids: EmotionId[] = ['happy', 'sad', 'nervous', 'angry'];
  const variants: SceneVariant[] = includeVectorVariants
    ? ['storybook', 'vector']
    : ['storybook'];

  const pool: Array<{ emotionId: EmotionId; variant: SceneVariant }> = [];

  // Build balanced cycles so all 4 emotions appear evenly
  const fullCycles = Math.ceil(totalCount / ids.length);
  for (let c = 0; c < fullCycles; c += 1) {
    const cycleEmotions = shuffleArray(ids);
    for (const emotionId of cycleEmotions) {
      const variant = includeVectorVariants
        ? variants[(c + ids.indexOf(emotionId)) % variants.length]
        : 'storybook';
      pool.push({ emotionId, variant });
    }
  }

  const trimmed = pool.slice(0, totalCount);

  // Shuffle within blocks while preventing back-to-back identical emotionId when possible
  const result: QuizQuestion[] = [];
  const remaining = shuffleArray(trimmed);

  while (remaining.length > 0) {
    const prev = result[result.length - 1];
    let pickIndex = remaining.findIndex(
      (item) => !prev || item.emotionId !== prev.emotionId,
    );
    if (pickIndex === -1) {
      pickIndex = 0;
    }
    const [chosen] = remaining.splice(pickIndex, 1);
    result.push({
      uid: `q-${result.length + 1}-${chosen.emotionId}-${chosen.variant}-${Math.random().toString(36).slice(2, 6)}`,
      emotionId: chosen.emotionId,
      variant: chosen.variant,
      index: result.length,
    });
  }

  return result;
}
