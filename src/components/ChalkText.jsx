import React from 'react';

const COLOR_CLASS = {
  white: 'chalk-glow-white',
  yellow: 'chalk-glow-yellow',
  cyan: 'chalk-glow-cyan',
  mint: 'chalk-glow-mint',
  coral: 'chalk-glow-coral',
};

function ChalkStick() {
  return (
    <svg className="chalk-writing-stick" viewBox="0 0 42 30" aria-hidden="true">
      <path d="M3 24 32 3l7 8L9 29Z" fill="#fff6dc" stroke="#b9af99" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M8 24 36 7" stroke="#d5c9ad" strokeWidth="2" strokeLinecap="round" />
      <path d="M3 24 9 29l2-6Z" fill="#fffdf3" />
    </svg>
  );
}

function WriteLine({ text, count, showChalk, underline }) {
  const start = underline ? text.indexOf(underline) : -1;
  if (start === -1) return <WriteWords text={text} count={count} showChalk={showChalk} />;
  const end = start + underline.length;
  return (
    <>
      <WriteWords text={text.slice(0, start)} count={count} showChalk={showChalk && count < start} />
      <span className={count >= end ? 'chalk-mark chalk-mark-ready' : 'chalk-mark'}>
        <WriteWords text={underline} count={count - start} showChalk={showChalk && count >= start && count < end} />
      </span>
      <WriteWords text={text.slice(end)} count={count - end} showChalk={showChalk && count >= end} />
    </>
  );
}

function WriteWords({ text, count, showChalk }) {
  let offset = 0;
  const parts = text.split(/(\s+)/);
  return parts.map((word, index) => {
    const start = offset;
    offset += word.length;
    if (!word.trim()) return word;
    const reveal = Math.max(0, Math.min(word.length, count - start));
    const shown = Math.floor(reveal);
    const fraction = reveal - shown;
    // Keep complete words in the layout so the pen doesn't jump when a word wraps.
    const nextWordStartsAt = offset + (parts[index + 1]?.length ?? 0);
    const atTip = showChalk && start <= count && (count < nextWordStartsAt || count === text.length && offset === text.length);
    return (
      <span key={index} className="chalk-writing-word">
        {word.slice(0, shown)}
        {shown < word.length && (
          <span className="chalk-forming-letter" style={{ "--chalk-reveal": (fraction * 100) + "%" }}>
            <span className="chalk-pending" aria-hidden="true">{word[shown]}</span>
            <span className="chalk-letter-ink" aria-hidden="true">{word[shown]}</span>
            {atTip && <span className="chalk-tip chalk-moving-tip"><ChalkStick /></span>}
          </span>
        )}
        {atTip && shown === word.length && <span className="chalk-tip"><ChalkStick /></span>}
        <span className="chalk-pending" aria-hidden="true">{word.slice(shown + 1)}</span>
      </span>
    );
  });
}

/**
 * Renders the accumulated chalkboard notes on the left side of the board.
 * Past beats are fully written; the active beat writes character-by-character
 * in sync with `beatProgress` (0..1) so handwriting tracks what is being spoken.
 */
