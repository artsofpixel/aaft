'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { updateVideoProgress } from '@/store/slices/progressSlice';
import { addNotification } from '@/store/slices/uiSlice';

interface UseVideoPlayerOptions {
  lessonId: string;
  courseId: string;
  videoUrl: string;
  lessonTitle: string;
}

/**
 * Encapsulates YouTube iframe API + progress tracking.
 *
 * Fixed issues vs. the original inline implementation:
 * - Uses refs for videoProgress to avoid stale closures in the interval
 * - Tracks whether completion notification was already shown with a ref
 * - Guards against empty videoUrl (first render before lesson loads)
 * - Ensures the DOM element exists before creating the player
 */
export function useVideoPlayer({ lessonId, courseId, videoUrl, lessonTitle }: UseVideoPlayerOptions) {
  const dispatch = useAppDispatch();
  const { videoProgress } = useAppSelector((s) => s.progress);
  const playerRef = useRef<YT.Player | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const hasResumed = useRef(false);
  const completionNotified = useRef(false); // prevent duplicate "complete" toasts
  const [playerReady, setPlayerReady] = useState(false);

  // keep a ref that always points to latest videoProgress
  // so the setInterval callback never reads stale data
  const progressRef = useRef(videoProgress);
  progressRef.current = videoProgress;

  const vp = videoProgress[lessonId];

  // keep latest vp in a ref so onReady callback reads current value
  const vpRef = useRef(vp);
  vpRef.current = vp;

  // ── 1. Load the YouTube IFrame API script (once) ──────────
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if ((window as unknown as Record<string, unknown>).YT) return; // already loaded

    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
  }, []);

  // ── 2. Create / re-create player when lesson changes ──────
  useEffect(() => {
    // don't init if videoUrl is empty (lesson hasn't loaded yet)
    if (!videoUrl) return;

    hasResumed.current = false;
    completionNotified.current = false;
    setPlayerReady(false);

    const initPlayer = () => {
      // make sure the target div actually exists in the DOM
      const container = document.getElementById('yt-player');
      if (!container) {
        console.warn('[useVideoPlayer] #yt-player element not found, retrying...');
        setTimeout(initPlayer, 200);
        return;
      }

      // destroy previous instance if any
      if (playerRef.current) {
        try { playerRef.current.destroy(); } catch { /* noop */ }
        playerRef.current = null;
      }

      playerRef.current = new YT.Player('yt-player', {
        videoId: videoUrl,
        playerVars: { autoplay: 1, modestbranding: 1, rel: 0 },
        events: {
          onReady: (event: YT.PlayerEvent) => {
            setPlayerReady(true);
            // auto-resume from last watched position (read from ref for latest value)
            const currentVp = vpRef.current;
            if (currentVp && currentVp.lastWatched > 0 && !currentVp.isCompleted && !hasResumed.current) {
              event.target.seekTo(currentVp.lastWatched, true);
              hasResumed.current = true;
            }
          },
          onStateChange: () => {},
        },
      });
    };

    // wait for YT API to be ready
    if ((window as unknown as Record<string, unknown>).YT && YT.Player) {
      // small delay to let React render the #yt-player div
      setTimeout(initPlayer, 150);
    } else {
      (window as unknown as Record<string, { (): void }>).onYouTubeIframeAPIReady = initPlayer;
    }

    return () => {
      if (playerRef.current) {
        try { playerRef.current.destroy(); } catch { /* noop */ }
        playerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId, videoUrl]);

  // ── 3. Progress tracking interval ─────────────────────────
  // deps do NOT include videoProgress — we read from progressRef inside
  // so the interval is stable and doesn't get recreated every 5 seconds
  useEffect(() => {
    if (!playerReady || !lessonId || !courseId) return;

    intervalRef.current = setInterval(() => {
      if (!playerRef.current) return;
      try {
        const current = playerRef.current.getCurrentTime();
        const total = playerRef.current.getDuration();
        if (!total || total <= 0) return;

        const pct = Math.round((current / total) * 100);

        dispatch(
          updateVideoProgress({
            lessonId,
            courseId,
            lastWatched: Math.floor(current),
            percentage: pct,
          })
        );

        // auto-mark as complete at 90% — only notify once per lesson
        if (pct >= 90 && !completionNotified.current) {
          const alreadyCompleted = progressRef.current[lessonId]?.isCompleted;
          if (!alreadyCompleted) {
            dispatch(addNotification({ message: `"${lessonTitle}" marked as complete! 🎉`, type: 'success' }));
          }
          completionNotified.current = true;
        }
      } catch {
        // player might have been destroyed mid-tick
      }
    }, 5000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [playerReady, lessonId, courseId, lessonTitle, dispatch]);

  const seekTo = useCallback((seconds: number) => {
    if (playerRef.current) {
      playerRef.current.seekTo(seconds, true);
    }
  }, []);

  return { playerReady, vp, seekTo };
}
