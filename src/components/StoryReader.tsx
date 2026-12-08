import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Edit3,
  Share2,
  Star,
} from 'lucide-react';
import { GENRE_PALETTE } from '../lib/genrePalette';
import type { ReaderFontSize, ReaderPaperTheme, Story } from '../types';
import { EditorialPlate } from './EditorialPlate';

interface StoryReaderProps {
  story: Story;
  nextStory: Story | null;
  isSaved: boolean;
  isCurator: boolean;
  onBack: () => void;
  onToggleSave: (storyId: string) => void;
  onSelectNext: (story: Story) => void;
  onEditAsCurator: (story: Story) => void;
  onToggleFeatured: (story: Story) => void;
}

const PAPER_THEMES: Record<
  ReaderPaperTheme,
  { label: string; bg: string; text: string; muted: string; border: string; card: string }
> = {
  alabaster: {
    label: 'Alabaster',
    bg: 'bg-[#FAF9F6]',
    text: 'text-[#18181B]',
    muted: 'text-stone-500',
    border: 'border-stone-200',
    card: 'bg-white',
  },
  sepia: {
    label: 'Sepia',
    bg: 'bg-[#F4EFE4]',
    text: 'text-[#292218]',
    muted: 'text-[#6E6251]',
    border: 'border-[#DFD6C3]',
    card: 'bg-[#F9F6EE]',
  },
  night: {
    label: 'Night',
    bg: 'bg-[#121211]',
    text: 'text-[#E7E5E4]',
    muted: 'text-[#A8A29E]',
    border: 'border-[#292524]',
    card: 'bg-[#1C1917]',
  },
};

const FONT_SIZE_CLASSES: Record<ReaderFontSize, string> = {
  compact: 'text-[16px] sm:text-[17px]',
  standard: 'text-[18px] sm:text-[19px]',
  large: 'text-[20px] sm:text-[21px]',
};

