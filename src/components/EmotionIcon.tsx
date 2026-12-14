import { Angry, Frown, AlertCircle, Smile } from 'lucide-react';
import type { EmotionId } from '../data/emotions';

interface EmotionIconProps {
  emotionId: EmotionId;
  className?: string;
}

export function EmotionIcon({
  emotionId,
  className = 'w-5 h-5',
}: EmotionIconProps) {
  switch (emotionId) {
    case 'happy':
      return <Smile className={className} aria-hidden="true" />;
    case 'sad':
      return <Frown className={className} aria-hidden="true" />;
    case 'nervous':
      return <AlertCircle className={className} aria-hidden="true" />;
    case 'angry':
      return <Angry className={className} aria-hidden="true" />;
  }
}
