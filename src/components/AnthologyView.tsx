import { useMemo, useState } from 'react';
import { ArrowRight, Bookmark, BookOpen, PenLine, Search, Sparkles } from 'lucide-react';
import { GENRE_PALETTE } from '../lib/genrePalette';
import { STORY_GENRES } from '../lib/validation';
import type { Story, StoryGenre } from '../types';
import { EditorialPlate } from './EditorialPlate';

interface AnthologyViewProps {
  stories: Story[];
  loading: boolean;
  savedIds: string[];
  mode: 'anthology' | 'saved';
  isCurator: boolean;
  seedingBusy: boolean;
  onSelectStory: (story: Story) => void;
  onToggleSave: (storyId: string) => void;
  onNavigateWrite: () => void;
  onSeedStarter: () => void;
}

type SortOption = 'featured' | 'newest' | 'quickest';

function formatStoryDate(ts: Story['publishedAt'] | Story['createdAt']): string {
  if (!ts || typeof ts.toDate !== 'function') return 'Recent';
  return ts.toDate().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function AnthologyView({
  stories,
  loading,
  savedIds,
  mode,
  isCurator,
  seedingBusy,
  onSelectStory,
  onToggleSave,
  onNavigateWrite,
  onSeedStarter,
}: AnthologyViewProps) {
  const [selectedGenre, setSelectedGenre] = useState<'All' | StoryGenre>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const sourceList = useMemo(() => {
    if (mode === 'saved') {
      const savedSet = new Set(savedIds);
      return stories.filter((s) => savedSet.has(s.id));
    }
    return stories;
  }, [mode, savedIds, stories]);

  const filteredStories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = sourceList.filter((story) => {
      if (selectedGenre !== 'All' && story.genre !== selectedGenre) return false;
      if (!q) return true;
      return (
        story.title.toLowerCase().includes(q) ||
        story.authorName.toLowerCase().includes(q) ||
        story.deck.toLowerCase().includes(q) ||
        story.body.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'quickest') {
      return [...list].sort((a, b) => a.readTimeMinutes - b.readTimeMinutes);
    }
    if (sortBy === 'newest') {
      return [...list].sort((a, b) => {
        const msA = a.publishedAt?.toMillis?.() ?? a.createdAt?.toMillis?.() ?? 0;
        const msB = b.publishedAt?.toMillis?.() ?? b.createdAt?.toMillis?.() ?? 0;
        return msB - msA;
      });
    }
    return list;
  }, [searchQuery, selectedGenre, sortBy, sourceList]);

  const showLeadSpread =
    mode === 'anthology' &&
    selectedGenre === 'All' &&
    searchQuery.trim() === '' &&
    sortBy === 'featured' &&
    filteredStories.length > 0;

  const leadStory = showLeadSpread ? filteredStories[0] : null;
  const gridStories = showLeadSpread ? filteredStories.slice(1) : filteredStories;

  if (loading) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-12 border-b border-stone-200 animate-pulse">
          <div className="lg:col-span-5 space-y-4">
            <div className="h-4 w-32 bg-stone-200 rounded" />
            <div className="h-10 w-4/5 bg-stone-200 rounded" />
            <div className="h-20 w-full bg-stone-200 rounded" />
            <div className="h-10 w-40 bg-stone-200 rounded" />
          </div>
          <div className="lg:col-span-7 aspect-[16/9] bg-stone-200 rounded-xl" />
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Masthead / Section Header */}
      {mode === 'saved' ? (
        <section className="pb-8 border-b border-stone-200 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium tracking-widest uppercase text-[#0F766E] mb-2">
              Personal Reading Desk
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900">
              Saved Stories
            </h1>
          </div>
          <p className="text-sm text-stone-600 tabular-nums">
            {sourceList.length} {sourceList.length === 1 ? 'story' : 'stories'} bookmarked
          </p>
        </section>
      ) : (
        <section className="pb-8 border-b border-stone-200 mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-widest uppercase text-[#1D4ED8] mb-2">
              Curated Short Fiction · Verified Community Press
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-stone-900 leading-[1.12]">
              Stories kept for quiet hours
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onNavigateWrite}
              className="px-4 py-2 text-sm font-medium text-[#1D4ED8] bg-[#EFF4FF] border border-[#BFDBFE] rounded-lg hover:bg-[#DBEAFE] transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <PenLine className="w-4 h-4" aria-hidden="true" />
              <span>{isCurator ? 'Add New Story' : 'Submit Your Story'}</span>
            </button>
          </div>
        </section>
      )}

      {/* Empty State */}
      {sourceList.length === 0 && (
        <section className="bg-gradient-to-br from-[#EFF4FF] via-white to-[#FFFBEB] border border-stone-200 rounded-xl p-8 sm:p-12 text-center max-w-2xl mx-auto my-8">
          <BookOpen className="w-8 h-8 text-[#1D4ED8] mx-auto mb-4" aria-hidden="true" />
          <h2 className="font-serif text-2xl font-semibold text-stone-900 mb-2">
            {mode === 'saved' ? 'Your reading list is empty' : 'The anthology awaits its first issue'}
          </h2>
          <p className="text-sm text-stone-600 leading-relaxed mb-6 max-w-md mx-auto">
            {mode === 'saved'
              ? 'Bookmark any story while reading to keep it ready on your personal desk.'
              : isCurator
                ? 'As the curator, you can publish the four-story inaugural issue or write your own opening story.'
                : 'No stories have been published yet. Sign in to submit a manuscript for editorial verification.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {mode === 'anthology' && isCurator && (
              <button
                type="button"
                disabled={seedingBusy}
                onClick={onSeedStarter}
                className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] disabled:opacity-60 transition-colors flex items-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>{seedingBusy ? 'Publishing Starter Issue...' : 'Publish Starter Issue (4 Stories)'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onNavigateWrite}
              className="px-4 py-2 text-sm font-medium text-stone-800 bg-white border border-stone-300 rounded-lg hover:border-stone-400 transition-colors cursor-pointer"
            >
              {isCurator ? 'Write First Story' : mode === 'saved' ? 'Browse Anthology' : 'Submit a Manuscript'}
            </button>
          </div>
        </section>
      )}

      {/* Tier 1: Lead Story Hero Split */}
      {leadStory && (
        <section className="rounded-2xl bg-gradient-to-br from-[#EFF4FF]/80 via-white to-[#FFFBEB]/70 border border-stone-200 p-6 sm:p-8 mb-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between py-1">
            <div>
              <div className="flex items-center gap-2 text-xs text-stone-500 mb-4">
                <span className="font-semibold text-[#B45309]">Lead Story</span>
                <span aria-hidden="true">·</span>
                <span className={`font-medium ${GENRE_PALETTE[leadStory.genre].text}`}>
                  {leadStory.genre}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{leadStory.readTimeMinutes} min read</span>
              </div>
              <h2
                onClick={() => onSelectStory(leadStory)}
                className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900 leading-[1.15] mb-4 cursor-pointer hover:text-[#1D4ED8] transition-colors"
              >
                {leadStory.title}
              </h2>
              {leadStory.deck && (
                <p className="text-base text-stone-700 leading-relaxed mb-5">
                  {leadStory.deck}
                </p>
              )}
              <p className="text-sm text-stone-500 leading-relaxed line-clamp-3 font-serif">
                {leadStory.body}
              </p>
            </div>

            <div className="pt-6 mt-6 border-t border-stone-200/80 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-medium text-stone-900 truncate">
                  By {leadStory.authorName}
                </p>
                <p className="text-xs text-stone-500 tabular-nums">
                  {formatStoryDate(leadStory.publishedAt || leadStory.createdAt)} ·{' '}
                  {leadStory.wordCount.toLocaleString()} words
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  aria-label={savedIds.includes(leadStory.id) ? 'Remove from saved' : 'Save story'}
                  onClick={() => onToggleSave(leadStory.id)}
                  className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                    savedIds.includes(leadStory.id)
                      ? 'border-[#1D4ED8] text-[#1D4ED8] bg-[#EFF4FF]'
                      : 'border-stone-200 text-stone-500 hover:text-stone-900 bg-white'
                  }`}
                >
                  <Bookmark
                    className="w-4 h-4"
                    fill={savedIds.includes(leadStory.id) ? 'currentColor' : 'none'}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => onSelectStory(leadStory)}
                  className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
                >
                  <span>Read Story</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <div
            onClick={() => onSelectStory(leadStory)}
            className="lg:col-span-7 group cursor-pointer rounded-xl overflow-hidden border border-stone-200"
          >
            <EditorialPlate
              coverImage={leadStory.coverImage}
              title={leadStory.title}
              genre={leadStory.genre}
              authorName={leadStory.authorName}
              aspectClass="aspect-[16/9] lg:h-full"
            />
          </div>
        </section>
      )}

      {/* Filter & Search Bar */}
      {sourceList.length > 0 && (
        <section className="mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 flex-wrap" role="tablist" aria-label="Filter by genre">
            <button
              type="button"
              role="tab"
              aria-selected={selectedGenre === 'All'}
              onClick={() => setSelectedGenre('All')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedGenre === 'All'
                  ? 'bg-stone-900 text-white'
                  : 'bg-white text-stone-600 border border-stone-200 hover:border-stone-300 hover:text-stone-900'
              }`}
            >
              All Genres
            </button>
            {STORY_GENRES.map((genre) => {
              const gTheme = GENRE_PALETTE[genre];
              const isSelected = selectedGenre === genre;
              return (
                <button
                  key={genre}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedGenre(genre)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? gTheme.activeBg
                      : `bg-white ${gTheme.text} border border-stone-200 hover:border-stone-300`
                  }`}
                >
                  {genre}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search
                className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, author, prose..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-stone-200 rounded-lg text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <select
              aria-label="Sort stories"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="px-3 py-2 text-xs font-medium bg-white border border-stone-200 rounded-lg text-stone-700 focus:outline-none focus:border-[#1D4ED8] cursor-pointer"
            >
              <option value="featured">Curated Order</option>
              <option value="newest">Newest First</option>
              <option value="quickest">Quickest Read</option>
            </select>
          </div>
        </section>
      )}

      {/* Tier 2 & 3: Anthology Grid */}
      {filteredStories.length === 0 && sourceList.length > 0 ? (
        <div className="bg-white border border-stone-200 rounded-xl p-10 text-center">
          <p className="font-serif text-xl text-stone-900 mb-2">No matching stories</p>
          <p className="text-sm text-stone-500 mb-4">
            Try clearing your search phrase or selecting another genre.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedGenre('All');
              setSearchQuery('');
            }}
            className="px-4 py-2 text-xs font-medium text-stone-800 border border-stone-300 rounded-lg hover:bg-stone-50 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
          {gridStories.map((story) => {
            const isSaved = savedIds.includes(story.id);
            const gTheme = GENRE_PALETTE[story.genre];
            return (
              <article
                key={story.id}
                className="group relative flex flex-col justify-between bg-white border border-stone-200 rounded-xl overflow-hidden hover:border-stone-300 transition-colors"
              >
                <div className={`h-1 w-full ${gTheme.topRule}`} />
                <div>
                  <div
                    onClick={() => onSelectStory(story)}
                    className="cursor-pointer border-b border-stone-100"
                  >
                    <EditorialPlate
                      coverImage={story.coverImage}
                      title={story.title}
                      genre={story.genre}
                      authorName={story.authorName}
                      aspectClass="aspect-[4/3]"
                    />
                  </div>

                  <div className="p-6">
                    <div className="flex items-center gap-2 text-xs text-stone-500 mb-2.5">
                      <span className={`font-medium ${gTheme.text}`}>{story.genre}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{story.readTimeMinutes} min</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {story.wordCount.toLocaleString()} words
                      </span>
                    </div>

                    <h3
                      onClick={() => onSelectStory(story)}
                      className="font-serif text-xl font-semibold text-stone-900 leading-snug mb-2 cursor-pointer group-hover:text-[#1D4ED8] transition-colors"
                    >
                      {story.title}
                    </h3>

                    <p className="text-sm text-stone-600 leading-relaxed line-clamp-3">
                      {story.deck || story.body}
                    </p>
                  </div>
                </div>

                <div className="px-6 py-4 border-t border-stone-100 flex items-center justify-between gap-3 bg-stone-50/50">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-stone-900 truncate">
                      {story.authorName}
                    </p>
                    <p className="text-xs text-stone-500 tabular-nums">
                      {formatStoryDate(story.publishedAt || story.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      aria-label={isSaved ? 'Remove bookmark' : 'Save story'}
                      onClick={() => onToggleSave(story.id)}
                      className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                        isSaved
                          ? 'border-[#1D4ED8] text-[#1D4ED8] bg-[#EFF4FF]'
                          : 'border-stone-200 text-stone-400 hover:text-stone-800 bg-white'
                      }`}
                    >
                      <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectStory(story)}
                      className="px-3 py-1.5 text-xs font-medium text-[#1D4ED8] bg-[#EFF4FF] border border-[#BFDBFE] rounded-lg hover:bg-[#DBEAFE] transition-colors cursor-pointer"
                    >
                      Read
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
