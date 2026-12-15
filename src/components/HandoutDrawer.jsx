import React, { useState } from 'react';

export function HandoutDrawer({ isOpen, onClose, data }) {
  const { FRONT_MATTER, LECTURE_CHAPTERS, STUDENT_HANDOUT } = data;
  const [tab, setTab] = useState('frontmatter');

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.72)',
        zIndex: 50,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '16px',
      }}
    >
      <div
        className="print-only-sheet ui-sans"
        style={{
          background: '#162921',
          color: '#f4f3ea',
          border: '2px solid rgba(253,230,138,0.45)',
          borderRadius: '14px',
          maxWidth: '860px',
          width: '100%',
          maxHeight: '88vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 24px 60px rgba(0,0,0,0.6)',
        }}
      >
        <div
          className="no-print"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '14px 18px',
            borderBottom: '1px solid rgba(255,255,255,0.12)',
            flexWrap: 'wrap',
            gap: '8px',
          }}
        >
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {[
              { id: 'frontmatter', label: '0. Front Matter & Objectives' },
              { id: 'handout', label: '1-Page Student Handout' },
              { id: 'answers', label: 'Answer Key' },
              { id: 'script', label: 'Full Voice Script' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '8px',
                  border: '1px solid rgba(255,255,255,0.2)',
                  background: tab === t.id ? '#fde68a' : 'rgba(255,255,255,0.06)',
                  color: tab === t.id ? '#11221b' : '#f4f3ea',
                  fontWeight: 600,
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              onClick={() => window.print()}
              style={{
                padding: '6px 12px',
                borderRadius: '8px',
                border: '1px solid #93e5f7',
                background: 'rgba(147,229,247,0.14)',
                color: '#93e5f7',
                fontWeight: 600,
                fontSize: '0.82rem',
                cursor: 'pointer',
              }}
            >
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '6px 12px',
                borderRadius: '8px',
                border: 'none',
                background: 'rgba(253,164,175,0.2)',
                color: '#fda4af',
                fontWeight: 600,
                fontSize: '0.82rem',
                cursor: 'pointer',
              }}
            >
              Close
            </button>
          </div>
        </div>

        <div style={{ padding: '20px', overflowY: 'auto', lineHeight: 1.55, fontSize: '0.94rem' }}>
          {tab === 'frontmatter' && (
            <div>
              <h2 style={{ marginTop: 0, color: '#fde68a' }}>{FRONT_MATTER.title}</h2>
              <p style={{ opacity: 0.85 }}>{FRONT_MATTER.subtitle}</p>
              <p>
                <strong>Audience:</strong> {FRONT_MATTER.audience}
              </p>
              <p>
                <strong>Prerequisites:</strong> {FRONT_MATTER.prerequisites.join(' • ')}
              </p>

              <h3 style={{ color: '#93e5f7' }}>Learning Objectives</h3>
              <ul>
                {FRONT_MATTER.objectives.map((o) => (
                  <li key={o.id}>
                    <strong>[{o.id}] {o.verb}</strong> {o.text}
                  </li>
                ))}
              </ul>

              <h3 style={{ color: '#a7f3d0' }}>Key Vocabulary</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '10px' }}>
                {FRONT_MATTER.vocabulary.map((v) => (
                  <div
                    key={v.term}
                    style={{
                      padding: '10px',
                      borderRadius: '8px',
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.1)',
                    }}
                  >
                    <strong style={{ color: '#fde68a' }}>{v.term}</strong>
                    <div style={{ fontSize: '0.86rem', opacity: 0.9, marginTop: '3px' }}>{v.def}</div>
                    {v.wordMeaning && <p><strong>Word clue</strong> · {v.wordMeaning}</p>}
                    {v.example && <p><strong>Example</strong> · {v.example}</p>}
                    {v.recall && <p><strong>Try to recall</strong> · {v.recall}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'handout' && (
            <div>
              <h2 style={{ marginTop: 0, color: '#fde68a' }}>Student Handout: The Journey Through the States of Water</h2>
              <p>
                <strong>Central Question:</strong> {FRONT_MATTER.title}
              </p>
              <h3 style={{ color: '#93e5f7' }}>States & Transitions Cheat Sheet</h3>
              <ul>
                <li><strong>Solid Ice (≤ 0°C):</strong> Rigid crystal, molecules vibrate in place. Melts (+Heat) → Liquid.</li>
                <li><strong>Liquid Water (0°C–100°C):</strong> Fixed volume, molecules slide freely.</li>
                <li><strong>Gas (Water Vapor):</strong> Fast, widely spaced, <em>invisible</em> H₂O molecules. Visible white "steam" is tiny condensed liquid droplets!</li>
                <li><strong>Boiling vs. Evaporation:</strong> Boiling forms gas bubbles throughout liquid at 100°C; evaporation happens gently at the surface at any temperature.</li>
                <li><strong>Bottom-Heated Stove Evaporation:</strong> Warm bottom water rises by convection to the top surface, where molecules have no liquid above holding them back and escape as vapor.</li>
                <li><strong>Latent Heat of Water:</strong> Hidden heat absorbed while temperature stays flat to break molecular bonds — 334 J/g for melting (0°C) and 2,260 J/g for vaporization (100°C).</li>
                <li><strong>Evaporation Rate Factors:</strong> Solar Heat ↑ (faster) • Wind ↑ (faster) • Humidity ↑ (slower) • Surface Area ↑ (faster).</li>
                <li><strong>Cooling Effect:</strong> Fastest, highest-energy molecules escape first, lowering the temperature of what stays behind.</li>
                <li><strong>Proof of Water Cycle &amp; Conservation:</strong> Airtight 100 g terrarium stays 100 g through evaporation &amp; condensation; saltwater evaporation leaves salt behind; Perrault (1674) showed rainfall ≈ 6× river flow.</li>
                <li><strong>Proof Earth Is 71% Water:</strong> Satellite mapping measures 361M km² ocean ÷ 510M km² total Earth = 70.8% (~71% water, ~29% land), confirmed by sonar &amp; 100-pin random globe sampling.</li>
                <li><strong>Earth Water Distribution:</strong> 97% Salty Oceans • 2.1% Ice/Glaciers • 0.6% Groundwater • &lt;0.03% Lakes & Rivers.</li>
              </ul>

              <h3 style={{ color: '#a7f3d0' }}>{STUDENT_HANDOUT.experiments[0].title}</h3>
              <p><strong>Materials:</strong> {STUDENT_HANDOUT.experiments[0].materials}</p>
              <ol>
                {STUDENT_HANDOUT.experiments[0].steps.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
            </div>
          )}

          {tab === 'answers' && (
            <div>
              <h2 style={{ marginTop: 0, color: '#a7f3d0' }}>Practice & Exit Ticket Answer Key</h2>
              <ol style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {STUDENT_HANDOUT.answerKey.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ol>
            </div>
          )}

          {tab === 'script' && (
            <div>
              <h2 style={{ marginTop: 0, color: '#fde68a' }}>Teacher Speaker Script (Continuous Voice Reference)</h2>
              {LECTURE_CHAPTERS.map((ch) => (
                <div key={ch.id} style={{ marginBottom: '18px' }}>
                  <h3 style={{ color: '#93e5f7', marginBottom: '6px' }}>
                    {ch.templateStep}: {ch.title} ({ch.duration})
                  </h3>
                  {ch.beats.map((b) => (
                    <div key={b.id} style={{ marginBottom: '8px', paddingLeft: '10px', borderLeft: '2px solid rgba(255,255,255,0.18)' }}>
                      <div>{b.spoken}</div>
                      {b.question && (
                        <div style={{ color: '#a7f3d0', fontSize: '0.88rem', marginTop: '4px' }}>
                          <em>[Wait {b.question.waitSeconds}s] → Answer: {b.question.answerSpoken}</em>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