export function ChalkNotesBoard({ items, activeBeatId, beatProgress, isWriting }) {
  // Compute total character budget for active beat items so they write sequentially
  const activeItems = items.filter((it) => it.beatId === activeBeatId);
  const totalActiveChars = activeItems.reduce((acc, it) => acc + it.text.length, 0);
  const revealedBudget = totalActiveChars * Math.min(1, Math.max(0, beatProgress));

  let consumed = 0;

  return (
    <div className="chalk-board-notes" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {items.length === 0 && (
        <div className="chalk-hand" style={{ fontSize: '1.5rem', color: 'rgba(244,243,234,0.45)' }}>
          Press Play to begin writing on the blackboard...
        </div>
      )}

      {items.map((item, idx) => {
        const isCurrent = item.beatId === activeBeatId;
        let visibleCount = item.text.length;
        let showCursor = false;

        if (isCurrent) {
          const remaining = Math.max(0, revealedBudget - consumed);
          const charsHere = Math.min(item.text.length, remaining);
          visibleCount = charsHere;
          const isActivelyWritingHere =
            isWriting &&
            charsHere < item.text.length &&
            consumed <= revealedBudget + 1;
          showCursor = isActivelyWritingHere || (isWriting && charsHere === item.text.length && idx === items.length - 1 && beatProgress < 0.99);
          consumed += item.text.length;

          if (charsHere === 0 && revealedBudget < consumed - item.text.length) {
            return null;
          }
        }

        const writing = isCurrent || item.underline ? (
          <WriteLine text={item.text} count={visibleCount} showChalk={showCursor} underline={item.underline} />
        ) : item.text;
        const colorCls = COLOR_CLASS[item.color] || 'chalk-glow-white';
        const focusWrapperStyle = isCurrent
          ? {
              opacity: 1,
              borderLeft: item.kind !== 'heading' && item.kind !== 'equation' ? '3px solid rgba(253, 230, 138, 0.7)' : undefined,
              paddingLeft: item.kind !== 'heading' && item.kind !== 'equation' ? '10px' : undefined,
              background: item.kind !== 'heading' ? 'rgba(253, 230, 138, 0.04)' : undefined,
              borderRadius: '6px',
              transition: 'opacity 0.35s ease',
            }
          : {
              opacity: item.kind === 'heading' ? 0.92 : 0.62,
              transition: 'opacity 0.45s ease',
            };

        const wrap = (node) => (
          <div key={`${item.beatId}-${idx}`} style={focusWrapperStyle}>
            {node}
          </div>
        );

        if (item.kind === 'heading') {
          return wrap(
            <div
              className={`chalk-hand ${colorCls}`}
              style={{
                fontSize: 'clamp(1.65rem, 2.5vw, 2.25rem)',
                fontWeight: 700,
                lineHeight: 1.12,
                borderBottom: '2px solid rgba(253, 230, 138, 0.35)',
                paddingBottom: '4px',
                marginBottom: '2px',
              }}
            >
              {writing}
            </div>
          );
        }

        if (item.kind === 'box') {
          return wrap(
            <div
              className={`chalk-box chalk-hand ${colorCls}`}
              style={{ fontSize: 'clamp(1.25rem, 1.7vw, 1.55rem)', fontWeight: 600, lineHeight: 1.25 }}
            >
              {writing}
            </div>
          );
        }

        if (item.kind === 'equation') {
          return wrap(
            <div
              className={`chalk-hand ${colorCls}`}
              style={{
                fontSize: 'clamp(1.3rem, 1.75vw, 1.65rem)',
                fontWeight: 700,
                padding: '6px 12px',
                borderLeft: '3px solid rgba(167, 243, 208, 0.6)',
                background: 'rgba(167, 243, 208, 0.05)',
                borderRadius: '4px',
              }}
            >
              {writing}
            </div>
          );
        }

        if (item.kind === 'strike') {
          return wrap(
            <div
              className={`chalk-note ${colorCls}`}
              style={{ fontSize: 'clamp(1.15rem, 1.45vw, 1.35rem)', lineHeight: 1.35 }}
            >
              <span className="chalk-strike">{writing}</span>
            </div>
          );
        }

        if (item.kind === 'arrow') {
          return wrap(
            <div
              className={`chalk-hand ${colorCls}`}
              style={{ fontSize: 'clamp(1.35rem, 1.8vw, 1.65rem)', fontWeight: 600 }}
            >
              ↳ {writing}
            </div>
          );
        }

        return wrap(
          <div
            className={`chalk-note ${colorCls}`}
            style={{
              fontSize: 'clamp(1.15rem, 1.45vw, 1.38rem)',
              lineHeight: 1.38,
              paddingLeft: item.kind === 'bullet' ? '4px' : '0',
            }}
          >
            {writing}
          </div>
        );
      })}
    </div>
  );
}
