import { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { GENRE_PALETTE } from '../lib/genrePalette';
import type { StoryGenre } from '../types';

interface EditorialPlateProps {
  coverImage: string;
  title: string;
  genre: StoryGenre;
  authorName: string;
  aspectClass?: string;
  className?: string;
}

export function EditorialPlate({
  coverImage,
  title,
  genre,
  authorName,
  aspectClass = 'aspect-[4/3]',
  className = '',
}: EditorialPlateProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const theme = GENRE_PALETTE[genre];

  if (coverImage && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-stone-100 ${aspectClass} ${className}`}>
        <img
          src={coverImage}
          alt={`Editorial illustration for ${title}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden ${theme.plateBg} border-b ${theme.plateBorder} flex flex-col justify-between p-6 ${aspectClass} ${className}`}
    >
      <div className={`absolute top-0 left-0 right-0 h-1 ${theme.topRule}`} />
      <div className={`flex items-center justify-between text-xs font-medium ${theme.text}`}>
        <span>{genre}</span>
        <BookOpen className="w-4 h-4 opacity-80" aria-hidden="true" />
      </div>
      <div className="my-auto py-3">
        <p className={`font-serif text-lg sm:text-xl font-semibold ${theme.plateInk} leading-snug line-clamp-3`}>
          {title}
        </p>
      </div>
      <div className={`pt-3 border-t ${theme.plateBorder} flex items-center justify-between text-xs ${theme.plateInk}/80`}>
        <span className="truncate font-medium">{authorName}</span>
        <span className="font-mono text-[11px] uppercase tracking-wider opacity-75">
          Folio Plate
        </span>
      </div>
    </div>
  );
}
