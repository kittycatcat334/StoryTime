import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Archive,
  CheckCircle2,
  Clock,
  Edit3,
  ShieldCheck,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useFirebase } from '../contexts/FirebaseContext';
import {
  deleteStoryDocument,
  reviewSubmissionDecision,
} from '../services/storiesService';
import type { Story, StoryStatus } from '../types';

interface VerificationDeskProps {
  allStories: Story[];
  loading: boolean;
  onEditManuscript: (story: Story) => void;
}

type QueueFilter = 'pending' | 'revisions_requested' | 'published' | 'declined';

export function VerificationDesk({
  allStories,
  loading,
  onEditManuscript,
}: VerificationDeskProps) {
  const { user, isCurator } = useFirebase();
  const [filter, setFilter] = useState<QueueFilter>('pending');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editorialNote, setEditorialNote] = useState('');
  const [featureOnPublish, setFeatureOnPublish] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  const counts = useMemo(() => {
    const c = { pending: 0, revisions_requested: 0, published: 0, declined: 0 };
    for (const s of allStories) {
      if (s.status === 'pending') c.pending++;
      else if (s.status === 'revisions_requested') c.revisions_requested++;
      else if (s.status === 'published') c.published++;
      else if (s.status === 'declined' || s.status === 'archived') c.declined++;
    }
    return c;
  }, [allStories]);

  const filteredList = useMemo(() => {
    return allStories.filter((s) => {
      if (filter === 'declined') {
        return s.status === 'declined' || s.status === 'archived';
      }
      return s.status === filter;
    });
  }, [allStories, filter]);

  const selectedStory = useMemo(() => {
    if (filteredList.length === 0) return null;
    return filteredList.find((s) => s.id === selectedId) || filteredList[0];
  }, [filteredList, selectedId]);

  useEffect(() => {
    if (selectedStory) {
      setEditorialNote(selectedStory.editorialNote || '');
      setFeatureOnPublish(selectedStory.featured);
      setConfirmDeleteId(null);
    }
  }, [selectedStory?.id]);

  if (!user || !isCurator) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white border border-stone-200 rounded-xl p-10 text-center">
          <ShieldCheck className="w-8 h-8 text-stone-400 mx-auto mb-3" aria-hidden="true" />
          <h1 className="font-serif text-2xl font-semibold text-stone-900 mb-2">
            Curator Verification Access Required
          </h1>
          <p className="text-sm text-stone-600">
            Only verified anthology curators can review and publish contributor submissions.
          </p>
        </div>
      </main>
    );
  }

  const handleDecision = async (
    story: Story,
    decision: 'published' | 'revisions_requested' | 'declined' | 'archived' | 'pending',
  ) => {
    setActionBusy(true);
    setFeedbackBanner(null);
    try {
      await reviewSubmissionDecision(
        story,
        user.uid,
        decision,
        editorialNote,
        decision === 'published' ? featureOnPublish : false,
      );
      const labelMap: Record<StoryStatus, string> = {
        published: 'verified and published live',
        revisions_requested: 'returned for contributor revisions',
        declined: 'moved to declined',
        archived: 'archived from the anthology',
        pending: 'moved back to pending review',
      };
      setFeedbackBanner(`“${story.title}” was ${labelMap[decision]}.`);
    } finally {
      setActionBusy(false);
    }
  };

  const handleDelete = async (story: Story) => {
    setActionBusy(true);
    try {
      await deleteStoryDocument(story.id);
      setConfirmDeleteId(null);
      setFeedbackBanner(`“${story.title}” was permanently deleted.`);
    } finally {
      setActionBusy(false);
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <section className="pb-6 border-b border-stone-200 mb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs tracking-widest uppercase text-stone-500 mb-2">
            Editorial Moderation Queue
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900">
            Verification Desk
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 bg-stone-100 p-1 rounded-xl border border-stone-200">
          {(
            [
              { id: 'pending', label: 'Pending Review', count: counts.pending },
              { id: 'revisions_requested', label: 'Revisions', count: counts.revisions_requested },
              { id: 'published', label: 'Published', count: counts.published },
              { id: 'declined', label: 'Declined / Archived', count: counts.declined },
            ] as { id: QueueFilter; label: string; count: number }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setFilter(tab.id);
                setSelectedId(null);
                setFeedbackBanner(null);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap flex items-center gap-2 cursor-pointer ${
                filter === tab.id
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <span>{tab.label}</span>
              <span className="font-mono tabular-nums text-[11px] opacity-75">{tab.count}</span>
            </button>
          ))}
        </div>
      </section>

      {feedbackBanner && (
        <div className="mb-6 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 text-sm text-emerald-900 flex items-center justify-between gap-4">
          <span>{feedbackBanner}</span>
          <button
            type="button"
            onClick={() => setFeedbackBanner(null)}
            className="text-xs font-medium underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {loading ? (
        <div className="h-64 bg-white border border-stone-200 rounded-xl animate-pulse" />
      ) : filteredList.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-xl p-12 text-center">
          <Clock className="w-8 h-8 text-stone-300 mx-auto mb-3" aria-hidden="true" />
          <h2 className="font-serif text-xl font-semibold text-stone-900 mb-1">
            No manuscripts in this queue
          </h2>
          <p className="text-sm text-stone-500">
            {filter === 'pending'
              ? 'All community submissions have been reviewed.'
              : 'Select another status tab to inspect stories.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Pane: Submission List */}
          <div className="lg:col-span-4 space-y-3">
            {filteredList.map((story) => {
              const active = selectedStory?.id === story.id;
              const dateText =
                story.updatedAt && typeof story.updatedAt.toDate === 'function'
                  ? story.updatedAt.toDate().toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })
                  : 'Recent';

              return (
                <button
                  key={story.id}
                  type="button"
                  onClick={() => setSelectedId(story.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                    active
                      ? 'bg-white border-[#1E3A8A] ring-1 ring-[#1E3A8A]/20'
                      : 'bg-white border-stone-200 hover:border-stone-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-stone-500 mb-1.5">
                    <span>{story.genre}</span>
                    <span className="font-mono tabular-nums">{dateText}</span>
                  </div>
                  <p className="font-serif text-lg font-semibold text-stone-900 leading-snug mb-1 line-clamp-2">
                    {story.title}
                  </p>
                  <p className="text-xs text-stone-600 truncate">
                    By {story.authorName} ·{' '}
                    <span className="font-mono tabular-nums">
                      {story.wordCount.toLocaleString()} words
                    </span>
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right Pane: Full Manuscript Review & Verification Controls */}
          {selectedStory && (
            <div className="lg:col-span-8 space-y-6">
              {/* Verification Action Panel */}
              <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-100">
                  <div>
                    <p className="text-xs uppercase tracking-widest text-stone-500">
                      Editorial Decision
                    </p>
                    <p className="text-sm font-medium text-stone-900 mt-0.5">
                      Submitted by {selectedStory.authorName}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEditManuscript(selectedStory)}
                    className="px-3 py-1.5 text-xs font-medium text-stone-700 border border-stone-300 rounded-lg hover:bg-stone-50 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Edit Copy & Plate</span>
                  </button>
                </div>

                <div>
                  <label
                    htmlFor="curator-note"
                    className="block text-xs font-medium text-stone-700 mb-1.5"
                  >
                    Editorial Feedback Note (Visible to author if requesting revisions)
                  </label>
                  <textarea
                    id="curator-note"
                    rows={2}
                    maxLength={1000}
                    value={editorialNote}
                    onChange={(e) => setEditorialNote(e.target.value)}
                    placeholder="Optional note on pacing, title, or publication..."
                    className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-lg text-stone-900 focus:outline-none focus:border-[#1E3A8A] focus:bg-white"
                  />
                </div>

                <label className="flex items-center gap-2 text-xs font-medium text-stone-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={featureOnPublish}
                    onChange={(e) => setFeatureOnPublish(e.target.checked)}
                    className="w-4 h-4 accent-[#1E3A8A] rounded"
                  />
                  <span>Feature as Lead Story on Anthology Front Page</span>
                </label>

                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  {selectedStory.status !== 'published' && (
                    <button
                      type="button"
                      disabled={actionBusy}
                      onClick={() => void handleDecision(selectedStory, 'published')}
                      className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#1E3A8A] rounded-lg hover:bg-[#172554] disabled:opacity-60 flex items-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>Verify & Publish</span>
                    </button>
                  )}

                  {selectedStory.status !== 'revisions_requested' && (
                    <button
                      type="button"
                      disabled={actionBusy}
                      onClick={() => void handleDecision(selectedStory, 'revisions_requested')}
                      className="px-3.5 py-2 text-xs sm:text-sm font-medium text-stone-800 bg-white border border-stone-300 rounded-lg hover:bg-stone-50 disabled:opacity-60 flex items-center gap-1.5 cursor-pointer"
                    >
                      <AlertCircle className="w-4 h-4 text-amber-700" aria-hidden="true" />
                      <span>Request Revisions</span>
                    </button>
                  )}

                  {selectedStory.status === 'published' ? (
                    <button
                      type="button"
                      disabled={actionBusy}
                      onClick={() => void handleDecision(selectedStory, 'archived')}
                      className="px-3.5 py-2 text-xs sm:text-sm font-medium text-stone-700 bg-white border border-stone-300 rounded-lg hover:bg-stone-50 disabled:opacity-60 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Archive className="w-4 h-4" aria-hidden="true" />
                      <span>Unpublish / Archive</span>
                    </button>
                  ) : (
                    selectedStory.status !== 'declined' && (
                      <button
                        type="button"
                        disabled={actionBusy}
                        onClick={() => void handleDecision(selectedStory, 'declined')}
                        className="px-3.5 py-2 text-xs sm:text-sm font-medium text-stone-700 bg-white border border-stone-300 rounded-lg hover:bg-stone-50 disabled:opacity-60 flex items-center gap-1.5 cursor-pointer"
                      >
                        <XCircle className="w-4 h-4 text-stone-500" aria-hidden="true" />
                        <span>Decline</span>
                      </button>
                    )
                  )}

                  {confirmDeleteId === selectedStory.id ? (
                    <div className="flex items-center gap-2 ml-auto">
                      <button
                        type="button"
                        disabled={actionBusy}
                        onClick={() => void handleDelete(selectedStory)}
                        className="px-3 py-2 text-xs font-medium text-white bg-red-700 rounded-lg hover:bg-red-800 cursor-pointer"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-2 text-xs font-medium text-stone-600 hover:text-stone-900 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(selectedStory.id)}
                      className="ml-auto px-3 py-2 text-xs font-medium text-stone-500 hover:text-red-700 flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Full Manuscript Reading Proof */}
              <article className="bg-white border border-stone-200 rounded-xl p-6 sm:p-10">
                <div className="flex items-center gap-2 text-xs text-stone-500 mb-3">
                  <span>{selectedStory.genre}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {selectedStory.readTimeMinutes} min read
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {selectedStory.wordCount.toLocaleString()} words
                  </span>
                </div>

                <h2 className="font-serif text-3xl font-semibold text-stone-900 mb-3">
                  {selectedStory.title}
                </h2>
                {selectedStory.deck && (
                  <p className="text-base text-stone-600 mb-4">{selectedStory.deck}</p>
                )}
                <p className="text-sm font-medium text-stone-800 pb-6 mb-6 border-b border-stone-200">
                  By {selectedStory.authorName}
                </p>

                {selectedStory.contentWarning && (
                  <div className="mb-6 p-3.5 bg-stone-50 border border-stone-200 rounded-lg text-xs text-stone-700">
                    <span className="font-semibold">Advisory: </span>
                    {selectedStory.contentWarning}
                  </div>
                )}

                <div className="max-w-[65ch] font-serif text-[17px] leading-[1.8] text-stone-900 space-y-5">
                  {selectedStory.body
                    .split(/\n\s*\n/)
                    .map((p) => p.trim())
                    .filter(Boolean)
                    .map((para, idx) => (
                      <p key={idx} className={idx === 0 ? 'drop-cap' : ''}>
                        {para}
                      </p>
                    ))}
                </div>

                {selectedStory.authorNote && (
                  <div className="mt-10 pt-6 border-t border-stone-200">
                    <p className="text-xs uppercase tracking-widest text-stone-500 mb-1.5">
                      Author&apos;s Note
                    </p>
                    <p className="text-sm italic font-serif text-stone-600">
                      {selectedStory.authorNote}
                    </p>
                  </div>
                )}
              </article>
            </div>
          )}
        </div>
      )}
    </main>
  );
}
