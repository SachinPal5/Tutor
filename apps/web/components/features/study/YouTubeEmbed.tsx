interface Props {
  url: string;
  title?: string;
}

function extractYouTubeId(url: string): string | null {
  const patterns = [
    /youtu\.be\/([^?&#]+)/,
    /[?&]v=([^&#]+)/,
    /youtube\.com\/embed\/([^?&#]+)/,
    /youtube\.com\/shorts\/([^?&#]+)/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  return null;
}

export default function YouTubeEmbed({ url, title }: Props) {
  const videoId = extractYouTubeId(url);

  if (!videoId) {
    return (
      <a href={url} target="_blank" rel="noreferrer" className="text-red-600 hover:underline text-sm">
        {title ?? url}
      </a>
    );
  }

  return (
    <div className="aspect-video w-full rounded-xl overflow-hidden shadow-md">
      <iframe
        src={`https://www.youtube.com/embed/${videoId}`}
        title={title ?? 'YouTube Lecture'}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className="w-full h-full border-0"
      />
    </div>
  );
}
