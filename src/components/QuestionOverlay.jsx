import React from 'react';

export function QuestionOverlay({
  question,
  phase,
  waitRemaining,
  waitTotal,
  waitHeld,
  selectedOptionId,
  lastReward,
  onSelectOption,
  onToggleHoldWait,
  onAddTime,
  onRevealNow,
}) {
  if (!question) return null;

  const isWaiting = phase === 'waiting-answer';
  const isRevealed = phase === 'speaking-answer' || phase === 'beat-done';
  const feedback = question.options.find((option) => option.id === selectedOptionId)?.feedback;
  const pct = waitTotal > 0 ? Math.max(0, (waitRemaining / waitTotal) * 100) : 0;

  return (
    <div
      className="chalk-box"
      style={{
        marginTop: '14px',
        borderColor: isRevealed ? '#a7f3d0' : '#fde68a',
        background: 'rgba(11, 23, 18, 0.82)',
        padding: '12px 14px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: '8px', flexWrap: 'wrap' }}>
        <div>
          <span className="chalk-hand chalk-glow-yellow" style={{ fontSize: '1.3rem', fontWeight: 700 }}>
            {question.prediction ? 'Your prediction' : question.selfPaced ? 'Think it through' : isWaiting ? '🤔 Thinking Pause — Take a Guess!' : isRevealed ? '✓ Teacher Answer' : '❓ Question'}
          </span>
          {question.rewardLabel && !isRevealed && (
            <div className="ui-sans" style={{ fontSize: '0.74rem', color: '#a7f3d0', marginTop: '2px' }}>
              🎁 Reward: {question.rewardLabel} (+25 Speed Bonus!)
            </div>
          )}
        </div>

        {isWaiting && question.selfPaced && (
          <button type="button" onClick={onRevealNow}>
            {question.prediction ? 'Continue without choosing' : 'Show explanation'}
          </button>
        )}

        {isWaiting && !question.selfPaced && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <div
              className="ui-sans"
              style={{
                padding: '3px 10px',
                borderRadius: '99px',
                border: `1.5px solid ${waitHeld ? '#93e5f7' : '#fde68a'}`,
                color: waitHeld ? '#93e5f7' : '#fde68a',
                fontSize: '0.8rem',
                fontWeight: 600,
              }}
            >
              {waitHeld ? `⏸ Held (${waitRemaining}s)` : `Waiting: ${waitRemaining}s`}
            </div>
            <button
              type="button"
              onClick={onToggleHoldWait}
              className="ui-sans"
              style={{
                background: waitHeld ? 'rgba(147,229,247,0.2)' : 'rgba(255,255,255,0.08)',
                color: waitHeld ? '#93e5f7' : '#f4f3ea',
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: '6px',
                padding: '4px 8px',
                fontSize: '0.75rem',
                cursor: 'pointer',
              }}
            >
              {waitHeld ? '▶ Resume Timer' : '⏸ Hold Timer'}
            </button>
            <button
              type="button"
              onClick={onAddTime}
              className="ui-sans"
              style={{
                background: 'rgba(255,255,255,0.08)',
                color: '#f4f3ea',
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: '6px',
                padding: '4px 8px',
                fontSize: '0.75rem',
                cursor: 'pointer',
              }}
            >
              +5s
            </button>
            <button
              type="button"
              onClick={onRevealNow}
              className="ui-sans"
              style={{
                background: '#fde68a',
                color: '#11221b',
                border: 'none',
                borderRadius: '6px',
                padding: '4px 10px',
                fontSize: '0.75rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Answer Now
            </button>
          </div>
        )}
      </div>

      {/* Countdown bar */}
      {isWaiting && !question.selfPaced && (
        <div style={{ height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '99px', marginBottom: '10px', overflow: 'hidden' }}>
          <div
            style={{
              width: `${pct}%`,
              height: '100%',
              background: '#fde68a',
              transition: 'width 0.3s linear',
            }}
          />
        </div>
      )}

      <div className="chalk-note" style={{ fontSize: '1.15rem', marginBottom: '10px', color: '#f4f3ea' }}>
        {question.prompt}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {question.options.map((opt) => {
          const picked = selectedOptionId === opt.id;
          let borderColor = 'rgba(244,243,234,0.25)';
          let bg = 'rgba(255,255,255,0.03)';
          let textColor = '#f4f3ea';

          if (isRevealed) {
            if (opt.isCorrect) {
              borderColor = '#a7f3d0';
              bg = 'rgba(167,243,208,0.15)';
              textColor = '#a7f3d0';
            } else if (picked && !opt.isCorrect && !question.prediction) {
              borderColor = '#fda4af';
              bg = 'rgba(253,164,175,0.14)';
              textColor = '#fda4af';
            }
          } else if (picked) {
            borderColor = '#fde68a';
            bg = 'rgba(253,230,138,0.12)';
          }

          return (
            <button
              key={opt.id}
              type="button"
              disabled={isRevealed}
              onClick={() => onSelectOption(opt.id)}
              className="chalk-note"
              style={{
                textAlign: 'left',
                padding: '7px 12px',
                borderRadius: '8px',
                border: `1.5px solid ${borderColor}`,
                background: bg,
                color: textColor,
                fontSize: '1.05rem',
                cursor: isRevealed ? 'default' : 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span>
                <strong>{opt.id.toUpperCase()}.</strong> {opt.label}
              </span>
              {isRevealed && opt.isCorrect && <span>✓</span>}
              {isRevealed && picked && !opt.isCorrect && !question.prediction && <span>✗</span>}
            </button>
          );
        })}
      </div>

      {feedback && <p className="chalk-note" role="status">{feedback}</p>}

      {isRevealed && lastReward && (
        <div
          className="ui-sans"
          style={{
            marginTop: '10px',
            padding: '8px 12px',
            borderRadius: '8px',
            background: lastReward.isCorrect ? 'rgba(167, 243, 208, 0.16)' : 'rgba(253, 230, 138, 0.12)',
            border: `1.5px solid ${lastReward.isCorrect ? '#a7f3d0' : '#fde68a'}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '6px',
            fontSize: '0.82rem',
          }}
        >
          <span style={{ color: lastReward.isCorrect ? '#a7f3d0' : '#fde68a', fontWeight: 700 }}>
            {lastReward.isCorrect
              ? `🎉 Correct! +${lastReward.points} Drops earned${lastReward.speedBonus ? ' (incl. +25 Speed Bonus!)' : '!'}`
              : `💧 Nice try! +${lastReward.points} Participation Drops earned!`}
          </span>
          {lastReward.newBadge && (
            <span
              style={{
                background: '#fde68a',
                color: '#0b1712',
                padding: '3px 9px',
                borderRadius: '99px',
                fontWeight: 700,
                fontSize: '0.76rem',
              }}
            >
              {lastReward.newBadge.icon} Badge Unlocked: {lastReward.newBadge.name}!
            </span>
          )}
        </div>
      )}
    </div>
  );
}
