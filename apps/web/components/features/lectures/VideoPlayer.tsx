'use client';
import { useState } from 'react';
import { Play, ExternalLink } from 'lucide-react';
import type { Lecture } from '@/types';
import { Button } from '@/components/ui/Button';

interface Props { lecture: Lecture; signedUrl?: string; }

function isYouTube(url: string) {
  return /youtube\.com|youtu\.be/.test(url);
}
function getYouTubeEmbedUrl(url: string) {
  const match = url.match(/(?:v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return match ? `https://www.youtube.com/embed/${match[1]}?autoplay=1` : null;
}

export default function VideoPlayer({ lecture, signedUrl }: Props) {
  const [playing, setPlaying] = useState(false);
  const videoUrl = signedUrl ?? lecture.video_url;

  if (!videoUrl) {
    return (
      <div className="aspect-video bg-gray-100 rounded-xl flex items-center justify-center">
        <p className="text-gray-400">No video available</p>
      </div>
    );
  }

  if (isYouTube(videoUrl)) {
    const embedUrl = getYouTubeEmbedUrl(videoUrl);
    if (embedUrl) {
      return (
        <div className="aspect-video rounded-xl overflow-hidden bg-black">
          {playing ? (
            <iframe src={embedUrl} className="w-full h-full" allow="autoplay; fullscreen" allowFullScreen />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-900 cursor-pointer" onClick={() => setPlaying(true)}>
              <div className="w-16 h-16 rounded-full bg-red-600 flex items-center justify-center hover:bg-red-500 transition-colors">
                <Play size={28} className="text-white ml-1" fill="white" />
              </div>
            </div>
          )}
        </div>
      );
    }
  }

  return (
    <div className="space-y-3">
      <div className="aspect-video rounded-xl overflow-hidden bg-black">
        <video src={videoUrl} controls className="w-full h-full" />
      </div>
      <a href={videoUrl} target="_blank" rel="noopener noreferrer">
        <Button variant="ghost" size="sm" className="flex items-center gap-2">
          <ExternalLink size={14} /> Open in new tab
        </Button>
      </a>
    </div>
  );
}
