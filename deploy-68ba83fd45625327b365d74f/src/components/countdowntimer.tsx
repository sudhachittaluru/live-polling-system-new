import { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

interface CountdownTimerProps {
  startTime: string;
  timeLimit: number;
  onTimeUp: () => void;
  className?: string;
}

export const CountdownTimer = ({ startTime, timeLimit, onTimeUp, className }: CountdownTimerProps) => {
  const [timeLeft, setTimeLeft] = useState(timeLimit);

  useEffect(() => {
    const start = new Date(startTime).getTime();
    const now = new Date().getTime();
    const elapsed = Math.floor((now - start) / 1000);
    const remaining = Math.max(0, timeLimit - elapsed);
    
    setTimeLeft(remaining);

    if (remaining === 0) {
      onTimeUp();
      return;
    }

    const timer = setInterval(() => {
      const currentTime = new Date().getTime();
      const currentElapsed = Math.floor((currentTime - start) / 1000);
      const currentRemaining = Math.max(0, timeLimit - currentElapsed);
      
      setTimeLeft(currentRemaining);
      
      if (currentRemaining === 0) {
        clearInterval(timer);
        onTimeUp();
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [startTime, timeLimit, onTimeUp]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getColorClass = () => {
    const percentage = (timeLeft / timeLimit) * 100;
    if (percentage > 50) return 'text-poll-success';
    if (percentage > 20) return 'text-poll-warning';
    return 'text-destructive';
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Clock className={`h-5 w-5 ${getColorClass()}`} />
      <span className={`font-mono text-lg font-bold ${getColorClass()}`}>
        {formatTime(timeLeft)}
      </span>
      {timeLeft <= 10 && timeLeft > 0 && (
        <span className="text-xs text-destructive animate-pulse">
          Time running out!
        </span>
      )}
    </div>
  );
};