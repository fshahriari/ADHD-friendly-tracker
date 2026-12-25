import React, { useEffect, useRef } from 'react';
import { Play, Pause, Square, Coffee, SkipForward } from 'lucide-react';
import { useTimerStore, TIMER_STATES } from '../../store/useTimerStore';
import { useTaskStore } from '../../store/useTaskStore';
import { useNavigate } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { keepScreenAwake, releaseScreenAwake, hapticNotification, hapticImpact } from '../../lib/capacitor';

import { useSettingsStore } from '../../store/useSettingsStore';
import { getDict } from '../../lib/i18n';

// ── SVG Timer Ring ────────────────────────────────────────────────────────
function TimerRing({ progress, displayTime, state, sessionCount }) {
  const { theme, language } = useSettingsStore();
  const isDark = theme === 'dark';
  const d = getDict(language || 'fa');

  const R = 100;
  const cx = 130;
  const cy = 130;
  const circumference = 2 * Math.PI * R;
  const offset = circumference * (1 - progress);

  const colors = {
    [TIMER_STATES.RUNNING]: 'var(--color-primary-500)',
    [TIMER_STATES.PAUSED]:  '#f59e0b',
    [TIMER_STATES.BREAK]:   '#34d399',
    [TIMER_STATES.DONE]:    '#34d399',
    [TIMER_STATES.IDLE]:    isDark ? '#2f2258' : '#6d28d9',
  };
  const strokeColor = colors[state] || 'var(--color-primary-500)';

  return (
    <div
      role="timer"
      aria-live="off"
      aria-label={d.focus.timerAria(displayTime)}
      style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
    >
      <svg width={260} height={260} viewBox="0 0 260 260" aria-hidden="true">
        {/* Glow filter */}
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="4" result="coloredBlur" />
            <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {/* Track */}
        <circle cx={cx} cy={cy} r={R} className="progress-ring-track" strokeWidth={14} />

        {/* Fill */}
        {progress > 0 && (
          <circle cx={cx} cy={cy} r={R}
            fill="none"
            stroke={strokeColor}
            strokeWidth={14}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transformOrigin: 'center', transform: 'rotate(-90deg)', transition: 'stroke-dashoffset 1s linear, stroke 400ms ease', filter: 'url(#glow)' }}
          />
        )}

        {/* Dot at progress end */}
        {progress > 0 && progress < 1 && (
          <circle
            cx={cx + R * Math.cos(-Math.PI / 2 + 2 * Math.PI * progress)}
            cy={cy + R * Math.sin(-Math.PI / 2 + 2 * Math.PI * progress)}
            r={7} fill={strokeColor} style={{ filter: 'url(#glow)' }}
          />
        )}
      </svg>

      {/* Center content */}
      <div style={{ position: 'absolute', textAlign: 'center' }}>
        {state === TIMER_STATES.DONE ? (
          <div className="animate-bounce-in">
            <div aria-hidden="true" style={{ fontSize: '3rem' }}>🎉</div>
            <div style={{ fontSize: '1rem', fontWeight: 700, color: '#34d399' }}>{d.focus.doneShort}</div>
          </div>
        ) : (
          <>
            <div style={{ fontSize: '3rem', fontWeight: 800, color: isDark ? '#e2e8f0' : '#1e1b4b', fontVariantNumeric: 'tabular-nums', letterSpacing: '-2px' }}>
              {displayTime}
            </div>
            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: isDark ? '#94a3b8' : '#4c4469', marginTop: 2 }}>
              {state === TIMER_STATES.IDLE   && d.focus.ready}
              {state === TIMER_STATES.RUNNING && `🔥 ${d.focus.focusing}`}
              {state === TIMER_STATES.PAUSED  && `⏸ ${d.focus.paused}`}
              {state === TIMER_STATES.BREAK   && `☕ ${d.focus.break}`}
            </div>
            {sessionCount > 0 && (
              <div style={{ fontSize: '0.72rem', color: isDark ? '#64748b' : '#5b4fa0', marginTop: 4 }}>
                <span aria-hidden="true">{'🍅'.repeat(Math.min(sessionCount, 8))} </span>{sessionCount} {d.focus.sessions}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ── Focus Mode ────────────────────────────────────────────────────────────
export default function FocusMode() {
  const {
    state, focusTaskId, startFocus, pause, resume, stop, startBreak,
    getProgress, getDisplayTime, sessionCount,
  } = useTimerStore();
  const { tasks, toggleComplete, getHighestPriorityTask } = useTaskStore();
  const language = useSettingsStore((s) => s.language) || 'fa';
  const d = getDict(language);
  const navigate = useNavigate();
  const didFireConfetti = useRef(false);

  const task = focusTaskId ? tasks.find((t) => t.id === focusTaskId) : getHighestPriorityTask();

  // Keep screen awake during focus sessions
  useEffect(() => {
    if (state === TIMER_STATES.RUNNING) {
      keepScreenAwake();
    } else {
      releaseScreenAwake();
    }
    return () => releaseScreenAwake();
  }, [state]);

  // Fire confetti + visual/haptic alert on DONE (accessible for deaf & hard-of-hearing users)
  useEffect(() => {
    if (state === TIMER_STATES.DONE && !didFireConfetti.current) {
      didFireConfetti.current = true;
      hapticNotification('SUCCESS');
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate([200, 100, 200, 100, 300]);
      }
      confetti({
        particleCount: 120, spread: 80, origin: { y: 0.6 },
        colors: ['var(--color-primary-500)', '#34d399', '#fbbf24', '#fb7185', '#6366f1'],
      });
      setTimeout(() => confetti({ particleCount: 60, angle: 60, spread: 55, origin: { x: 0 } }), 200);
      setTimeout(() => confetti({ particleCount: 60, angle: 120, spread: 55, origin: { x: 1 } }), 400);
    }
    if (state !== TIMER_STATES.DONE) didFireConfetti.current = false;
  }, [state]);

  const STATUS_ANNOUNCEMENTS = {
    [TIMER_STATES.IDLE]: d.focus.announceIdle,
    [TIMER_STATES.RUNNING]: d.focus.announceRunning,
    [TIMER_STATES.PAUSED]: d.focus.announcePaused,
    [TIMER_STATES.BREAK]: d.focus.announceBreak,
    [TIMER_STATES.DONE]: d.focus.announceDone,
  };

  const handleStart = () => {
    if (task) {
      hapticImpact('Medium');
      startFocus(task.id, task.estimatedMinutes || 25);
    }
  };

  const handleMarkDone = () => {
    if (task) { toggleComplete(task.id); stop(); }
  };

  const CAT_LABELS = { exam: 'مهم / ددلاین', assignment: 'کاری / پروژه', habit: 'عادت', personal: 'شخصی', lecture: 'جلسه / رویداد' };
  const DURATION_OPTIONS = [5, 10, 15, 25, 30, 45, 50];

  return (
    <div
      className={state === TIMER_STATES.DONE ? 'a11y-flash-success' : ''}
      style={{
        minHeight: '85dvh', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', gap: 28, padding: '24px 16px',
        background: 'radial-gradient(ellipse at center, rgba(var(--accent-glow-rgb),0.08) 0%, transparent 70%)',
        borderRadius: 16,
      }}
    >
      {/* Screen-reader live status announcement on state changes */}
      <div className="sr-only" role={state === TIMER_STATES.DONE ? 'alert' : 'status'} aria-live="polite" aria-atomic="true">
        {STATUS_ANNOUNCEMENTS[state]}
      </div>

      {/* Prominent visual completion banner for deaf / hard-of-hearing users */}
      {state === TIMER_STATES.DONE && (
        <div
          role="alert"
          style={{
            padding: '12px 20px', borderRadius: 12,
            background: 'rgba(52, 211, 153, 0.16)',
            border: '2px solid #34d399',
            color: '#34d399', fontWeight: 700, fontSize: '1rem',
            textAlign: 'center',
          }}
        >
          <span aria-hidden="true">🎉 </span>{d.focus.doneBanner}
        </div>
      )}
      {/* Task info */}
      {task ? (
        <div className="surface-glass animate-fade-in" style={{ padding: '16px 24px', textAlign: 'center', maxWidth: 420, width: '100%' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: 6 }}>
            {CAT_LABELS[task.category] || ''} · {d.focus.priorityPrefix} {task.priority === 'high' ? `🔴 ${d.focus.priorityHigh}` : task.priority === 'medium' ? `🟡 ${d.focus.priorityMedium}` : `⚪ ${d.focus.priorityLow}`}
          </div>
          <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.4 }}>
            {task.title}
          </h2>
          {task.description && (
            <p style={{ margin: '8px 0 0', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{task.description}</p>
          )}
        </div>
      ) : (
        <div className="surface-glass animate-fade-in" style={{ padding: '20px 28px', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>{d.focus.noTask}</p>
        </div>
      )}

      {/* Timer Ring */}
      <TimerRing
        progress={getProgress()}
        displayTime={getDisplayTime()}
        state={state}
        sessionCount={sessionCount}
      />

      {/* Duration selector (only when idle) */}
      {state === TIMER_STATES.IDLE && (
        <div className="animate-fade-in" role="group" aria-label={d.focus.durationGroup} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
          {DURATION_OPTIONS.map((mins) => (
            <button
              key={mins}
              onClick={() => task && startFocus(task.id, mins)}
              disabled={!task}
              aria-label={d.focus.durationAria(mins)}
              className="btn btn-ghost btn-sm"
              style={{ fontSize: '0.8rem', minWidth: 52 }}
            >
              {mins}{d.focus.durationSuffix}
            </button>
          ))}
        </div>
      )}

      {/* Controls */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
        {state === TIMER_STATES.IDLE && (
          <button onClick={handleStart} disabled={!task}
            className="btn btn-primary btn-lg" style={{ gap: 10 }}>
            <Play size={20} aria-hidden="true" /> {d.focus.start}
          </button>
        )}

        {state === TIMER_STATES.RUNNING && (
          <>
            <button onClick={pause} className="btn btn-ghost btn-lg" style={{ gap: 10 }}>
              <Pause size={20} aria-hidden="true" /> {d.focus.pause}
            </button>
            <button onClick={stop} aria-label={d.focus.stopAria} className="btn btn-ghost" style={{ color: 'var(--text-secondary)' }}>
              <Square size={16} aria-hidden="true" />
            </button>
          </>
        )}

        {state === TIMER_STATES.PAUSED && (
          <>
            <button onClick={resume} className="btn btn-primary btn-lg" style={{ gap: 10 }}>
              <Play size={20} aria-hidden="true" /> {d.focus.resume}
            </button>
            <button onClick={stop} aria-label={d.focus.stopAria} className="btn btn-ghost" style={{ color: 'var(--text-secondary)' }}>
              <Square size={16} aria-hidden="true" />
            </button>
          </>
        )}

        {state === TIMER_STATES.DONE && (
          <>
            <button onClick={handleMarkDone} className="btn btn-accent btn-lg" style={{ gap: 10 }}>
              <span aria-hidden="true">✅</span> {d.focus.markDone}
            </button>
            <button onClick={() => startFocus(task?.id, task?.estimatedMinutes || 25)}
              className="btn btn-ghost btn-lg" style={{ gap: 8 }}>
              <SkipForward size={16} aria-hidden="true" /> {d.focus.nextRound}
            </button>
            <button onClick={() => startBreak(5)} className="btn btn-ghost" style={{ gap: 8, color: '#34d399' }}>
              <Coffee size={16} aria-hidden="true" /> {d.focus.takeBreak}
            </button>
          </>
        )}

        {state === TIMER_STATES.BREAK && (
          <button onClick={stop} className="btn btn-primary btn-lg">
            <span aria-hidden="true">⏭</span> {d.focus.endBreak}
          </button>
        )}
      </div>

      {/* Tips for ADHD */}
      {state === TIMER_STATES.IDLE && (
        <div className="animate-fade-in" style={{ maxWidth: 380, textAlign: 'center' }}>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0 }}>
            <span aria-hidden="true">💡 </span><strong style={{ color: 'var(--text-primary)' }}>{d.focus.tipLabel}</strong> {d.focus.tipText}
          </p>
        </div>
      )}

      {/* Back button */}
      <button onClick={() => navigate(-1)} className="btn btn-ghost btn-sm" style={{ color: 'var(--text-secondary)' }}>
        ← {d.back}
      </button>
    </div>
  );
}
