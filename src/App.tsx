import { useEffect, useMemo, useState } from 'react';
import { AnthologyView } from './components/AnthologyView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { MySubmissionsView } from './components/MySubmissionsView';
import { ProfileModal } from './components/ProfileModal';
import { StoryReader } from './components/StoryReader';
import { StoryStudio } from './components/StoryStudio';
import { VerificationDesk } from './components/VerificationDesk';
import { FirebaseProvider, useFirebase } from './contexts/FirebaseContext';
import {
  seedStarterAnthology,
  subscribeCuratorQueue,
  subscribeMySubmissions,
  subscribePublishedStories,
  toggleStoryFeatured,
} from './services/storiesService';
import type { AppView, Story } from './types';

const SAVED_STORAGE_KEY = 'commonplace_saved_stories_v1';

function loadSavedIds(): string[] {
  try {
    const raw = localStorage.getItem(SAVED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function CommonplaceShell() {
  const { authReady, user, isCurator, authError, clearAuthError } = useFirebase();

  const [activeView, setActiveView] = useState<AppView>('anthology');
  const [publishedStories, setPublishedStories] = useState<Story[]>([]);
  const [publishedLoading, setPublishedLoading] = useState(true);

  const [mySubmissions, setMySubmissions] = useState<Story[]>([]);
  const [submissionsLoading, setSubmissionsLoading] = useState(false);

  const [curatorQueue, setCuratorQueue] = useState<Story[]>([]);
  const [queueLoading, setQueueLoading] = useState(false);

  const [readingStoryId, setReadingStoryId] = useState<string | null>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('story');
  });
  const [editingStory, setEditingStory] = useState<Story | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [seedingBusy, setSeedingBusy] = useState(false);
  const [toastNotice, setToastNotice] = useState<string | null>(null);
  const [streamError, setStreamError] = useState<string | null>(null);

  const [savedIds, setSavedIds] = useState<string[]>(loadSavedIds);

  // Subscribe to public published stories once authReady resolves
  useEffect(() => {
    if (!authReady) return;
    setPublishedLoading(true);
    const unsub = subscribePublishedStories(
      (items) => {
        setPublishedStories(items);
        setPublishedLoading(false);
      },
      (err) => {
        setStreamError(err.message);
        setPublishedLoading(false);
      },
    );
    return unsub;
  }, [authReady]);

  // Subscribe to signed-in user's own submissions
  useEffect(() => {
    if (!authReady || !user) {
      setMySubmissions([]);
      return;
    }
    setSubmissionsLoading(true);
    const unsub = subscribeMySubmissions(
      user.uid,
      (items) => {
        setMySubmissions(items);
        setSubmissionsLoading(false);
      },
      (err) => {
        setStreamError(err.message);
        setSubmissionsLoading(false);
      },
    );
    return unsub;
  }, [authReady, user]);

  // Subscribe to curator moderation queue
  useEffect(() => {
    if (!authReady || !user || !isCurator) {
      setCuratorQueue([]);
      return;
    }
    setQueueLoading(true);
    const unsub = subscribeCuratorQueue(
      (items) => {
        setCuratorQueue(items);
        setQueueLoading(false);
      },
      (err) => {
        setStreamError(err.message);
        setQueueLoading(false);
      },
    );
    return unsub;
  }, [authReady, user, isCurator]);

  const pendingCount = useMemo(
    () => curatorQueue.filter((s) => s.status === 'pending').length,
    [curatorQueue],
  );

  const activeReadingStory = useMemo(() => {
    if (!readingStoryId) return null;
    return (
      publishedStories.find((s) => s.id === readingStoryId) ||
      mySubmissions.find((s) => s.id === readingStoryId) ||
      curatorQueue.find((s) => s.id === readingStoryId) ||
      null
    );
  }, [curatorQueue, mySubmissions, publishedStories, readingStoryId]);

  const nextReadingStory = useMemo(() => {
    if (!activeReadingStory || publishedStories.length < 2) return null;
    const idx = publishedStories.findIndex((s) => s.id === activeReadingStory.id);
    if (idx === -1) return publishedStories[0];
    return publishedStories[(idx + 1) % publishedStories.length];
  }, [activeReadingStory, publishedStories]);

  const toggleSaveStory = (storyId: string) => {
    setSavedIds((prev) => {
      const next = prev.includes(storyId)
        ? prev.filter((id) => id !== storyId)
        : [...prev, storyId];
      try {
        localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota issues
      }
      return next;
    });
  };

  const openStoryReader = (story: Story) => {
    setReadingStoryId(story.id);
    const url = new URL(window.location.href);
    url.searchParams.set('story', story.id);
    window.history.replaceState({}, '', url.toString());
  };

  const closeStoryReader = () => {
    setReadingStoryId(null);
    const url = new URL(window.location.href);
    url.searchParams.delete('story');
    window.history.replaceState({}, '', url.toString());
  };

  const handleNavigate = (view: AppView) => {
    setReadingStoryId(null);
    setEditingStory(null);
    setActiveView(view);
    const url = new URL(window.location.href);
    url.searchParams.delete('story');
    window.history.replaceState({}, '', url.toString());
  };

  const handleSeedStarter = async () => {
    if (!user || !isCurator) return;
    setSeedingBusy(true);
    try {
      const seeded = await seedStarterAnthology(user);
      setToastNotice(
        seeded
          ? 'Inaugural four-story issue published to the anthology.'
          : 'Starter issue has already been published.',
      );
    } finally {
      setSeedingBusy(false);
    }
  };

  if (activeReadingStory) {
    return (
      <StoryReader
        story={activeReadingStory}
        nextStory={nextReadingStory}
        isSaved={savedIds.includes(activeReadingStory.id)}
        isCurator={isCurator}
        onBack={closeStoryReader}
        onToggleSave={toggleSaveStory}
        onSelectNext={openStoryReader}
        onEditAsCurator={(story) => {
          setReadingStoryId(null);
          setEditingStory(story);
          setActiveView('submit');
        }}
        onToggleFeatured={(story) => {
          void toggleStoryFeatured(story.id, !story.featured);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#18181B]">
      <Header
        activeView={activeView}
        pendingCount={pendingCount}
        savedCount={savedIds.length}
        onNavigate={handleNavigate}
        onOpenProfileModal={() => setProfileOpen(true)}
      />

      {(authError || toastNotice || streamError) && (
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          {authError && (
            <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-800 flex items-center justify-between gap-4">
              <span>{authError}</span>
              <button
                type="button"
                onClick={clearAuthError}
                className="text-xs font-medium underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}
          {toastNotice && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 text-sm text-emerald-900 flex items-center justify-between gap-4">
              <span>{toastNotice}</span>
              <button
                type="button"
                onClick={() => setToastNotice(null)}
                className="text-xs font-medium underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}
          {streamError && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-900 flex items-center justify-between gap-4">
              <span>Unable to sync live anthology updates. Please refresh and try again.</span>
              <button
                type="button"
                onClick={() => setStreamError(null)}
                className="text-xs font-medium underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}
        </div>
      )}

      <div className="flex-1">
        {(activeView === 'anthology' || activeView === 'saved') && (
          <AnthologyView
            stories={publishedStories}
            loading={publishedLoading}
            savedIds={savedIds}
            mode={activeView}
            isCurator={isCurator}
            seedingBusy={seedingBusy}
            onSelectStory={openStoryReader}
            onToggleSave={toggleSaveStory}
            onNavigateWrite={() => handleNavigate('submit')}
            onSeedStarter={() => void handleSeedStarter()}
          />
        )}

        {activeView === 'submit' && (
          <StoryStudio
            editingStory={editingStory}
            onCancel={() => {
              setEditingStory(null);
              handleNavigate(isCurator && editingStory ? 'verification' : 'anthology');
            }}
            onComplete={({ published }) => {
              setEditingStory(null);
              if (published) {
                setToastNotice('Your story is now published live in the anthology.');
                setActiveView('anthology');
              } else {
                setToastNotice(
                  'Manuscript submitted. It is now awaiting curator verification.',
                );
                setActiveView('submissions');
              }
            }}
          />
        )}

        {activeView === 'submissions' && (
          <MySubmissionsView
            submissions={mySubmissions}
            loading={submissionsLoading}
            onWriteNew={() => {
              setEditingStory(null);
              setActiveView('submit');
            }}
            onEditSubmission={(story) => {
              setEditingStory(story);
              setActiveView('submit');
            }}
            onReadPublished={openStoryReader}
          />
        )}

        {activeView === 'verification' && (
          <VerificationDesk
            allStories={curatorQueue}
            loading={queueLoading}
            onEditManuscript={(story) => {
              setEditingStory(story);
              setActiveView('submit');
            }}
          />
        )}
      </div>

      <footer className="border-t border-stone-200 bg-[#FAF9F6] mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-stone-500">
          <div className="flex items-center gap-3">
            <span className="font-serif text-sm font-semibold text-stone-800">Commonplace</span>
            <span aria-hidden="true">·</span>
            <span>Curated short fiction &amp; verified community manuscripts</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('anthology')}
              className="hover:text-stone-900 cursor-pointer"
            >
              Anthology
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('submit')}
              className="hover:text-stone-900 cursor-pointer"
            >
              Submit a Story
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('submissions')}
              className="hover:text-stone-900 cursor-pointer"
            >
              My Submissions
            </button>
          </div>
        </div>
      </footer>

      {profileOpen && <ProfileModal onClose={() => setProfileOpen(false)} />}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <CommonplaceShell />
      </FirebaseProvider>
    </ErrorBoundary>
  );
}
