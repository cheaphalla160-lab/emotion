import { Eye, EyeOff, Shuffle, Volume2 } from 'lucide-react';
import {
  EMOTIONS,
  EMOTION_LIST,
  TRANSITION_SECONDS,
  calculateQuestionCount,
  formatDurationClock,
  type EmotionId,
  type QuizQuestion,
} from '../data/emotions';
import { EmotionIcon } from './EmotionIcon';

interface TeacherSidebarProps {
  targetMinutes: 3 | 4 | 5;
  thinkSeconds: number;
  revealSeconds: number;
  includeVectorVariants: boolean;
  voiceEnabled: boolean;
  soundFxEnabled: boolean;
  showTprTip: boolean;
  speechRate: number;
  selectedVoiceURI: string;
  availableVoices: SpeechSynthesisVoice[];
  playlist: QuizQuestion[];
  currentIndex: number;
  warmUpEmotion: EmotionId | null;
  hideQueueAnswers: boolean;
  onChangeTargetMinutes: (mins: 3 | 4 | 5) => void;
  onChangeThinkSeconds: (secs: number) => void;
  onChangeRevealSeconds: (secs: number) => void;
  onToggleVectorVariants: (val: boolean) => void;
  onToggleVoiceEnabled: (val: boolean) => void;
  onToggleSoundFxEnabled: (val: boolean) => void;
  onToggleTprTip: (val: boolean) => void;
  onChangeSpeechRate: (rate: number) => void;
  onChangeVoiceURI: (uri: string) => void;
  onReshuffle: () => void;
  onSelectQuestion: (idx: number) => void;
  onWarmUpSelect: (id: EmotionId) => void;
  onToggleHideQueueAnswers: () => void;
}