export function StoryReader({
  story,
  nextStory,
  isSaved,
  isCurator,
  onBack,
  onToggleSave,
  onSelectNext,
  onEditAsCurator,
  onToggleFeatured,
}: StoryReaderProps) {
  const [paperTheme, setPaperTheme] = useState<ReaderPaperTheme>('alabaster');
  const [fontSize, setFontSize] = useState<ReaderFontSize>('standard');
  const [progress, setProgress] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [story.id]);

  useEffect(() => {
    function updateScroll() {
      const docEl = document.documentElement;
      const total = docEl.scrollHeight - window.innerHeight;
      if (total <= 0) {
        setProgress(1);
        return;
      }
      setProgress(Math.min(1, Math.max(0, window.scrollY / total)));
    }
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateScroll);
  }, [story.id]);

  const theme = PAPER_THEMES[paperTheme];
  const genreTheme = GENRE_PALETTE[story.genre];
  const paragraphs = story.body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const publishedDate =
    story.publishedAt && typeof story.publishedAt.toDate === 'function'
      ? story.publishedAt.toDate().toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        })
      : 'Recent Edition';

  const handleCopyShare = async () => {
    const shareUrl = `${window.location.origin}/?story=${encodeURIComponent(story.id)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-200 ${theme.bg} ${theme.text}`}>
      {/* Reading Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-[3px] z-50 pointer-events-none bg-transparent">
        <div
          className="h-full bg-gradient-to-r from-[#1D4ED8] via-[#0F766E] to-[#D97706] origin-left transition-transform duration-100"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      {/* Reader Utility Strip */}
      <div className={`border-b ${theme.border}`}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className={`text-sm font-medium flex items-center gap-2 hover:opacity-75 transition-opacity cursor-pointer`}
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Anthology</span>
          </button>

          <div className="flex flex-wrap items-center gap-3">
            {/* Paper Surface Switch */}
            <div
              className={`flex items-center p-0.5 rounded-lg border ${theme.border} ${theme.card}`}
              role="group"
              aria-label="Paper tone"
            >
              {(['alabaster', 'sepia', 'night'] as ReaderPaperTheme[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setPaperTheme(mode)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    paperTheme === mode
                      ? 'bg-[#1D4ED8] text-white'
                      : `${theme.muted} hover:opacity-80`
                  }`}
                >
                  {PAPER_THEMES[mode].label}
                </button>
              ))}
            </div>

            {/* Text Size Switch */}
            <div
              className={`flex items-center p-0.5 rounded-lg border ${theme.border} ${theme.card}`}
              role="group"
              aria-label="Reading text size"
            >
              {(
                [
                  { id: 'compact', label: 'A-' },
                  { id: 'standard', label: 'A' },
                  { id: 'large', label: 'A+' },
                ] as { id: ReaderFontSize; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFontSize(item.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    fontSize === item.id
                      ? 'bg-[#1D4ED8] text-white'
                      : `${theme.muted} hover:opacity-80`
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onToggleSave(story.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border ${theme.border} ${theme.card} flex items-center gap-1.5 cursor-pointer`}
            >
              <Bookmark className="w-3.5 h-3.5" fill={isSaved ? 'currentColor' : 'none'} />
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>

            <button
              type="button"
              onClick={() => void handleCopyShare()}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border ${theme.border} ${theme.card} flex items-center gap-1.5 cursor-pointer`}
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Article Canvas */}
      <article className="max-w-3xl mx-auto px-4 sm:px-6 pt-12 pb-20">
        <header className="mb-10">
          <div className={`flex flex-wrap items-center gap-2 text-xs ${theme.muted} mb-4`}>
            <span className={paperTheme === 'night' ? 'text-blue-300 font-medium' : `${genreTheme.text} font-medium`}>
              {story.genre}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{story.readTimeMinutes} min read</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{story.wordCount.toLocaleString()} words</span>
            <span aria-hidden="true">·</span>
            <span>{publishedDate}</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl font-semibold leading-[1.14] tracking-tight mb-4">
            {story.title}
          </h1>

          {story.deck && (
            <p className={`text-lg sm:text-xl leading-relaxed ${theme.muted} mb-6`}>
              {story.deck}
            </p>
          )}

          <div className={`pt-5 border-t ${theme.border} flex flex-wrap items-center justify-between gap-4`}>
            <p className="text-sm font-medium">
              By <span className="font-serif text-base">{story.authorName}</span>
            </p>

            {isCurator && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleFeatured(story)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border ${theme.border} ${theme.card} flex items-center gap-1.5 cursor-pointer`}
                >
                  <Star
                    className="w-3.5 h-3.5"
                    fill={story.featured ? 'currentColor' : 'none'}
                  />
                  <span>{story.featured ? 'Lead Story' : 'Feature as Lead'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onEditAsCurator(story)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border ${theme.border} ${theme.card} flex items-center gap-1.5 cursor-pointer`}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Story</span>
                </button>
              </div>
            )}
          </div>
        </header>

        {story.contentWarning && (
          <div className={`mb-8 p-4 rounded-xl border ${theme.border} ${theme.card}`}>
            <p className="text-xs font-medium uppercase tracking-wider mb-1 opacity-75">
              Reader Advisory
            </p>
            <p className={`text-sm ${theme.muted}`}>{story.contentWarning}</p>
          </div>
        )}

        {story.coverImage && (
          <figure className="mb-12">
            <div className={`rounded-xl overflow-hidden border ${theme.border}`}>
              <EditorialPlate
                coverImage={story.coverImage}
                title={story.title}
                genre={story.genre}
                authorName={story.authorName}
                aspectClass="aspect-[16/9]"
              />
            </div>
          </figure>
        )}

        {/* Long-form Story Prose */}
        <div
          className={`max-w-[65ch] mx-auto font-serif leading-[1.82] space-y-6 ${FONT_SIZE_CLASSES[fontSize]}`}
        >
          {paragraphs.map((para, idx) => (
            <p
              key={idx}
              className={idx === 0 ? (paperTheme === 'night' ? 'drop-cap-night' : 'drop-cap') : ''}
            >
              {para}
            </p>
          ))}
        </div>

        {/* Author Closing Note */}
        {story.authorNote && (
          <aside className={`max-w-[65ch] mx-auto mt-14 pt-8 border-t ${theme.border}`}>
            <p className={`text-xs tracking-widest uppercase ${theme.muted} mb-2`}>
              Author&apos;s Note
            </p>
            <p className={`text-sm italic font-serif leading-relaxed ${theme.muted}`}>
              {story.authorNote}
            </p>
          </aside>
        )}

        {/* End Ornament & Next Story */}
        <footer className={`max-w-[65ch] mx-auto mt-14 pt-8 border-t ${theme.border}`}>
          {nextStory ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className={`text-xs uppercase tracking-widest ${theme.muted} mb-1`}>
                  Continue Reading
                </p>
                <p className="font-serif text-xl font-semibold">{nextStory.title}</p>
                <p className={`text-xs ${theme.muted} mt-0.5`}>
                  By {nextStory.authorName} · {nextStory.readTimeMinutes} min read
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectNext(nextStory)}
                className="px-4 py-2 text-sm font-medium text-white bg-[#1E3A8A] rounded-lg hover:bg-[#172554] transition-colors flex items-center gap-2 self-start sm:self-center cursor-pointer"
              >
                <span>Next Story</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onBack}
              className={`px-4 py-2 text-sm font-medium rounded-lg border ${theme.border} ${theme.card} cursor-pointer`}
            >
              Return to Anthology
            </button>
          )}
        </footer>
      </article>
    </div>
  );
}
