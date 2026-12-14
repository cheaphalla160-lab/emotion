import { useCallback, useEffect, useState } from 'react';
import {
  EMOTIONS,
  TRANSITION_SECONDS,
  generateQuizPlaylist,
  type EmotionId,
  type QuizQuestion,
} from './data/emotions';
import {
  getEnglishVoices,
  playCompletionFanfare,
  playCountdownTick,
  playQuestionChime,
  playRevealChime,
  speakEnglish,
  stopSpeaking,
  unlockAudioContext,
} from './utils/audioEngine';
import { QuizStage, type QuizPhase } from './components/QuizStage';
import { TeacherSidebar } from './components/TeacherSidebar';

export default function App() {
  // Teacher prep settings
  const [targetMinutes, setTargetMinutes] = useState<3 | 4 | 5>(4);
  const [thinkSeconds, setThinkSeconds] = useState<number>(10);
  const [revealSeconds, setRevealSeconds] = useState<number>(4);
  const [includeVectorVariants, setIncludeVectorVariants] =
    useState<boolean>(true);
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(true);
  const [soundFxEnabled, setSoundFxEnabled] = useState<boolean>(true);
  const [showTprTip, setShowTprTip] = useState<boolean>(true);
  const [speechRate, setSpeechRate] = useState<number>(0.8);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>('');
  const [availableVoices, setAvailableVoices] = useState<
    SpeechSynthesisVoice[]
  >([]);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [hideQueueAnswers, setHideQueueAnswers] = useState<boolean>(false);

  // Quiz playback state
  const [playlist, setPlaylist] = useState<QuizQuestion[]>(() =>
    generateQuizPlaylist(4, 10, 4, true),
  );
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [phase, setPhase] = useState<QuizPhase>('cover');
  const [secondsLeft, setSecondsLeft] = useState<number>(10);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [warmUpEmotion, setWarmUpEmotion] = useState<EmotionId | null>(null);

  // Load Web Speech English voices
  useEffect(() => {
    const syncVoices = () => {
      setAvailableVoices(getEnglishVoices());
    };
    syncVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = syncVoices;
    }
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = null;
      }
      stopSpeaking();
    };
  }, []);

  const speakIfAllowed = useCallback(
    (text: string) => {
      if (!voiceEnabled || isMuted) return;
      speakEnglish(text, {
        rate: speechRate,
        voiceURI: selectedVoiceURI || undefined,
      });
    },
    [voiceEnabled, isMuted, speechRate, selectedVoiceURI],
  );

  const launchQuestionAt = useCallback(
    (index: number, list: QuizQuestion[] = playlist) => {
      if (!list[index]) return;
      unlockAudioContext();
      setWarmUpEmotion(null);
      setCurrentIndex(index);
      setPhase('thinking');
      setSecondsLeft(thinkSeconds);
      setIsPlaying(true);

      if (!isMuted && soundFxEnabled) {
        playQuestionChime();
      }
      window.setTimeout(() => {
        speakIfAllowed('How are you today?');
      }, 160);
    },
    [playlist, thinkSeconds, isMuted, soundFxEnabled, speakIfAllowed],
  );

  const regeneratePlaylist = useCallback(
    (
      nextMins: 3 | 4 | 5,
      nextThink: number,
      nextReveal: number,
      nextVariants: boolean,
      autoStart = false,
    ) => {
      stopSpeaking();
      const fresh = generateQuizPlaylist(
        nextMins,
        nextThink,
        nextReveal,
        nextVariants,
      );
      setPlaylist(fresh);
      setCurrentIndex(0);
      if (autoStart) {
        unlockAudioContext();
        setWarmUpEmotion(null);
        setPhase('thinking');
        setSecondsLeft(nextThink);
        setIsPlaying(true);
        if (!isMuted && soundFxEnabled) {
          playQuestionChime();
        }
        window.setTimeout(() => {
          if (voiceEnabled && !isMuted) {
            speakEnglish('How are you today?', {
              rate: speechRate,
              voiceURI: selectedVoiceURI || undefined,
            });
          }
        }, 160);
      } else {
        setPhase('cover');
        setSecondsLeft(nextThink);
        setIsPlaying(false);
      }
    },
    [isMuted, soundFxEnabled, voiceEnabled, speechRate, selectedVoiceURI],
  );

  const handleRevealNow = useCallback(() => {
    const q = playlist[currentIndex];
    if (!q) return;
    unlockAudioContext();
    setPhase('reveal');
    setSecondsLeft(revealSeconds);

    if (!isMuted && soundFxEnabled) {
      playRevealChime(q.emotionId);
    }
    window.setTimeout(() => {
      speakIfAllowed(EMOTIONS[q.emotionId].sentence);
    }, 180);
  }, [playlist, currentIndex, revealSeconds, isMuted, soundFxEnabled, speakIfAllowed]);

  // Core 1-second timer tick loop
  useEffect(() => {
    if (!isPlaying || warmUpEmotion !== null) return;
    if (phase === 'cover' || phase === 'completed') return;

    const timerId = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) {
          const next = prev - 1;
          if (phase === 'thinking' && !isMuted && soundFxEnabled) {
            playCountdownTick(next <= 3);
          }
          return next;
        }
        return 0;
      });
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [isPlaying, phase, warmUpEmotion, isMuted, soundFxEnabled]);

  // Handle phase transitions when secondsLeft hits 0
  useEffect(() => {
    if (!isPlaying || warmUpEmotion !== null) return;
    if (secondsLeft !== 0) return;

    if (phase === 'thinking') {
      handleRevealNow();
      return;
    }

    if (phase === 'reveal') {
      if (currentIndex + 1 >= playlist.length) {
        setPhase('completed');
        setIsPlaying(false);
        if (!isMuted && soundFxEnabled) {
          playCompletionFanfare();
        }
      } else {
        setPhase('transition');
        setSecondsLeft(TRANSITION_SECONDS);
      }
      return;
    }

    if (phase === 'transition') {
      launchQuestionAt(currentIndex + 1);
    }
  }, [
    secondsLeft,
    isPlaying,
    phase,
    warmUpEmotion,
    currentIndex,
    playlist.length,
    isMuted,
    soundFxEnabled,
    handleRevealNow,
    launchQuestionAt,
  ]);

  const handleTogglePlay = useCallback(() => {
    unlockAudioContext();
    setIsPlaying((prev) => {
      const next = !prev;
      if (!next) {
        stopSpeaking();
      }
      return next;
    });
  }, []);

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      launchQuestionAt(currentIndex - 1);
    }
  }, [currentIndex, launchQuestionAt]);

  const handleNext = useCallback(() => {
    if (currentIndex + 1 < playlist.length) {
      launchQuestionAt(currentIndex + 1);
    } else {
      stopSpeaking();
      setPhase('completed');
      setIsPlaying(false);
    }
  }, [currentIndex, playlist.length, launchQuestionAt]);

  const handleReplayVoice = useCallback(() => {
    unlockAudioContext();
    if (warmUpEmotion) {
      speakEnglish(
        `How are you today? ${EMOTIONS[warmUpEmotion].sentence}`,
        {
          rate: speechRate,
          voiceURI: selectedVoiceURI || undefined,
        },
      );
      return;
    }
    const q = playlist[currentIndex];
    if (!q) return;
    if (phase === 'reveal') {
      speakEnglish(EMOTIONS[q.emotionId].sentence, {
        rate: speechRate,
        voiceURI: selectedVoiceURI || undefined,
      });
    } else {
      speakEnglish('How are you today?', {
        rate: speechRate,
        voiceURI: selectedVoiceURI || undefined,
      });
    }
  }, [
    warmUpEmotion,
    playlist,
    currentIndex,
    phase,
    speechRate,
    selectedVoiceURI,
  ]);

  const handleWarmUpSelect = useCallback(
    (id: EmotionId) => {
      unlockAudioContext();
      setIsPlaying(false);
      setWarmUpEmotion(id);
      if (!isMuted && voiceEnabled) {
        speakEnglish(`How are you today? ${EMOTIONS[id].sentence}`, {
          rate: speechRate,
          voiceURI: selectedVoiceURI || undefined,
        });
      }
    },
    [isMuted, voiceEnabled, speechRate, selectedVoiceURI],
  );

  // Classroom keyboard shortcuts (Space = Play/Pause, Arrows = Prev/Next, R = Reveal)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'TEXTAREA')
      ) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        if (phase === 'cover') {
          launchQuestionAt(0);
        } else if (phase !== 'completed' && warmUpEmotion === null) {
          handleTogglePlay();
        }
      } else if (e.code === 'ArrowRight') {
        if (phase !== 'cover' && phase !== 'completed' && warmUpEmotion === null) {
          e.preventDefault();
          handleNext();
        }
      } else if (e.code === 'ArrowLeft') {
        if (phase !== 'cover' && currentIndex > 0 && warmUpEmotion === null) {
          e.preventDefault();
          handlePrev();
        }
      } else if (e.code === 'KeyR') {
        if (phase === 'thinking' && warmUpEmotion === null) {
          e.preventDefault();
          handleRevealNow();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    phase,
    warmUpEmotion,
    currentIndex,
    launchQuestionAt,
    handleTogglePlay,
    handleNext,
    handlePrev,
    handleRevealNow,
  ]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar Contract: 3 clean zones separated by gap-8 */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#stage"
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            How Are You Today?
          </a>

          <nav
            aria-label="备课导航"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#stage"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              问答舞台
            </a>
            <a
              href="#warmup"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              词汇预习
            </a>
            <a
              href="#settings"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              时长设置
            </a>
            <a
              href="#playlist"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              随机题序
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() =>
                regeneratePlaylist(
                  targetMinutes,
                  thinkSeconds,
                  revealSeconds,
                  includeVectorVariants,
                  true,
                )
              }
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
            >
              随机开始上课
            </button>
          </div>
        </div>
      </header>

      {/* Main Two-Zone Classroom Sandbox Layout */}
      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left / Primary Zone: 16:9 Classroom Quiz Video Stage */}
          <div id="stage" className="lg:col-span-8">
            <QuizStage
              playlist={playlist}
              currentIndex={currentIndex}
              phase={phase}
              secondsLeft={secondsLeft}
              thinkSeconds={thinkSeconds}
              revealSeconds={revealSeconds}
              targetMinutes={targetMinutes}
              isPlaying={isPlaying}
              isMuted={isMuted}
              voiceEnabled={voiceEnabled}
              showTprTip={showTprTip}
              warmUpEmotion={warmUpEmotion}
              onStartQuiz={() => launchQuestionAt(0)}
              onTogglePlay={handleTogglePlay}
              onPrev={handlePrev}
              onNext={handleNext}
              onRevealNow={handleRevealNow}
              onReplayVoice={handleReplayVoice}
              onToggleMute={() => {
                setIsMuted((prev) => {
                  const next = !prev;
                  if (next) stopSpeaking();
                  return next;
                });
              }}
              onReshuffleAndStart={() =>
                regeneratePlaylist(
                  targetMinutes,
                  thinkSeconds,
                  revealSeconds,
                  includeVectorVariants,
                  true,
                )
              }
              onBackToCover={() => {
                stopSpeaking();
                setIsPlaying(false);
                setPhase('cover');
                setCurrentIndex(0);
                setSecondsLeft(thinkSeconds);
              }}
              onClearWarmUp={() => {
                stopSpeaking();
                setWarmUpEmotion(null);
              }}
            />

            {/* Subtle Keyboard Shortcut Hint for Classroom Clickers */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 px-1">
              <span>
                课堂快捷键：空格键 暂停/继续 · 左右方向键 切换题目 · R 键 提前看答案
              </span>
              <span className="tabular-nums">
                当前配置：{targetMinutes} 分钟模式 · 每题 {thinkSeconds}s 思考 +{' '}
                {revealSeconds}s 答案
              </span>
            </div>
          </div>

          {/* Right / Teacher Lesson Prep Sidebar */}
          <div className="lg:col-span-4">
            <TeacherSidebar
              targetMinutes={targetMinutes}
              thinkSeconds={thinkSeconds}
              revealSeconds={revealSeconds}
              includeVectorVariants={includeVectorVariants}
              voiceEnabled={voiceEnabled}
              soundFxEnabled={soundFxEnabled}
              showTprTip={showTprTip}
              speechRate={speechRate}
              selectedVoiceURI={selectedVoiceURI}
              availableVoices={availableVoices}
              playlist={playlist}
              currentIndex={currentIndex}
              warmUpEmotion={warmUpEmotion}
              hideQueueAnswers={hideQueueAnswers}
              onChangeTargetMinutes={(mins) => {
                setTargetMinutes(mins);
                regeneratePlaylist(
                  mins,
                  thinkSeconds,
                  revealSeconds,
                  includeVectorVariants,
                  false,
                );
              }}
              onChangeThinkSeconds={(secs) => {
                setThinkSeconds(secs);
                regeneratePlaylist(
                  targetMinutes,
                  secs,
                  revealSeconds,
                  includeVectorVariants,
                  false,
                );
              }}
              onChangeRevealSeconds={(secs) => {
                setRevealSeconds(secs);
                regeneratePlaylist(
                  targetMinutes,
                  thinkSeconds,
                  secs,
                  includeVectorVariants,
                  false,
                );
              }}
              onToggleVectorVariants={(val) => {
                setIncludeVectorVariants(val);
                regeneratePlaylist(
                  targetMinutes,
                  thinkSeconds,
                  revealSeconds,
                  val,
                  false,
                );
              }}
              onToggleVoiceEnabled={setVoiceEnabled}
              onToggleSoundFxEnabled={setSoundFxEnabled}
              onToggleTprTip={setShowTprTip}
              onChangeSpeechRate={setSpeechRate}
              onChangeVoiceURI={setSelectedVoiceURI}
              onReshuffle={() =>
                regeneratePlaylist(
                  targetMinutes,
                  thinkSeconds,
                  revealSeconds,
                  includeVectorVariants,
                  false,
                )
              }
              onSelectQuestion={(idx) => launchQuestionAt(idx)}
              onWarmUpSelect={handleWarmUpSelect}
              onToggleHideQueueAnswers={() =>
                setHideQueueAnswers((prev) => !prev)
              }
            />
          </div>
        </div>
      </main>
    </div>
  );
}