export function TeacherSidebar({
  targetMinutes,
  thinkSeconds,
  revealSeconds,
  includeVectorVariants,
  voiceEnabled,
  soundFxEnabled,
  showTprTip,
  speechRate,
  selectedVoiceURI,
  availableVoices,
  playlist,
  currentIndex,
  warmUpEmotion,
  hideQueueAnswers,
  onChangeTargetMinutes,
  onChangeThinkSeconds,
  onChangeRevealSeconds,
  onToggleVectorVariants,
  onToggleVoiceEnabled,
  onToggleSoundFxEnabled,
  onToggleTprTip,
  onChangeSpeechRate,
  onChangeVoiceURI,
  onReshuffle,
  onSelectQuestion,
  onWarmUpSelect,
  onToggleHideQueueAnswers,
}: TeacherSidebarProps) {
  const roundSeconds = thinkSeconds + revealSeconds + TRANSITION_SECONDS;

  return (
    <aside className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-200 overflow-hidden">
      {/* Section 1: Vocabulary Warm-up */}
      <section id="warmup" className="p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              词汇预习带读
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              点击单词卡片在大屏展示并示范朗读
            </p>
          </div>
          <span className="text-xs font-medium text-slate-400 tabular-nums">
            4 个核心词
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {EMOTION_LIST.map((em) => {
            const isActive = warmUpEmotion === em.id;
            return (
              <button
                key={em.id}
                type="button"
                onClick={() => onWarmUpSelect(em.id)}
                className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-left transition-colors ${
                  isActive
                    ? `${em.bgClass} ${em.borderClass} ${em.textClass}`
                    : 'border-slate-200 hover:bg-slate-50 text-slate-800'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <EmotionIcon emotionId={em.id} className="w-4 h-4 shrink-0" />
                  <div className="min-w-0">
                    <div className="font-display font-bold text-sm truncate">
                      {em.word}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {em.zhMeaning}
                    </div>
                  </div>
                </div>
                <Volume2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 2: 3-5 Min Duration & Rhythm */}
      <section id="settings" className="p-5 space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            视频时长与节奏
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            自动随机排列并平衡 4 个情绪词出现频率
          </p>
        </div>

        {/* 3 / 4 / 5 Minute Presets */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-600">
            <span>视频总时长</span>
            <span className="tabular-nums text-slate-500">
              当前 {playlist.length} 题 ·{' '}
              {formatDurationClock(playlist.length * roundSeconds)}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100">
            {([3, 4, 5] as const).map((mins) => {
              const count = calculateQuestionCount(
                mins,
                thinkSeconds,
                revealSeconds,
              );
              const active = targetMinutes === mins;
              return (
                <button
                  key={mins}
                  type="button"
                  onClick={() => onChangeTargetMinutes(mins)}
                  className={`py-2 px-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white text-blue-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {mins} 分钟 ({count}题)
                </button>
              );
            })}
          </div>
        </div>

        {/* Think Countdown Seconds */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-600">
            <span>提问思考倒计时</span>
            <span className="tabular-nums text-blue-700 font-semibold">
              {thinkSeconds} 秒
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1.5 p-1 rounded-xl bg-slate-100">
            {[5, 8, 10, 15].map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => onChangeThinkSeconds(sec)}
                className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors tabular-nums whitespace-nowrap ${
                  thinkSeconds === sec
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {sec}秒
              </button>
            ))}
          </div>
        </div>

        {/* Answer Reveal Hold */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-600">
            <span>答案跟读停留</span>
            <span className="tabular-nums text-slate-700 font-semibold">
              {revealSeconds} 秒
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100">
            {[3, 4, 6].map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => onChangeRevealSeconds(sec)}
                className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors tabular-nums whitespace-nowrap ${
                  revealSeconds === sec
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {sec}秒
              </button>
            ))}
          </div>
        </div>

        {/* Picture Variety */}
        <div className="space-y-1.5">
          <span className="block text-xs font-medium text-slate-600">
            题目配图模式
          </span>
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100">
            <button
              type="button"
              onClick={() => onToggleVectorVariants(true)}
              className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                includeVectorVariants
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              8 组丰富情景
            </button>
            <button
              type="button"
              onClick={() => onToggleVectorVariants(false)}
              className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                !includeVectorVariants
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              仅 4 张绘本主图
            </button>
          </div>
        </div>
      </section>

      {/* Section 3: Audio & Teaching Prompts */}
      <section className="p-5 space-y-3">
        <h2 className="text-base font-bold text-slate-900">语音与课堂引导</h2>

        <label className="flex items-center justify-between gap-3 cursor-pointer py-1">
          <span className="text-sm text-slate-700">自动英语朗读问句与答案</span>
          <input
            type="checkbox"
            checked={voiceEnabled}
            onChange={(e) => onToggleVoiceEnabled(e.target.checked)}
            className="w-4 h-4 accent-blue-600 rounded"
          />
        </label>

        <label className="flex items-center justify-between gap-3 cursor-pointer py-1">
          <span className="text-sm text-slate-700">倒计时滴答与揭晓音效</span>
          <input
            type="checkbox"
            checked={soundFxEnabled}
            onChange={(e) => onToggleSoundFxEnabled(e.target.checked)}
            className="w-4 h-4 accent-blue-600 rounded"
          />
        </label>

        <label className="flex items-center justify-between gap-3 cursor-pointer py-1">
          <span className="text-sm text-slate-700">揭晓时显示 TPR 动作提示</span>
          <input
            type="checkbox"
            checked={showTprTip}
            onChange={(e) => onToggleTprTip(e.target.checked)}
            className="w-4 h-4 accent-blue-600 rounded"
          />
        </label>

        {voiceEnabled && (
          <div className="pt-1 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-600">朗读语速</span>
              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-100">
                <button
                  type="button"
                  onClick={() => onChangeSpeechRate(0.8)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    speechRate === 0.8
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  慢速 0.8x
                </button>
                <button
                  type="button"
                  onClick={() => onChangeSpeechRate(0.95)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    speechRate === 0.95
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  标准
                </button>
              </div>
            </div>

            {availableVoices.length > 0 && (
              <div className="space-y-1">
                <label
                  htmlFor="voice-select"
                  className="block text-xs font-medium text-slate-600"
                >
                  英语发音音色
                </label>
                <select
                  id="voice-select"
                  value={selectedVoiceURI}
                  onChange={(e) => onChangeVoiceURI(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">自动匹配清晰英语声线</option>
                  {availableVoices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Section 4: Randomized Playlist */}
      <section id="playlist" className="p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              随机出题顺序
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              点击任意序号可直接跳转练习
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleHideQueueAnswers}
              title={hideQueueAnswers ? '显示列表答案' : '防剧透隐藏答案'}
              aria-label={hideQueueAnswers ? '显示列表答案' : '防剧透隐藏答案'}
              className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors"
            >
              {hideQueueAnswers ? (
                <EyeOff className="w-3.5 h-3.5" />
              ) : (
                <Eye className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={onReshuffle}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Shuffle className="w-3.5 h-3.5" />
              重新洗牌
            </button>
          </div>
        </div>

        <div className="max-h-[260px] overflow-y-auto divide-y divide-slate-100 rounded-xl border border-slate-200">
          {playlist.map((q, idx) => {
            const em = EMOTIONS[q.emotionId];
            const isCurrent = idx === currentIndex;
            return (
              <button
                key={q.uid}
                type="button"
                onClick={() => onSelectQuestion(idx)}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2 text-left text-xs transition-colors ${
                  isCurrent
                    ? 'bg-blue-50 text-blue-900 font-semibold'
                    : 'hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums w-5 shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  {hideQueueAnswers ? (
                    <span className="text-slate-500 truncate">
                      随机题目 #{idx + 1}
                    </span>
                  ) : (
                    <>
                      <EmotionIcon
                        emotionId={q.emotionId}
                        className="w-3.5 h-3.5 shrink-0 text-slate-600"
                      />
                      <span className="truncate font-medium">
                        {em.sentence}
                      </span>
                    </>
                  )}
                </div>
                <span className="text-[11px] text-slate-400 shrink-0">
                  {q.variant === 'storybook' ? '绘本图' : '情景图'}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </aside>
  );
}
