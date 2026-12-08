import { useEffect, useRef, useState } from 'react';
import { ChevronDown, LogOut, Menu, PenLine, ShieldCheck, User as UserIcon, X } from 'lucide-react';
import { useFirebase } from '../contexts/FirebaseContext';
import type { AppView } from '../types';

interface HeaderProps {
  activeView: AppView;
  pendingCount: number;
  savedCount: number;
  onNavigate: (view: AppView) => void;
  onOpenProfileModal: () => void;
}

export function Header({
  activeView,
  pendingCount,
  savedCount,
  onNavigate,
  onOpenProfileModal,
}: HeaderProps) {
  const { user, isCurator, profile, authBusy, signInWithGoogle, signOutUser } = useFirebase();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const navLinkClass = (view: AppView) =>
    `text-sm font-medium whitespace-nowrap shrink-0 transition-colors pb-0.5 border-b-2 ${
      activeView === view
        ? 'text-[#1D4ED8] border-[#1D4ED8]'
        : 'text-stone-600 border-transparent hover:text-stone-900 hover:border-amber-400'
    }`;

  const displayName = profile?.penName || profile?.displayName || user?.displayName || 'Account';

  return (
    <header className="border-b border-stone-200 bg-[#FAF9F6]">
      <div className="h-1 w-full bg-gradient-to-r from-[#1D4ED8] via-[#0F766E] to-[#D97706]" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => {
            onNavigate('anthology');
            setMobileNavOpen(false);
          }}
          className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-stone-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded"
        >
          Commonplace
        </button>

        {/* Zone 2: Concise single-line text nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7"
        >
          <button
            type="button"
            onClick={() => onNavigate('anthology')}
            className={navLinkClass('anthology')}
          >
            Anthology
          </button>
          <button
            type="button"
            onClick={() => onNavigate('saved')}
            className={navLinkClass('saved')}
          >
            Saved{savedCount > 0 ? ` (${savedCount})` : ''}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('submit')}
            className={navLinkClass('submit')}
          >
            {isCurator ? 'Write Story' : 'Submit Story'}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('submissions')}
            className={navLinkClass('submissions')}
          >
            My Submissions
          </button>
          {isCurator && (
            <button
              type="button"
              onClick={() => onNavigate('verification')}
              className={navLinkClass('verification')}
            >
              Verification Desk{pendingCount > 0 ? ` (${pendingCount})` : ''}
            </button>
          )}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          {!user ? (
            <button
              type="button"
              disabled={authBusy}
              onClick={() => void signInWithGoogle()}
              className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1D4ED8]"
            >
              {authBusy ? 'Signing in...' : 'Sign In'}
            </button>
          ) : (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 px-3 py-2 text-xs sm:text-sm font-medium text-stone-800 bg-white border border-stone-200 rounded-lg hover:border-stone-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
              >
                <span className="max-w-[130px] truncate">{displayName}</span>
                <ChevronDown className="w-4 h-4 text-stone-500 shrink-0" aria-hidden="true" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-60 bg-white border border-stone-200 rounded-xl shadow-lg py-2 z-50">
                  <div className="px-4 py-2.5 border-b border-stone-100">
                    <p className="text-xs font-medium text-stone-900 truncate">{displayName}</p>
                    <p className="text-xs text-stone-500 truncate">
                      {isCurator ? 'Chief Curator & Editor' : user.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenProfileModal();
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm text-stone-700 hover:bg-stone-50 flex items-center gap-2.5 cursor-pointer"
                  >
                    <UserIcon className="w-4 h-4 text-stone-400" aria-hidden="true" />
                    <span>Pen Name & Bio</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onNavigate('submit');
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm text-stone-700 hover:bg-stone-50 flex items-center gap-2.5 cursor-pointer"
                  >
                    <PenLine className="w-4 h-4 text-stone-400" aria-hidden="true" />
                    <span>{isCurator ? 'Publish New Story' : 'Submit Manuscript'}</span>
                  </button>
                  {isCurator && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onNavigate('verification');
                      }}
                      className="w-full px-4 py-2.5 text-left text-sm text-[#1E3A8A] hover:bg-stone-50 flex items-center justify-between cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5">
                        <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                        <span>Verification Desk</span>
                      </span>
                      {pendingCount > 0 && (
                        <span className="font-mono text-xs tabular-nums">{pendingCount}</span>
                      )}
                    </button>
                  )}
                  <div className="my-1 border-t border-stone-100" />
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      void signOutUser();
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm text-stone-600 hover:bg-stone-50 flex items-center gap-2.5 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 text-stone-400" aria-hidden="true" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            aria-label={mobileNavOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMobileNavOpen((prev) => !prev)}
            className="md:hidden p-2 text-stone-700 hover:text-stone-900 rounded-lg border border-stone-200 bg-white"
          >
            {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileNavOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-stone-200 bg-[#FAF9F6] px-4 py-3 flex flex-wrap gap-4"
        >
          <button
            type="button"
            onClick={() => {
              onNavigate('anthology');
              setMobileNavOpen(false);
            }}
            className={navLinkClass('anthology')}
          >
            Anthology
          </button>
          <button
            type="button"
            onClick={() => {
              onNavigate('saved');
              setMobileNavOpen(false);
            }}
            className={navLinkClass('saved')}
          >
            Saved{savedCount > 0 ? ` (${savedCount})` : ''}
          </button>
          <button
            type="button"
            onClick={() => {
              onNavigate('submit');
              setMobileNavOpen(false);
            }}
            className={navLinkClass('submit')}
          >
            {isCurator ? 'Write Story' : 'Submit Story'}
          </button>
          <button
            type="button"
            onClick={() => {
              onNavigate('submissions');
              setMobileNavOpen(false);
            }}
            className={navLinkClass('submissions')}
          >
            My Submissions
          </button>
          {isCurator && (
            <button
              type="button"
              onClick={() => {
                onNavigate('verification');
                setMobileNavOpen(false);
              }}
              className={navLinkClass('verification')}
            >
              Verification Desk{pendingCount > 0 ? ` (${pendingCount})` : ''}
            </button>
          )}
        </nav>
      )}
    </header>
  );
}
