import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Eye, PenLine, Send } from 'lucide-react';
import { useFirebase } from '../contexts/FirebaseContext';
import {
  computeReadTimeMinutes,
  computeWordCount,
  EDITORIAL_ILLUSTRATIONS,
  STORY_BOUNDS,
  STORY_GENRES,
  validateStoryDraft,
} from '../lib/validation';
import {
  createStorySubmission,
  updateStoryAsAuthor,
  updateStoryAsCurator,
} from '../services/storiesService';
import type { Story, StoryGenre } from '../types';
import { EditorialPlate } from './EditorialPlate';

interface StoryStudioProps {
  editingStory: Story | null;
  onCancel: () => void;
  onComplete: (result: { published: boolean; storyId: string }) => void;
}

export function StoryStudio({ editingStory, onCancel, onComplete }: StoryStudioProps) {
  const { user, isCurator, profile, authBusy, signInWithGoogle } = useFirebase();

  const defaultPenName =
    editingStory?.authorName ||
    profile?.penName ||
    profile?.displayName ||
    user?.displayName ||
    '';

  const [title, setTitle] = useState(editingStory?.title || '');
  const [deck, setDeck] = useState(editingStory?.deck || '');
  const [genre, setGenre] = useState<StoryGenre>(editingStory?.genre || 'Literary');
  const [authorName, setAuthorName] = useState(defaultPenName);
  const [body, setBody] = useState(editingStory?.body || '');
  const [authorNote, setAuthorNote] = useState(editingStory?.authorNote || '');
  const [contentWarning, setContentWarning] = useState(editingStory?.contentWarning || '');
  const [coverImage, setCoverImage] = useState(editingStory?.coverImage || '');
  const [featured, setFeatured] = useState(editingStory?.featured || false);

  const [tab, setTab] = useState<'write' | 'preview'>('write');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!editingStory && !authorName && (profile?.penName || user?.displayName)) {
      setAuthorName(profile?.penName || user?.displayName || '');
    }
  }, [authorName, editingStory, profile?.penName, user?.displayName]);

  const wordCount = computeWordCount(body);
  const readTime = computeReadTimeMinutes(wordCount);

  if (!user) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white border border-stone-200 rounded-xl p-8 sm:p-12 text-center">
          <p className="text-xs tracking-widest uppercase text-stone-500 mb-3">
            Contributor Desk
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900 mb-4">
            Submit a short story to Commonplace
          </h1>
          <p className="text-sm sm:text-base text-stone-600 leading-relaxed max-w-lg mx-auto mb-8">
            Writers can submit original short fiction up to 10,000 words. Every community
            submission enters the Verification Desk so the editor can review it before
            publishing to the live anthology.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              disabled={authBusy}
              onClick={() => void signInWithGoogle()}
              className="px-5 py-2.5 text-sm font-medium text-white bg-[#1E3A8A] rounded-lg hover:bg-[#172554] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {authBusy ? 'Signing in...' : 'Sign In with Google to Write'}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="px-5 py-2.5 text-sm font-medium text-stone-700 bg-white border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors cursor-pointer"
            >
              Back to Anthology
            </button>
          </div>
        </div>
      </main>
    );
  }

  const handleSubmit = async (publishImmediately: boolean) => {
    setErrorMsg(null);
    const input = {
      title,
      deck,
      body,
      genre,
      authorName,
      authorNote,
      contentWarning,
      coverImage: isCurator ? coverImage : editingStory?.coverImage || '',
    };

    const validationError = validateStoryDraft(input);
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setSubmitting(true);
    try {
      if (editingStory) {
        if (isCurator) {
          const nextStatus = publishImmediately ? 'published' : editingStory.status;
          await updateStoryAsCurator(editingStory.id, user.uid, input, {
            status: nextStatus,
            featured: nextStatus === 'published' ? featured : false,
            editorialNote: editingStory.editorialNote,
            wasAlreadyPublished: Boolean(editingStory.publishedAt),
          });
          onComplete({ published: nextStatus === 'published', storyId: editingStory.id });
        } else {
          await updateStoryAsAuthor(editingStory.id, input);
          onComplete({ published: false, storyId: editingStory.id });
        }
      } else {
        const storyId = await createStorySubmission(user, isCurator, input, {
          publishImmediately,
          featured,
        });
        onComplete({ published: Boolean(isCurator && publishImmediately), storyId });
      }
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : 'Could not save manuscript.');
    } finally {
      setSubmitting(false);
    }
  };

  const previewParagraphs = body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-stone-200">
        <div>
          <button
            type="button"
            onClick={onCancel}
            className="text-xs font-medium text-stone-500 hover:text-stone-900 flex items-center gap-1.5 mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back</span>
          </button>
          <h1 className="font-serif text-3xl font-semibold text-stone-900">
            {editingStory
              ? 'Revise Manuscript'
              : isCurator
                ? 'Compose & Publish Story'
                : 'Submit a Short Story'}
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            {isCurator
              ? 'As curator, you can publish directly to the anthology or stage a draft in the review queue.'
              : 'Your story will be queued for curator verification before appearing in the public anthology.'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center p-1 bg-stone-100 rounded-lg border border-stone-200">
            <button
              type="button"
              onClick={() => setTab('write')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md flex items-center gap-1.5 transition-colors cursor-pointer ${
                tab === 'write' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600'
              }`}
            >
              <PenLine className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Write</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('preview')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md flex items-center gap-1.5 transition-colors cursor-pointer ${
                tab === 'preview' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600'
              }`}
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Preview</span>
            </button>
          </div>
        </div>
      </div>

      {editingStory?.editorialNote && (
        <div className="mb-6 bg-amber-50 border border-amber-200 rounded-xl p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-900 mb-1">
            Curator Feedback Note
          </p>
          <p className="text-sm text-amber-900 leading-relaxed">{editingStory.editorialNote}</p>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-800"
        >
          {errorMsg}
        </div>
      )}

      {tab === 'write' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-5">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="story-title" className="text-xs font-medium text-stone-700">
                    Story Title
                  </label>
                  <span className="font-mono text-xs text-stone-400 tabular-nums">
                    {title.length}/{STORY_BOUNDS.titleMax}
                  </span>
                </div>
                <input
                  id="story-title"
                  type="text"
                  maxLength={STORY_BOUNDS.titleMax}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="The Keeper of False Bearings"
                  className="w-full px-3.5 py-2.5 font-serif text-xl bg-stone-50/60 border border-stone-200 rounded-lg text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-[#1E3A8A] focus:bg-white"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="story-deck" className="text-xs font-medium text-stone-700">
                    One-Line Subtitle / Deck (Optional)
                  </label>
                  <span className="font-mono text-xs text-stone-400 tabular-nums">
                    {deck.length}/{STORY_BOUNDS.deckMax}
                  </span>
                </div>
                <input
                  id="story-deck"
                  type="text"
                  maxLength={STORY_BOUNDS.deckMax}
                  value={deck}
                  onChange={(e) => setDeck(e.target.value)}
                  placeholder="A concise opening hook shown on anthology cards..."
                  className="w-full px-3.5 py-2 text-sm bg-stone-50/60 border border-stone-200 rounded-lg text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-[#1E3A8A] focus:bg-white"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="story-body" className="text-xs font-medium text-stone-700">
                    Manuscript Prose (Separate paragraphs with blank lines)
                  </label>
                  <span className="font-mono text-xs text-stone-500 tabular-nums">
                    {wordCount.toLocaleString()} words · {readTime} min read
                  </span>
                </div>
                <textarea
                  id="story-body"
                  rows={16}
                  maxLength={STORY_BOUNDS.bodyMax}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Begin your story here. Separate paragraphs with an empty line so the anthology reader typesets each break cleanly..."
                  className="w-full px-4 py-3 font-serif text-base leading-relaxed bg-stone-50/60 border border-stone-200 rounded-lg text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-[#1E3A8A] focus:bg-white resize-y"
                />
              </div>
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-5">
              <h2 className="font-serif text-lg font-semibold text-stone-900 pb-3 border-b border-stone-100">
                Manuscript Details
              </h2>

              <div>
                <label htmlFor="story-author" className="block text-xs font-medium text-stone-700 mb-1.5">
                  Public Byline / Pen Name
                </label>
                <input
                  id="story-author"
                  type="text"
                  maxLength={STORY_BOUNDS.authorNameMax}
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Your pen name"
                  className="w-full px-3 py-2 text-sm bg-stone-50/60 border border-stone-200 rounded-lg text-stone-900 focus:outline-none focus:border-[#1E3A8A] focus:bg-white"
                />
              </div>

              <div>
                <label htmlFor="story-genre" className="block text-xs font-medium text-stone-700 mb-1.5">
                  Genre
                </label>
                <select
                  id="story-genre"
                  value={genre}
                  onChange={(e) => setGenre(e.target.value as StoryGenre)}
                  className="w-full px-3 py-2 text-sm bg-stone-50/60 border border-stone-200 rounded-lg text-stone-900 focus:outline-none focus:border-[#1E3A8A] cursor-pointer"
                >
                  {STORY_GENRES.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="story-note" className="block text-xs font-medium text-stone-700 mb-1.5">
                  Author&apos;s Closing Note (Optional)
                </label>
                <textarea
                  id="story-note"
                  rows={3}
                  maxLength={STORY_BOUNDS.authorNoteMax}
                  value={authorNote}
                  onChange={(e) => setAuthorNote(e.target.value)}
                  placeholder="Inspiration, dedication, or setting notes..."
                  className="w-full px-3 py-2 text-sm bg-stone-50/60 border border-stone-200 rounded-lg text-stone-900 focus:outline-none focus:border-[#1E3A8A] focus:bg-white"
                />
              </div>

              <div>
                <label htmlFor="story-cw" className="block text-xs font-medium text-stone-700 mb-1.5">
                  Reader Advisory (Optional)
                </label>
                <input
                  id="story-cw"
                  type="text"
                  maxLength={STORY_BOUNDS.contentWarningMax}
                  value={contentWarning}
                  onChange={(e) => setContentWarning(e.target.value)}
                  placeholder="e.g., Themes of bereavement"
                  className="w-full px-3 py-2 text-sm bg-stone-50/60 border border-stone-200 rounded-lg text-stone-900 focus:outline-none focus:border-[#1E3A8A] focus:bg-white"
                />
              </div>

              {isCurator && (
                <>
                  <div>
                    <label
                      htmlFor="story-plate"
                      className="block text-xs font-medium text-stone-700 mb-1.5"
                    >
                      Editorial Cover Plate
                    </label>
                    <select
                      id="story-plate"
                      value={coverImage}
                      onChange={(e) => setCoverImage(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-stone-50/60 border border-stone-200 rounded-lg text-stone-900 focus:outline-none focus:border-[#1E3A8A] cursor-pointer"
                    >
                      {EDITORIAL_ILLUSTRATIONS.map((ill) => (
                        <option key={ill.label} value={ill.path}>
                          {ill.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <label className="flex items-center gap-2.5 text-sm text-stone-800 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={featured}
                      onChange={(e) => setFeatured(e.target.checked)}
                      className="w-4 h-4 accent-[#1E3A8A] rounded"
                    />
                    <span>Feature as Lead Story</span>
                  </label>
                </>
              )}

              <div className="pt-4 border-t border-stone-100 space-y-2.5">
                {isCurator ? (
                  <>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => void handleSubmit(true)}
                      className="w-full px-4 py-2.5 text-sm font-medium text-white bg-[#1E3A8A] rounded-lg hover:bg-[#172554] disabled:opacity-60 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>
                        {submitting
                          ? 'Saving...'
                          : editingStory
                            ? 'Save & Publish Live'
                            : 'Publish to Anthology'}
                      </span>
                    </button>
                    {!editingStory && (
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => void handleSubmit(false)}
                        className="w-full px-4 py-2 text-xs font-medium text-stone-700 bg-white border border-stone-300 rounded-lg hover:bg-stone-50 disabled:opacity-60 transition-colors cursor-pointer"
                      >
                        Save to Verification Queue
                      </button>
                    )}
                  </>
                ) : (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void handleSubmit(false)}
                    className="w-full px-4 py-2.5 text-sm font-medium text-white bg-[#1E3A8A] rounded-lg hover:bg-[#172554] disabled:opacity-60 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {submitting
                        ? 'Submitting...'
                        : editingStory
                          ? 'Resubmit for Verification'
                          : 'Submit for Verification'}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </aside>
        </div>
      ) : (
        <div className="bg-white border border-stone-200 rounded-xl p-8 sm:p-12 max-w-3xl mx-auto">
          <div className="flex items-center gap-2 text-xs text-stone-500 mb-3">
            <span>{genre}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{readTime} min read</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{wordCount.toLocaleString()} words</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900 mb-3">
            {title.trim() || 'Untitled Manuscript'}
          </h2>
          {deck.trim() && <p className="text-lg text-stone-600 mb-5">{deck.trim()}</p>}
          <p className="text-sm text-stone-700 pb-6 mb-8 border-b border-stone-200">
            By {authorName.trim() || 'Anonymous Writer'}
          </p>

          {coverImage && (
            <div className="mb-8 rounded-xl overflow-hidden border border-stone-200">
              <EditorialPlate
                coverImage={coverImage}
                title={title || 'Manuscript Preview'}
                genre={genre}
                authorName={authorName || 'Writer'}
                aspectClass="aspect-[16/9]"
              />
            </div>
          )}

          {previewParagraphs.length === 0 ? (
            <p className="text-sm text-stone-400 italic">
              Switch back to Write mode to draft your opening paragraph.
            </p>
          ) : (
            <div className="max-w-[65ch] font-serif text-[18px] leading-[1.82] text-stone-900 space-y-6">
              {previewParagraphs.map((para, i) => (
                <p key={i} className={i === 0 ? 'drop-cap' : ''}>
                  {para}
                </p>
              ))}
            </div>
          )}
        </div>
      )}
    </main>
  );
}
