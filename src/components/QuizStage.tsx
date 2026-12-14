import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Shuffle,
} from 'lucide-react';
import {
  EMOTIONS,
  EMOTION_LIST,
  TRANSITION_SECONDS,
  formatDurationClock,
  type EmotionId,
  type QuizQuestion,
} from '../data/emotions';
import { EmotionSceneSvg } from './EmotionSceneSvg';
import { EmotionIcon } from './EmotionIcon';

export type QuizPhase =
  | 'cover'
  | 'thinking'
  | 'reveal'
  | 'transition'
  | 'completed';

interface QuizStageProps {
  playlist: QuizQuestion[];
  currentIndex: number;
  phase: QuizPhase;
  secondsLeft: number;
  thinkSeconds: number;
  revealSeconds: number;
  targetMinutes: 3 | 4 | 5;
  isPlaying: boolean;
  isMuted: boolean;
  voiceEnabled: boolean;
  showTprTip: boolean;
  warmUpEmotion: EmotionId | null;
  onStartQuiz: () => void;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onRevealNow: () => void;
  onReplayVoice: () => void;
  onToggleMute: () => void;
  onReshuffleAndStart: () => void;
  onBackToCover: () => void;
  onClearWarmUp: () => void;
}

export function QuizStage({
  playlist,
  currentIndex,
  phase,
  secondsLeft,
  thinkSeconds,
  revealSeconds,
  targetMinutes,
  isPlaying,
  isMuted,
  voiceEnabled,
  showTprTip,
  warmUpEmotion,
  onStartQuiz,
  onTogglePlay,
  onPrev,
  onNext,
  onRevealNow,
  onReplayVoice,
  onToggleMute,
  onReshuffleAndStart,
  onBackToCover,
  onClearWarmUp,
}: QuizStageProps) {
  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const [isTheaterFullscreen, setIsTheaterFullscreen] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const currentQuestion = playlist[currentIndex] ?? playlist[0];
  const emotion = currentQuestion
    ? EMOTIONS[currentQuestion.emotionId]
    : EMOTIONS.happy;

  const roundSeconds = thinkSeconds + revealSeconds + TRANSITION_SECONDS;
  const totalVideoSeconds = playlist.length * roundSeconds;

  // Compute remaining session seconds accurately
  const computeRemainingSeconds = (): number => {
    if (phase === 'cover') return totalVideoSeconds;
    if (phase === 'completed') return 0;

    const remainingFullRounds = Math.max(0, playlist.length - 1 - currentIndex);
    let currentRoundRemaining = 0;
    if (phase === 'thinking') {
      currentRoundRemaining = secondsLeft + revealSeconds + TRANSITION_SECONDS;
    } else if (phase === 'reveal') {
      currentRoundRemaining = secondsLeft + TRANSITION_SECONDS;
    } else if (phase === 'transition') {
      currentRoundRemaining = secondsLeft;
    }
    return remainingFullRounds * roundSeconds + currentRoundRemaining;
  };

  const remainingSeconds = computeRemainingSeconds();
  const elapsedPercent =
    totalVideoSeconds > 0
      ? Math.min(
          100,
          Math.max(
            0,
            ((totalVideoSeconds - remainingSeconds) / totalVideoSeconds) * 100,
          ),
        )
      : 0;

  useEffect(() => {
    const handleFsChange = () => {
      if (!document.fullscreenElement) {
        setIsTheaterFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const toggleFullscreen = async () => {
    if (isTheaterFullscreen) {
      if (document.fullscreenElement) {
        await document.exitFullscreen().catch(() => {});
      }
      setIsTheaterFullscreen(false);
      return;
    }

    setIsTheaterFullscreen(true);
    if (stageContainerRef.current?.requestFullscreen) {
      stageContainerRef.current.requestFullscreen().catch(() => {
        // Theater CSS fullscreen remains active inside iframe
      });
    }
  };

  // Countdown SVG Ring geometry
  const ringRadius = 64;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const thinkProgress =
    thinkSeconds > 0 ? Math.max(0, Math.min(1, secondsLeft / thinkSeconds)) : 0;
  const strokeDashoffset = ringCircumference * (1 - thinkProgress);
  const isUrgentCountdown = phase === 'thinking' && secondsLeft <= 3;

  const renderIllustration = (
    emotionId: EmotionId,
    variant: 'storybook' | 'vector',
  ) => {
    const config = EMOTIONS[emotionId];
    const imgKey = `${emotionId}-${variant}`;
    const showSvg = variant === 'vector' || failedImages[imgKey];

    if (showSvg) {
      return <EmotionSceneSvg emotionId={emotionId} className="w-full h-full object-cover" />;
    }

    return (
      <img
        src={config.storybookImage}
        alt={`Illustration showing a child feeling ${config.word}`}
        referrerPolicy="no-referrer"
        onError={() =>
          setFailedImages((prev) => ({ ...prev, [imgKey]: true }))
        }
        className="w-full h-full object-cover select-none"
      />
    );
  };

  // Emotion occurrence tally for completion summary
  const emotionCounts = EMOTION_LIST.map((em) => ({
    ...em,
    count: playlist.filter((q) => q.emotionId === em.id).length,
  }));

  return (
    <div
      ref={stageContainerRef}
      className={
        isTheaterFullscreen
          ? 'fixed inset-0 z-50 bg-slate-950 flex flex-col justify-between p-4 sm:p-6'
          : 'flex flex-col gap-4'
      }
    >
      {/* Main 16:9 Interactive Video Stage */}
      <div
        className={`relative w-full overflow-hidden rounded-2xl border bg-white flex flex-col justify-between ${
          isTheaterFullscreen
            ? 'flex-1 border-slate-800 shadow-2xl max-w-[1400px] mx-auto w-full'
            : 'aspect-[16/9] min-h-[420px] border-slate-200 shadow-sm'
        }`}
      >
        {/* Top Video Progress Bar */}
        <div className="h-1.5 w-full bg-slate-100 shrink-0">
          <div
            className="h-full bg-blue-600 transition-transform duration-300 origin-left"
            style={{
              transform: `scaleX(${phase === 'cover' ? 0 : elapsedPercent / 100})`,
            }}
          />
        </div>

        {/* Stage Header Metadata (Unboxed, clean tabular numerals) */}
        <div className="flex items-center justify-between px-6 pt-4 pb-2 shrink-0">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-500 tabular-nums">
            {warmUpEmotion ? (
              <>
                <span className="text-blue-700 font-semibold">课堂预习闪卡</span>
                <span aria-hidden="true">·</span>
                <span>{EMOTIONS[warmUpEmotion].word}</span>
              </>
            ) : phase === 'cover' ? (
              <>
                <span>随机问答视频</span>
                <span aria-hidden="true">·</span>
                <span>{playlist.length} 题</span>
                <span aria-hidden="true">·</span>
                <span>{formatDurationClock(totalVideoSeconds)}</span>
              </>
            ) : phase === 'completed' ? (
              <>
                <span>问答视频已完成</span>
                <span aria-hidden="true">·</span>
                <span>共 {playlist.length} 题</span>
              </>
            ) : (
              <>
                <span className="font-semibold text-slate-800">
                  Question {currentIndex + 1} / {playlist.length}
                </span>
                <span aria-hidden="true">·</span>
                <span>剩余 {formatDurationClock(remainingSeconds)}</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-3 text-xs sm:text-sm text-slate-500">
            {warmUpEmotion ? (
              <button
                type="button"
                onClick={onClearWarmUp}
                className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition-colors whitespace-nowrap shrink-0"
              >
                返回视频舞台
              </button>
            ) : (
              <span className="hidden sm:inline font-medium text-slate-400">
                Emotion Vocabulary · happy / sad / nervous / angry
              </span>
            )}
          </div>
        </div>

        {/* Stage Body */}
        <div className="relative flex-1 px-6 pb-5 pt-1 flex items-center justify-center overflow-hidden">
          {/* Warm-up Flashcard Preview Mode */}
          {warmUpEmotion ? (
            <div className="w-full h-full grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-7 h-full max-h-[420px] flex items-center justify-center">
                <div className="w-full h-full max-w-[520px] aspect-[4/3] rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 shadow-sm">
                  {renderIllustration(warmUpEmotion, 'storybook')}
                </div>
              </div>
              <div className="md:col-span-5 flex flex-col justify-center gap-4">
                <p className="text-sm font-medium text-slate-500">
                  课堂带读示范
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                  How are you today?
                </h2>
                <div
                  className={`p-5 rounded-2xl border ${EMOTIONS[warmUpEmotion].bgClass} ${EMOTIONS[warmUpEmotion].borderClass}`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <span
                      className={`w-10 h-10 rounded-xl flex items-center justify-center text-white ${EMOTIONS[warmUpEmotion].badgeBgClass}`}
                    >
                      <EmotionIcon emotionId={warmUpEmotion} className="w-6 h-6" />
                    </span>
                    <span
                      className={`text-3xl sm:text-4xl font-extrabold font-display tracking-tight ${EMOTIONS[warmUpEmotion].textClass}`}
                    >
                      {EMOTIONS[warmUpEmotion].sentence}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 mt-2">
                    {EMOTIONS[warmUpEmotion].zhMeaning} ·{' '}
                    {EMOTIONS[warmUpEmotion].tprTip}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={onReplayVoice}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    <Volume2 className="w-4 h-4" />
                    再读一遍发音
                  </button>
                  <button
                    type="button"
                    onClick={onClearWarmUp}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    回到问答视频
                  </button>
                </div>
              </div>
            </div>
          ) : phase === 'cover' ? (
            /* Cover / Ready Screen */
            <div className="w-full max-w-3xl mx-auto flex flex-col items-center text-center gap-5 py-2">
              <div className="space-y-2">
                <p className="text-sm font-semibold text-blue-700">
                  Classroom Interactive Quiz Video · {targetMinutes} 分钟随机问答
                </p>
                <h1 className="text-3xl sm:text-5xl font-extrabold font-display text-slate-900 tracking-tight text-balance">
                  How are you today?
                </h1>
                <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto">
                  看图听问句，每题给出{' '}
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {thinkSeconds} 秒
                  </span>{' '}
                  明显倒计时，随后揭晓并跟读情绪表达。
                </p>
              </div>

              {/* 4 Target Vocabulary Preview Tiles */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full">
                {EMOTION_LIST.map((em) => (
                  <div
                    key={em.id}
                    className="group rounded-xl border border-slate-200 bg-slate-50/70 p-2 flex flex-col items-center gap-2"
                  >
                    <div className="w-full aspect-[4/3] rounded-lg overflow-hidden bg-white border border-slate-100">
                      <img
                        src={em.storybookImage}
                        alt={em.word}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex items-center gap-1.5 pb-0.5">
                      <EmotionIcon
                        emotionId={em.id}
                        className="w-4 h-4 text-slate-700"
                      />
                      <span className="font-display font-bold text-base text-slate-900">
                        {em.word}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onStartQuiz}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-display font-bold text-lg shadow-sm transition-transform active:scale-[0.98] whitespace-nowrap shrink-0"
                >
                  <Play className="w-5 h-5 fill-current" />
                  开始播放问答视频 ({formatDurationClock(totalVideoSeconds)})
                </button>
              </div>
            </div>
          ) : phase === 'completed' ? (
            /* Completion Summary Screen */
            <div className="w-full max-w-2xl mx-auto flex flex-col items-center text-center gap-6">
              <div className="space-y-2">
                <p className="text-sm font-semibold text-emerald-700">
                  Lesson Complete · 课堂问答结束
                </p>
                <h2 className="text-3xl sm:text-5xl font-extrabold font-display text-slate-900 tracking-tight">
                  Great Job, Everyone!
                </h2>
                <p className="text-sm sm:text-base text-slate-600">
                  本次随机问答视频共完成{' '}
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {playlist.length}
                  </span>{' '}
                  道练习题，涵盖全部 4 个核心情绪单词。
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full">
                {emotionCounts.map((em) => (
                  <div
                    key={em.id}
                    className={`rounded-xl border p-4 flex flex-col items-center gap-1.5 ${em.bgClass} ${em.borderClass}`}
                  >
                    <EmotionIcon emotionId={em.id} className={`w-6 h-6 ${em.textClass}`} />
                    <span className={`font-display font-bold text-xl ${em.textClass}`}>
                      {em.word}
                    </span>
                    <span className="text-xs font-medium text-slate-600 tabular-nums">
                      练习 {em.count} 次
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onReshuffleAndStart}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-base transition-colors whitespace-nowrap shrink-0"
                >
                  <Shuffle className="w-4 h-4" />
                  重新随机再来一轮
                </button>
                <button
                  type="button"
                  onClick={onBackToCover}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-base transition-colors whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-4 h-4" />
                  返回封面
                </button>
              </div>
            </div>
          ) : (
            /* Active Quiz Frame: Thinking / Reveal / Transition */
            <div className="w-full h-full flex flex-col justify-between gap-3">
              {/* Prompt Question Headline */}
              <div className="text-center shrink-0">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${currentQuestion.uid}-headline`}
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="inline-flex items-center gap-3"
                  >
                    <h2
                      className={`font-display font-extrabold tracking-tight text-slate-900 ${
                        isTheaterFullscreen
                          ? 'text-4xl sm:text-5xl'
                          : 'text-2xl sm:text-4xl'
                      }`}
                    >
                      How are you today?
                    </h2>
                    {voiceEnabled && !isMuted && phase === 'thinking' && (
                      <Volume2
                        className="w-6 h-6 text-blue-600 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Main Split Stage: Picture (Left) + Countdown / Answer (Right) */}
              <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                {/* Left: Crisp Emotion Picture Frame (Zero spoilers!) */}
                <div className="md:col-span-7 h-full flex items-center justify-center min-h-0">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentQuestion.uid}
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.25 }}
                      className="relative w-full h-full max-h-[460px] max-w-[600px] aspect-[4/3] rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 shadow-sm"
                    >
                      {renderIllustration(
                        currentQuestion.emotionId,
                        currentQuestion.variant,
                      )}
                      {phase === 'transition' && (
                        <div className="absolute inset-0 bg-white/80 backdrop-blur-[2px] flex items-center justify-center">
                          <p className="font-display font-bold text-2xl text-slate-700">
                            Next picture...
                          </p>
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Right: Prominent 10s Countdown OR Revealed Answer */}
                <div className="md:col-span-5 flex flex-col items-center justify-center gap-4">
                  <AnimatePresence mode="wait">
                    {phase === 'thinking' ? (
                      <motion.div
                        key="thinking-timer"
                        initial={{ opacity: 0, scale: 0.94 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="w-full max-w-[340px] flex flex-col items-center gap-4"
                      >
                        {/* Prominent Circular Countdown Ring */}
                        <div className="relative flex items-center justify-center">
                          <svg
                            className={`-rotate-90 ${
                              isTheaterFullscreen
                                ? 'w-48 h-48 sm:w-56 sm:h-56'
                                : 'w-40 h-40 sm:w-44 sm:h-44'
                            }`}
                            viewBox="0 0 150 150"
                          >
                            <circle
                              cx="75"
                              cy="75"
                              r={ringRadius}
                              fill="none"
                              stroke="#E2E8F0"
                              strokeWidth="12"
                            />
                            <circle
                              cx="75"
                              cy="75"
                              r={ringRadius}
                              fill="none"
                              stroke={isUrgentCountdown ? '#EA580C' : '#2563EB'}
                              strokeWidth="12"
                              strokeLinecap="round"
                              strokeDasharray={ringCircumference}
                              strokeDashoffset={strokeDashoffset}
                              className="transition-[stroke-dashoffset,stroke] duration-500 ease-linear"
                            />
                          </svg>

                          <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <motion.span
                              key={secondsLeft}
                              initial={{ scale: 1.12, opacity: 0.7 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{ duration: 0.18 }}
                              className={`font-display font-extrabold tabular-nums leading-none ${
                                isTheaterFullscreen
                                  ? 'text-7xl sm:text-8xl'
                                  : 'text-6xl sm:text-7xl'
                              } ${
                                isUrgentCountdown
                                  ? 'text-orange-600'
                                  : 'text-slate-900'
                              }`}
                            >
                              {secondsLeft}
                            </motion.span>
                            <span className="text-xs font-semibold text-slate-500 mt-1">
                              {isUrgentCountdown ? '准备回答!' : '思考时间'}
                            </span>
                          </div>
                        </div>

                        {/* Visual Step Blocks so young kids can count remaining seconds */}
                        <div
                          className="w-full flex items-center justify-center gap-1.5"
                          aria-label={`${secondsLeft} seconds remaining`}
                        >
                          {Array.from({ length: thinkSeconds }).map((_, i) => {
                            const active = i < secondsLeft;
                            return (
                              <span
                                key={i}
                                className={`h-3 flex-1 rounded-sm transition-colors duration-200 ${
                                  active
                                    ? isUrgentCountdown
                                      ? 'bg-orange-500'
                                      : 'bg-blue-600'
                                    : 'bg-slate-200'
                                }`}
                              />
                            );
                          })}
                        </div>

                        <p className="text-sm font-medium text-slate-500 text-center">
                          Look at the picture and say: &ldquo;I&apos;m ...&rdquo;
                        </p>
                      </motion.div>
                    ) : (
                      /* Answer Reveal State */
                      <motion.div
                        key="answer-reveal"
                        initial={{ opacity: 0, scale: 0.9, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{
                          type: 'spring',
                          stiffness: 360,
                          damping: 26,
                        }}
                        className="w-full max-w-[380px] flex flex-col items-center gap-4"
                      >
                        <div
                          className={`w-full rounded-2xl border-2 p-6 text-center shadow-sm ${emotion.bgClass} ${emotion.borderClass}`}
                        >
                          <div className="flex justify-center mb-3">
                            <span
                              className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-sm ${emotion.badgeBgClass}`}
                            >
                              <EmotionIcon
                                emotionId={emotion.id}
                                className="w-8 h-8"
                              />
                            </span>
                          </div>

                          <p className="text-xs font-semibold text-slate-500 mb-1">
                            Answer · 跟读答案
                          </p>
                          <div
                            className={`font-display font-extrabold tracking-tight leading-tight ${
                              isTheaterFullscreen
                                ? 'text-4xl sm:text-5xl'
                                : 'text-3xl sm:text-4xl'
                            } ${emotion.textClass}`}
                          >
                            {emotion.sentence}
                          </div>
                          <p className="text-base font-semibold text-slate-700 mt-2">
                            {emotion.word}（{emotion.zhMeaning}）
                          </p>
                        </div>

                        {showTprTip && (
                          <p className="text-xs sm:text-sm text-slate-600 text-center px-2">
                            动作引导：{emotion.tprTip}
                          </p>
                        )}

                        {/* Hold bar until next question */}
                        <div className="w-full flex items-center gap-3 text-xs font-medium text-slate-500 tabular-nums">
                          <span>下一题倒计时</span>
                          <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full bg-slate-400 transition-transform duration-500 origin-left"
                              style={{
                                transform: `scaleX(${
                                  revealSeconds > 0
                                    ? Math.max(0, secondsLeft / revealSeconds)
                                    : 0
                                })`,
                              }}
                            />
                          </div>
                          <span>{secondsLeft}s</span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Video Player Transport Controls Bar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 ${
          isTheaterFullscreen
            ? 'bg-slate-900 border-slate-800 text-white max-w-[1400px] mx-auto w-full'
            : 'bg-white border-slate-200 text-slate-800'
        }`}
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={phase === 'cover' ? onStartQuiz : onTogglePlay}
            disabled={phase === 'completed' || warmUpEmotion !== null}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            {isPlaying && phase !== 'cover' && phase !== 'completed' ? (
              <>
                <Pause className="w-4 h-4" />
                暂停
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                {phase === 'cover' ? '开始播放' : '继续播放'}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onPrev}
            disabled={
              phase === 'cover' || currentIndex === 0 || warmUpEmotion !== null
            }
            aria-label="上一题"
            className={`p-2.5 rounded-xl border transition-colors disabled:opacity-35 ${
              isTheaterFullscreen
                ? 'border-slate-700 hover:bg-slate-800 text-slate-200'
                : 'border-slate-200 hover:bg-slate-50 text-slate-700'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onNext}
            disabled={
              phase === 'cover' ||
              phase === 'completed' ||
              warmUpEmotion !== null
            }
            aria-label="下一题"
            className={`p-2.5 rounded-xl border transition-colors disabled:opacity-35 ${
              isTheaterFullscreen
                ? 'border-slate-700 hover:bg-slate-800 text-slate-200'
                : 'border-slate-200 hover:bg-slate-50 text-slate-700'
            }`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {phase === 'thinking' && !warmUpEmotion && (
            <button
              type="button"
              onClick={onRevealNow}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                isTheaterFullscreen
                  ? 'border-slate-700 hover:bg-slate-800 text-slate-200'
                  : 'border-slate-200 hover:bg-slate-50 text-slate-700'
              }`}
            >
              <Eye className="w-4 h-4" />
              立即看答案
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReplayVoice}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              isTheaterFullscreen
                ? 'border-slate-700 hover:bg-slate-800 text-slate-200'
                : 'border-slate-200 hover:bg-slate-50 text-slate-700'
            }`}
          >
            <Volume2 className="w-4 h-4" />
            重读当前句子
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? '取消静音' : '静音'}
            className={`p-2.5 rounded-xl border transition-colors ${
              isTheaterFullscreen
                ? 'border-slate-700 hover:bg-slate-800 text-slate-200'
                : 'border-slate-200 hover:bg-slate-50 text-slate-700'
            }`}
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4 text-rose-500" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              isTheaterFullscreen
                ? 'bg-white text-slate-900 hover:bg-slate-200'
                : 'bg-slate-900 text-white hover:bg-slate-800'
            }`}
          >
            {isTheaterFullscreen ? (
              <>
                <Minimize2 className="w-4 h-4" />
                退出全屏
              </>
            ) : (
              <>
                <Maximize2 className="w-4 h-4" />
                全屏课堂放映
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
