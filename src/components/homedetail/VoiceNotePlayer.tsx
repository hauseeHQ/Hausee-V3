import { useState, useRef } from 'react';
import { Play, Pause, Mic } from 'lucide-react';

interface VoiceNote {
  id: string;
  signedUrl: string | null;
  duration_seconds?: number;
  created_at: string;
}

interface VoiceNotePlayerProps {
  voiceNotes: VoiceNote[];
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function SingleVoiceNotePlayer({ voiceNote }: { voiceNote: VoiceNote }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handlePlayPause = () => {
    if (!audioRef.current || !voiceNote.signedUrl) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };

  if (!voiceNote.signedUrl) return null;

  const duration = voiceNote.duration_seconds || 0;
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="flex items-center gap-3 bg-gray-50 rounded-lg p-3">
      <audio
        ref={audioRef}
        src={voiceNote.signedUrl}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
        preload="metadata"
      />
      <button
        onClick={handlePlayPause}
        className="w-8 h-8 flex items-center justify-center bg-primary-400 text-white rounded-full hover:bg-primary-500 transition-colors flex-shrink-0"
      >
        {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
      </button>
      <div className="flex-1 min-w-0">
        <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-primary-400 transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex items-center justify-between mt-1">
          <span className="text-xs text-gray-500">
            {formatDuration(isPlaying ? currentTime : duration)}
          </span>
          <span className="text-xs text-gray-400">
            {formatDate(voiceNote.created_at)}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function VoiceNotePlayer({ voiceNotes }: VoiceNotePlayerProps) {
  const validNotes = voiceNotes.filter((n) => n.signedUrl);

  if (validNotes.length === 0) {
    return null;
  }

  return (
    <div className="mt-4 pt-4 border-t border-gray-100">
      <div className="flex items-center gap-2 mb-3">
        <Mic className="w-4 h-4 text-gray-500" />
        <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
          Voice Notes ({validNotes.length})
        </span>
      </div>
      <div className="space-y-2">
        {validNotes.map((voiceNote) => (
          <SingleVoiceNotePlayer key={voiceNote.id} voiceNote={voiceNote} />
        ))}
      </div>
    </div>
  );
}
