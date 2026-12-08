import { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  Edit3,
  PenLine,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useFirebase } from '../contexts/FirebaseContext';
import { deleteStoryDocument } from '../services/storiesService';
import type { Story, StoryStatus } from '../types';

interface MySubmissionsViewProps {
  submissions: Story[];
  loading: boolean;
  onWriteNew: () => void;
  onEditSubmission: (story: Story) => void;
  onReadPublished: (story: Story) => void;
}

const STATUS_META: Record<
  StoryStatus,
  { label: string; toneClass: string; icon: typeof Clock }
> = {
  pending: {
    label: 'Pending Verification',
    toneClass: 'text-amber-800 bg-amber-50 border-amber-200',
    icon: Clock,
  },
  revisions_requested: {
    label: 'Revisions Requested',
    toneClass: 'text-[#1E3A8A] bg-blue-50 border-blue-200',
    icon: AlertCircle,
  },
  published: {
    label: 'Published Live',
    toneClass: 'text-emerald-800 bg-emerald-50 border-emerald-200',
    icon: CheckCircle2,
  },
  declined: {
    label: 'Not Selected',
    toneClass: 'text-stone-700 bg-stone-100 border-stone-300',
    icon: XCircle,
  },
  archived: {
    label: 'Archived',
    toneClass: 'text-stone-600 bg-stone-100 border-stone-200',
    icon: XCircle,
  },
};

export function MySubmissionsView({
  submissions,
  loading,
  onWriteNew,
  onEditSubmission,
  onReadPublished,
}: MySubmissionsViewProps) {
  const { user, authBusy, signInWithGoogle } = useFirebase();
  const [confirmWithdrawId, setConfirmWithdrawId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  if (!user) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white border border-stone-200 rounded-xl p-8 sm:p-12 text-center">
          <p className="text-xs tracking-widest uppercase text-stone-500 mb-3">
            Contributor Portal
          </p>
          <h1 className="font-serif text-3xl font-semibold text-stone-900 mb-3">
            Track your submitted stories
          </h1>
          <p className="text-sm text-stone-600 leading-relaxed max-w-md mx-auto mb-6">
            Sign in to view verification status, read editorial notes, and revise manuscripts.
          </p>
          <button
            type="button"
            disabled={authBusy}
            onClick={() => void signInWithGoogle()}
            className="px-5 py-2.5 text-sm font-medium text-white bg-[#1E3A8A] rounded-lg hover:bg-[#172554] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {authBusy ? 'Signing in...' : 'Sign In with Google'}
          </button>
        </div>
      </main>
    );
  }

  const handleWithdraw = async (storyId: string) => {
    setBusyId(storyId);
    try {
      await deleteStoryDocument(storyId);
      setConfirmWithdrawId(null);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
      <section className="pb-6 border-b border-stone-200 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs tracking-widest uppercase text-stone-500 mb-2">
            Writer&apos;s Ledger
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900">
            My Submissions
          </h1>
        </div>
        <button
          type="button"
          onClick={onWriteNew}
          className="px-4 py-2 text-sm font-medium text-white bg-[#1E3A8A] rounded-lg hover:bg-[#172554] transition-colors flex items-center gap-2 self-start sm:self-auto cursor-pointer"
        >
          <PenLine className="w-4 h-4" aria-hidden="true" />
          <span>New Submission</span>
        </button>
      </section>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-28 bg-white border border-stone-200 rounded-xl animate-pulse"
            />
          ))}
        </div>
      ) : submissions.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-xl p-10 text-center">
          <BookOpen className="w-8 h-8 text-stone-400 mx-auto mb-3" aria-hidden="true" />
          <h2 className="font-serif text-xl font-semibold text-stone-900 mb-2">
            No manuscripts submitted yet
          </h2>
          <p className="text-sm text-stone-500 max-w-md mx-auto mb-6">
            Draft a short story and send it to the Verification Desk. Once approved by the curator,
            it will appear in the public anthology.
          </p>
          <button
            type="button"
            onClick={onWriteNew}
            className="px-4 py-2 text-sm font-medium text-white bg-[#1E3A8A] rounded-lg hover:bg-[#172554] cursor-pointer"
          >
            Write Your First Story
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {submissions.map((story) => {
            const meta = STATUS_META[story.status];
            const Icon = meta.icon;
            const canRevise = story.status === 'pending' || story.status === 'revisions_requested';
            const canWithdraw = story.status !== 'published' && story.status !== 'archived';
            const updatedDate =
              story.updatedAt && typeof story.updatedAt.toDate === 'function'
                ? story.updatedAt.toDate().toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                : 'Just now';

            return (
              <article
                key={story.id}
                className="bg-white border border-stone-200 rounded-xl p-6 flex flex-col gap-4"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                      <span>{story.genre}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {story.wordCount.toLocaleString()} words
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Updated {updatedDate}</span>
                    </div>
                    <h2 className="font-serif text-2xl font-semibold text-stone-900">
                      {story.title}
                    </h2>
                    {story.deck && (
                      <p className="text-sm text-stone-600 line-clamp-2">{story.deck}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <div
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border ${meta.toneClass}`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{meta.label}</span>
                    </div>
                  </div>
                </div>

                {story.editorialNote && (
                  <div className="bg-stone-50 border border-stone-200 rounded-lg p-3.5">
                    <p className="text-xs font-medium text-stone-700 mb-1">Curator Note</p>
                    <p className="text-sm text-stone-600 leading-relaxed">{story.editorialNote}</p>
                  </div>
                )}

                <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-stone-500">By {story.authorName}</p>
                  <div className="flex flex-wrap items-center gap-2">
                    {story.status === 'published' && (
                      <button
                        type="button"
                        onClick={() => onReadPublished(story)}
                        className="px-3.5 py-1.5 text-xs font-medium text-[#1E3A8A] border border-[#1E3A8A]/30 rounded-lg hover:bg-[#1E3A8A]/5 cursor-pointer"
                      >
                        Read Published Story
                      </button>
                    )}
                    {canRevise && (
                      <button
                        type="button"
                        onClick={() => onEditSubmission(story)}
                        className="px-3.5 py-1.5 text-xs font-medium text-stone-800 border border-stone-300 rounded-lg hover:bg-stone-50 flex items-center gap-1.5 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {story.status === 'revisions_requested'
                            ? 'Revise & Resubmit'
                            : 'Edit Manuscript'}
                        </span>
                      </button>
                    )}
                    {canWithdraw &&
                      (confirmWithdrawId === story.id ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={busyId === story.id}
                            onClick={() => void handleWithdraw(story.id)}
                            className="px-3 py-1.5 text-xs font-medium text-white bg-red-700 rounded-lg hover:bg-red-800 cursor-pointer"
                          >
                            {busyId === story.id ? 'Removing...' : 'Confirm Withdraw'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmWithdrawId(null)}
                            className="px-2.5 py-1.5 text-xs font-medium text-stone-600 hover:text-stone-900 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmWithdrawId(story.id)}
                          className="px-3 py-1.5 text-xs font-medium text-stone-600 border border-stone-200 rounded-lg hover:text-red-700 hover:border-red-200 flex items-center gap-1.5 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Withdraw</span>
                        </button>
                      ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
