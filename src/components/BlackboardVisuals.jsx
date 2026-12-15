import React, { useId, useState } from 'react';

/**
 * Chalk SVG visual stage on the right half of the blackboard.
 * Every scene uses organic chalk strokes and animates in lockstep with the narration.
 */
export function BlackboardVisuals({
  scene,
  sceneState = {},
  progress = 1,
  labControls,
  onLabChange,
  interactiveMode,
}) {
  switch (scene) {
    case 'generated':
      return sceneState.visual ? <GeneratedVisual visual={sceneState.visual} progress={progress} /> : null;
    case 'aquaria-map':
      return <AquariaMapScene state={sceneState} />;
    case 'molecules-states':
      return <MolecularStatesScene state={sceneState} />;
    case 'experiment-lab':
      return (
        <ExperimentLabScene
          state={sceneState}
          labControls={labControls}
          onLabChange={onLabChange}
          interactiveMode={interactiveMode}
        />
      );
    case 'water-cycle':
      if (sceneState.proofMode === 'cycle-conservation') {
        return <CycleConservationProofScene />;
      }
      if (sceneState.proofMode === 'earth-71') {
        return <Earth71ProofScene />;
      }
      return sceneState.showDistribution ? (
        <WaterDistributionScene />
      ) : (
        <WaterCycleScene state={sceneState} />
      );
    case 'misconceptions':
      return <MisconceptionsScene state={sceneState} />;
    case 'applications':
      return <ApplicationsScene state={sceneState} />;
    case 'concept-map':
      return <ConceptMapScene state={sceneState} />;
    default:
      return <AquariaMapScene state={sceneState} />;
  }
}

const diagramTitles = {
  sequence: 'Sequence', timeline: 'Timeline', comparison: 'Comparison',
  cycle: 'Cycle', 'cause-effect': 'Cause and effect',
};

function GeneratedVisual({ visual, progress }) {
  if (visual.kind === 'illustration') return <AnnotatedIllustration visual={visual} progress={progress} />;
  const { kind, items } = visual;
  const comparison = kind === 'comparison';
  const Items = comparison ? 'ul' : 'ol';
  return (
    <div className="chalk-box studio-visual">
      <h3 className="chalk-hand">{diagramTitles[kind]}</h3>
      <Items className={`studio-diagram studio-diagram-${kind}`}>
        {items.map((item, index) => {
          const revealed = progress >= index / items.length * 0.85;
          const connector = Math.min(1, Math.max(0, (progress - index / items.length * 0.85) * items.length * 1.6));
          return (
            <li key={index} className={revealed ? 'diagram-revealed' : undefined} aria-hidden={!revealed}>
              <span className="diagram-node">{item}</span>
              {!comparison && index < items.length - 1 && (
                <span className="diagram-link" style={{ '--connector-progress': connector }} aria-hidden="true">↓</span>
              )}
            </li>
          );
        })}
      </Items>
      {kind === 'cycle' && progress >= 0.9 && <div className="diagram-loop">↻ Back to {items[0]}</div>}
    </div>
  );
}

function AnnotatedIllustration({ visual, progress }) {
  const arrowId = useId();
  const titleId = useId();
  const captionId = useId();
  const allShapes = visual.shapes.length;
  const callouts = visual.callouts ?? [];
  const visibleCallouts = callouts.filter((_, index) =>
    progress >= (allShapes + index) / (allShapes + callouts.length) * 0.82);
  const showCaption = visual.caption && progress >= 0.9;
  return (
    <figure className={`chalk-box studio-visual${callouts.length ? ' classroom-figure' : ''}`} style={{ margin: 0 }}>
      <figcaption id={titleId} className={callouts.length ? 'classroom-figure-title' : 'chalk-hand'}>{visual.title}</figcaption>
      <svg viewBox="0 0 400 240" width="100%" role="img"
        aria-labelledby={titleId} aria-describedby={showCaption ? captionId : undefined}>
        <defs>
          <marker id={arrowId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="context-stroke" />
          </marker>
        </defs>
        {visual.shapes.map((shape, index) => {
          const { kind, x, y, w, h, toX, toY, color } = shape;
          const stroke = `var(--chalk-${color})`;
          const lineStyle = { stroke, strokeWidth: 2, strokeDasharray: shape.dashed ? '5 4' : undefined };
          const fillStyle = { fill: stroke, fillOpacity: shape.fill ? 0.38 : 0.12 };
          const points = shape.points?.map(point => `${point.x},${point.y}`).join(' ');
          const visible = progress >= index / (allShapes + callouts.length) * 0.82;
          return (
            <g key={index} className={visible ? 'illustration-part illustration-part-visible' : 'illustration-part'}>
              {kind === 'box' && <rect x={x} y={y} width={w} height={h} rx="4" {...lineStyle} {...fillStyle} />}
              {kind === 'ellipse' && <ellipse cx={x + w / 2} cy={y + h / 2} rx={w / 2} ry={h / 2} {...lineStyle} {...fillStyle} />}
              {(kind === 'arrow' || kind === 'line') && <line x1={x} y1={y} x2={toX} y2={toY} {...lineStyle} markerEnd={kind === 'arrow' ? `url(#${arrowId})` : undefined} />}
              {kind === 'curve' && <path d={`M ${x} ${y} Q ${shape.controlX} ${shape.controlY} ${toX} ${toY}`} fill="none" {...lineStyle} />}
              {kind === 'polygon' && <polygon points={points} {...lineStyle} {...fillStyle} />}
              {kind === 'polyline' && <polyline points={points} fill="none" {...lineStyle} />}
              {kind === 'label' && <text x={x} y={y} textAnchor={shape.align} fill={stroke} fontSize="14">{shape.text}</text>}
            </g>
          );
        })}
        {visibleCallouts.map(({ x, y }, index) => (
          <g className="classroom-figure-marker" key={index} transform={`translate(${x} ${y})`} aria-hidden="true">
            <circle r="10" />
            <text textAnchor="middle" dominantBaseline="central">{index + 1}</text>
          </g>
        ))}
      </svg>
      {visibleCallouts.length > 0 && (
        <ol className="classroom-figure-key" aria-label="Diagram callouts">
          {visibleCallouts.map(({ label, detail }, index) => (
            <li key={index}>
              <span className="classroom-figure-number" aria-hidden="true">{index + 1}</span>
              <div><strong>{label}</strong><p>{detail}</p></div>
            </li>
          ))}
        </ol>
      )}
      {showCaption && <p className={callouts.length ? 'classroom-figure-caption' : undefined} id={captionId}>{visual.caption}</p>}
    </figure>
  );
}

/* ---------- 1. THE REALM OF AQUARIA (IMAGINARY WORLD MAP) ---------- */
function AquariaMapScene({ state }) {
  const active = state.activeZone || 'bay';
  const showPath = !!state.showPath;
  const isRain = state.weather === 'rain';

  const zones = [
    { id: 'glacier', x: 115, y: 92, label: 'Frostcrown Glacier (-10°C)', sub: 'SOLID ICE', color: '#93e5f7' },
    { id: 'river', x: 195, y: 175, label: 'Whispering River (12°C)', sub: 'MELT & FLOW', color: '#a7f3d0' },
    { id: 'bay', x: 350, y: 268, label: 'Sunlit Kettle Bay (28°C)', sub: 'SOLAR EVAPORATION', color: '#fde68a' },
    { id: 'cloudspire', x: 365, y: 82, label: 'Misty Cloudspire (-2°C)', sub: 'CONDENSATION', color: '#f4f3ea' },
    { id: 'valley', x: 245, y: 118, label: 'Emerald Valley', sub: 'RAIN & LIFE', color: '#a7f3d0' },
  ];

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <div className="chalk-hand chalk-glow-yellow" style={{ fontSize: '1.35rem', textAlign: 'center' }}>
        Map of Aquaria — Captain Droplet’s Expedition
      </div>
      <svg viewBox="0 0 480 330" style={{ width: '100%', maxHeight: '340px', overflow: 'visible' }}>
        <defs>
          <filter id="chalkRough">
            <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.4" />
          </filter>
        </defs>

        {/* Compass Rose */}
        <g transform="translate(432, 42)" opacity="0.75">
          <circle cx="0" cy="0" r="18" fill="none" stroke="#f4f3ea" strokeWidth="1.2" strokeDasharray="3 3" />
          <path d="M0,-22 L4,-4 L22,0 L4,4 L0,22 L-4,4 L-22,0 L-4,-4 Z" fill="none" stroke="#fde68a" strokeWidth="1.3" />
          <text x="0" y="-25" textAnchor="middle" fill="#fde68a" fontSize="11">N</text>
        </g>

        {/* Sun */}
        <g transform="translate(415, 160)" className="anim-float">
          <circle cx="0" cy="0" r="18" fill="rgba(253,230,138,0.15)" stroke="#fde68a" strokeWidth="2" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="0"
              y1="-23"
              x2="0"
              y2="-30"
              stroke="#fde68a"
              strokeWidth="1.8"
              transform={`rotate(${deg})`}
            />
          ))}
          <text x="0" y="42" textAnchor="middle" fill="#fde68a" fontSize="11">Solar Heat</text>
        </g>

        {/* Island Coastline */}
        <path
          d="M 55,140 Q 75,65 160,72 Q 230,52 295,88 Q 340,120 325,185 Q 375,215 395,255 Q 330,295 235,288 Q 145,295 82,250 Q 42,200 55,140 Z"
          fill="rgba(167,243,208,0.06)"
          stroke="#f4f3ea"
          strokeWidth="2.4"
          strokeDasharray="6 3"
          filter="url(#chalkRough)"
          className="chalk-draw"
        />

        {/* Mountain & Glacier */}
        <path d="M 80,132 L 118,62 L 156,132" fill="rgba(147,229,247,0.15)" stroke="#93e5f7" strokeWidth="2.2" />
        <path d="M 102,92 L 118,84 L 134,92" fill="none" stroke="#f4f3ea" strokeWidth="1.8" />

        {/* Whispering River */}
        <path
          d="M 128,132 Q 170,152 195,185 Q 230,225 315,248"
          fill="none"
          stroke="#93e5f7"
          strokeWidth="4"
          strokeLinecap="round"
          className="chalk-draw"
        />

        {/* Puddle on Pier */}
        {state.showPuddle && (
          <g transform="translate(325, 250)">
            <ellipse cx="0" cy="0" rx="22" ry="8" fill="rgba(147,229,247,0.35)" stroke="#93e5f7" strokeWidth="1.8" />
            <text x="0" y="20" textAnchor="middle" fill="#fda4af" fontSize="11">Vanishing Puddle!</text>
          </g>
        )}

        {/* Vapor arrows rising from Bay */}
        <g opacity="0.85">
          {[335, 355, 375].map((x, idx) => (
            <path
              key={x}
              d={`M ${x},238 Q ${x - 8},200 ${x + 4},160`}
              fill="none"
              stroke="#fde68a"
              strokeWidth="1.8"
              strokeDasharray="4 4"
              className="anim-vapor"
              style={{ animationDelay: `${idx * 0.55}s` }}
            />
          ))}
        </g>

        {/* Cloud at Cloudspire */}
        <g transform="translate(345, 76)" className="anim-float">
          <path
            d="M -36,8 Q -42,-8 -24,-10 Q -14,-26 8,-20 Q 28,-24 34,-6 Q 48,-2 40,12 L -32,12 Z"
            fill="rgba(244,243,234,0.12)"
            stroke="#f4f3ea"
            strokeWidth="2.2"
          />
          {isRain &&
            [-20, -6, 8, 22].map((rx, i) => (
              <line
                key={rx}
                x1={rx}
                y1="16"
                x2={rx - 4}
                y2="30"
                stroke="#93e5f7"
                strokeWidth="2"
                className="anim-rain"
                style={{ animationDelay: `${i * 0.22}s` }}
              />
            ))}
        </g>

        {/* Full Journey Loop Arrows */}
        {showPath && (
          <path
            d="M 355,220 C 375,170 375,130 355,95 C 300,72 200,72 135,88"
            fill="none"
            stroke="#fde68a"
            strokeWidth="2"
            strokeDasharray="5 5"
          />
        )}

        {/* Map Pins */}
        {zones.map((z) => {
          const isHot = active === z.id || (active === 'peaks' && (z.id === 'glacier' || z.id === 'cloudspire'));
          return (
            <g key={z.id} transform={`translate(${z.x}, ${z.y})`}>
              {isHot && (
                <circle cx="0" cy="0" r="14" fill="none" stroke={z.color} strokeWidth="1.8" strokeDasharray="3 3" />
              )}
              <circle cx="0" cy="0" r={isHot ? 7 : 5} fill={z.color} />
              <text
                x="0"
                y={z.y < 120 ? -14 : 20}
                textAnchor="middle"
                fill={z.color}
                fontSize="12"
                fontWeight={isHot ? '700' : '500'}
              >
                {z.label}
              </text>
              {isHot && (
                <text x="0" y={z.y < 120 ? -27 : 33} textAnchor="middle" fill="#f4f3ea" fontSize="10" opacity="0.85">
                  [{z.sub}]
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ---------- 2. MOLECULAR ZOOM: SOLID, LIQUID, BOILING, VAPOR vs STEAM ---------- */
function MolecularStatesScene({ state }) {
  const mode = state.mode || 'overview';

  if (mode === 'overview') {
    const panels = [
      { title: 'SOLID (Ice)', temp: '≤ 0°C', desc: 'Locked & vibrating', cls: 'anim-vibrate', color: '#93e5f7' },
      { title: 'LIQUID (Water)', temp: '0°C – 100°C', desc: 'Sliding & flowing', cls: 'anim-slide', color: '#a7f3d0' },
      { title: 'GAS (Vapor)', temp: 'Any temp / 100°C', desc: 'Fast, far apart, invisible', cls: 'anim-zip', color: '#fde68a' },
    ];
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%' }}>
        <div className="chalk-hand chalk-glow-cyan" style={{ fontSize: '1.35rem', textAlign: 'center' }}>
          Molecular Zoom: The 3 States of H₂O
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
          {panels.map((p, idx) => (
            <div key={p.title} className="chalk-box" style={{ borderColor: p.color, textAlign: 'center', padding: '10px' }}>
              <div className="chalk-hand" style={{ color: p.color, fontSize: '1.2rem', fontWeight: 700 }}>{p.title}</div>
              <svg viewBox="0 0 110 110" style={{ width: '100%', height: '105px' }}>
                {idx === 0 &&
                  [25, 55, 85].flatMap((x) =>
                    [30, 60, 90].map((y) => (
                      <circle key={`${x}-${y}`} cx={x} cy={y} r="7" fill="none" stroke={p.color} strokeWidth="2" className={p.cls} />
                    ))
                  )}
                {idx === 1 &&
                  [
                    [28, 78], [52, 84], [78, 76], [38, 56], [66, 58], [48, 38],
                  ].map(([x, y], i) => (
                    <circle
                      key={i}
                      cx={x}
                      cy={y}
                      r="7.5"
                      fill="rgba(167,243,208,0.2)"
                      stroke={p.color}
                      strokeWidth="2"
                      className={p.cls}
                      style={{ animationDelay: `${i * 0.25}s` }}
                    />
                  ))}
                {idx === 2 &&
                  [
                    [22, 32], [75, 25], [48, 65], [82, 82],
                  ].map(([x, y], i) => (
                    <circle
                      key={i}
                      cx={x}
                      cy={y}
                      r="6"
                      fill="none"
                      stroke={p.color}
                      strokeWidth="2"
                      strokeDasharray="2 2"
                      className={p.cls}
                      style={{ animationDelay: `${i * 0.35}s` }}
                    />
                  ))}
              </svg>
              <div style={{ fontSize: '0.95rem', color: '#f4f3ea' }}>{p.temp}</div>
              <div style={{ fontSize: '0.88rem', opacity: 0.8 }}>{p.desc}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (mode === 'kettle-mist') {
    return (
      <div style={{ width: '100%', textAlign: 'center' }}>
        <div className="chalk-hand chalk-glow-yellow" style={{ fontSize: '1.4rem', marginBottom: '6px' }}>
          The Kettle Secret: True Gas Vapor vs. Visible "Steam"
        </div>
        <svg viewBox="0 0 420 260" style={{ width: '100%', maxHeight: '290px' }}>
          {/* Kettle Body */}
          <path d="M 80,195 L 100,115 L 185,115 L 205,195 Z" fill="rgba(147,229,247,0.12)" stroke="#f4f3ea" strokeWidth="2.5" />
          <path d="M 110,115 Q 142,88 175,115" fill="none" stroke="#f4f3ea" strokeWidth="2.2" />
          <path d="M 188,140 L 235,115 L 242,126 L 195,155" fill="none" stroke="#f4f3ea" strokeWidth="2.2" />
          {/* Flame */}
          <path d="M 115,215 Q 125,196 135,215 Q 145,194 155,215 Q 165,198 175,215" fill="none" stroke="#fda4af" strokeWidth="2.5" />
          {/* Invisible Gap */}
          <rect x="242" y="92" width="44" height="38" fill="none" stroke="#fde68a" strokeDasharray="4 3" strokeWidth="1.5" />
          <text x="264" y="84" textAnchor="middle" fill="#fde68a" fontSize="12">Clear Gap!</text>
          <text x="264" y="148" textAnchor="middle" fill="#fde68a" fontSize="11">Invisible Gas</text>
          <text x="264" y="162" textAnchor="middle" fill="#fde68a" fontSize="11">(Water Vapor)</text>

          {/* White Condensed Mist Cloud */}
          <g transform="translate(335, 72)" className="anim-float">
            <path
              d="M -40,12 Q -48,-10 -24,-14 Q -10,-32 14,-24 Q 38,-28 42,-4 Q 56,2 44,18 L -34,18 Z"
              fill="rgba(244,243,234,0.18)"
              stroke="#93e5f7"
              strokeWidth="2.2"
            />
            {[[-16, 2], [4, -6], [22, 4], [-2, 8]].map(([cx, cy], idx) => (
              <circle key={idx} cx={cx} cy={cy} r="3" fill="#93e5f7" />
            ))}
            <text x="4" y="38" textAnchor="middle" fill="#93e5f7" fontSize="12" fontWeight="700">
              White "Steam" Cloud
            </text>
            <text x="4" y="54" textAnchor="middle" fill="#f4f3ea" fontSize="11">
              = Tiny LIQUID droplets!
            </text>
          </g>
        </svg>
      </div>
    );
  }

  if (mode === 'stove-convection') {
    return (
      <div style={{ width: '100%', textAlign: 'center' }}>
        <div className="chalk-hand chalk-glow-yellow" style={{ fontSize: '1.35rem', marginBottom: '6px' }}>
          Stove Bottom Heat → Convection → Top Surface Escape
        </div>
        <svg viewBox="0 0 420 260" style={{ width: '100%', maxHeight: '280px' }}>
          {/* Pot */}
          <path d="M 105,78 L 105,205 L 285,205 L 285,78" fill="none" stroke="#f4f3ea" strokeWidth="3" />
          <path d="M 107,108 Q 150,100 195,108 T 283,108 L 283,203 L 107,203 Z" fill="rgba(147,229,247,0.13)" />
          {/* Burner flame at bottom */}
          <path d="M 135,232 Q 150,212 165,232 Q 180,210 195,232 Q 210,212 225,232 Q 240,212 255,232" fill="none" stroke="#fda4af" strokeWidth="2.8" />
          <text x="195" y="250" textAnchor="middle" fill="#fda4af" fontSize="11">Bottom Stove Heat</text>
          {/* Rising Convection Loops */}
          <path d="M 195,192 C 195,155 155,145 155,115" fill="none" stroke="#fde68a" strokeWidth="2.2" strokeDasharray="4 3" className="anim-vapor" />
          <path d="M 195,192 C 195,155 235,145 235,115" fill="none" stroke="#fde68a" strokeWidth="2.2" strokeDasharray="4 3" className="anim-vapor" style={{ animationDelay: '0.4s' }} />
          <text x="195" y="166" textAnchor="middle" fill="#fde68a" fontSize="11">Hot Convection Rises ↑</text>
          {/* Surface Escape */}
          {[148, 195, 242].map((vx, i) => (
            <path key={vx} d={`M ${vx},100 Q ${vx - 6},72 ${vx + 4},42`} fill="none" stroke="#93e5f7" strokeWidth="2" strokeDasharray="3 3" className="anim-vapor" style={{ animationDelay: `${i * 0.35}s` }} />
          ))}
          <text x="195" y="28" textAnchor="middle" fill="#93e5f7" fontSize="12" fontWeight="700">
            No liquid above surface → Fast molecules escape!
          </text>
        </svg>
      </div>
    );
  }

  if (mode === 'latent-heat') {
    return (
      <div style={{ width: '100%', textAlign: 'center' }}>
        <div className="chalk-hand chalk-glow-cyan" style={{ fontSize: '1.35rem', marginBottom: '6px' }}>
          Latent (Hidden) Heat Curve of Water
        </div>
        <svg viewBox="0 0 430 250" style={{ width: '100%', maxHeight: '275px' }}>
          {/* Axes */}
          <line x1="55" y1="205" x2="405" y2="205" stroke="#f4f3ea" strokeWidth="2" />
          <line x1="55" y1="25" x2="55" y2="205" stroke="#f4f3ea" strokeWidth="2" />
          <text x="230" y="232" textAnchor="middle" fill="#fde68a" fontSize="11.5">Heat Added (Joules) →</text>
          <text x="24" y="115" textAnchor="middle" fill="#93e5f7" fontSize="11.5" transform="rotate(-90 24 115)">Temp (°C)</text>

          {/* Heating Curve with Flat Latent Plateaus */}
          <polyline
            points="65,190 105,155 165,155 245,65 345,65 395,28"
            fill="none"
            stroke="#a7f3d0"
            strokeWidth="3.2"
            className="chalk-draw"
          />

          {/* 0°C Melting Plateau */}
          <rect x="103" y="140" width="66" height="28" rx="4" fill="rgba(147,229,247,0.14)" stroke="#93e5f7" strokeDasharray="3 3" />
          <text x="136" y="133" textAnchor="middle" fill="#93e5f7" fontSize="10.5" fontWeight="700">FLAT at 0°C!</text>
          <text x="136" y="182" textAnchor="middle" fill="#93e5f7" fontSize="10">Fusion: 334 J/g</text>

          {/* 100°C Boiling Plateau */}
          <rect x="243" y="50" width="104" height="28" rx="4" fill="rgba(253,164,175,0.14)" stroke="#fda4af" strokeDasharray="3 3" />
          <text x="295" y="42" textAnchor="middle" fill="#fda4af" fontSize="10.5" fontWeight="700">FLAT at 100°C!</text>
          <text x="295" y="95" textAnchor="middle" fill="#fda4af" fontSize="10">Vaporization: 2,260 J/g</text>

          <text x="86" y="184" textAnchor="middle" fill="#f4f3ea" fontSize="9.5">Ice</text>
          <text x="205" y="118" textAnchor="middle" fill="#a7f3d0" fontSize="10">Liquid</text>
          <text x="378" y="48" textAnchor="middle" fill="#fde68a" fontSize="10">Gas</text>
        </svg>
      </div>
    );
  }

  // Focused Solid / Liquid / Boiling view
  const isSolid = mode === 'solid';
  const isBoiling = mode === 'boiling';
  const color = isSolid ? '#93e5f7' : isBoiling ? '#fda4af' : '#a7f3d0';

  return (
    <div style={{ width: '100%', textAlign: 'center' }}>
      <div className="chalk-hand" style={{ color, fontSize: '1.45rem', marginBottom: '6px' }}>
        {isSolid && 'Solid Ice Crystal (≤ 0°C) — Vibrating in Place'}
        {mode === 'liquid' && 'Liquid Water (0°C–100°C) — Sliding & Flowing'}
        {isBoiling && 'Boiling Water (100°C) — Gas Bubbles Inside Liquid!'}
      </div>
      <svg viewBox="0 0 380 250" style={{ width: '100%', maxHeight: '280px' }}>
        {/* Container Beaker */}
        <path d="M 95,40 L 95,215 L 285,215 L 285,40" fill="none" stroke="#f4f3ea" strokeWidth="3" />
        {!isSolid && (
          <path d="M 97,108 Q 145,98 190,108 T 283,108 L 283,213 L 97,213 Z" fill="rgba(147,229,247,0.12)" />
        )}

        {isSolid &&
          [135, 172, 209, 246].flatMap((x) =>
            [115, 152, 189].map((y) => (
              <g key={`${x}-${y}`} className="anim-vibrate">
                <circle cx={x} cy={y} r="12" fill="rgba(147,229,247,0.18)" stroke="#93e5f7" strokeWidth="2" />
                <text x={x} y={y + 4} textAnchor="middle" fill="#f4f3ea" fontSize="9">H₂O</text>
              </g>
            ))
          )}

        {mode === 'liquid' &&
          [
            [130, 140], [175, 155], [220, 138], [255, 162],
            [145, 186], [195, 192], [240, 185],
          ].map(([x, y], i) => (
            <g key={i} className="anim-slide" style={{ animationDelay: `${i * 0.25}s` }}>
              <circle cx={x} cy={y} r="11" fill="rgba(167,243,208,0.18)" stroke="#a7f3d0" strokeWidth="2" />
              <text x={x} y={y + 3} textAnchor="middle" fill="#f4f3ea" fontSize="9">H₂O</text>
            </g>
          ))}

        {isBoiling && (
          <>
            {/* Burner flame */}
            <path d="M 135,236 Q 150,218 165,236 Q 180,215 195,236 Q 210,218 225,236 Q 240,218 250,236" fill="none" stroke="#fda4af" strokeWidth="2.8" />
            {/* Rising gas bubbles inside liquid */}
            {[
              [140, 185, 8], [185, 165, 12], [225, 192, 9], [165, 132, 13], [240, 145, 11],
            ].map(([bx, by, br], i) => (
              <g key={i} className="anim-vapor" style={{ animationDelay: `${i * 0.35}s` }}>
                <circle cx={bx} cy={by} r={br} fill="none" stroke="#fde68a" strokeWidth="2" />
              </g>
            ))}
            <text x="190" y="75" textAnchor="middle" fill="#fde68a" fontSize="13">
              Invisible Gas Vapor Escaping (100°C)
            </text>
          </>
        )}
      </svg>
    </div>
  );
}

/* ---------- 3. CUSTOM EXPERIMENT: TWIN-CHAMBER ISLAND LAB ---------- */
function ExperimentLabScene({ state, labControls, onLabChange, interactiveMode }) {
  const solar = interactiveMode ? labControls.solar : (state.solar ?? 75);
  const wind = interactiveMode ? labControls.wind : (state.wind ?? 25);
  const humidity = interactiveMode ? labControls.humidity : (state.humidity ?? 30);
  const iceLid = interactiveMode ? labControls.iceLid : (state.iceLid ?? true);

  // Compute physical rate & cooling drop
  const rawRate = Math.max(5, Math.round((solar * 0.65 + wind * 0.55) * (1 - humidity / 135)));
  const tempDrop = ((rawRate / 100) * 8.5).toFixed(1);
  const dishTemp = (22 + solar * 0.14 - Number(tempDrop)).toFixed(1);
  const condensationDrops = iceLid ? Math.max(1, Math.round(rawRate / 22)) : 0;

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <div className="chalk-hand chalk-glow-yellow" style={{ fontSize: '1.3rem', textAlign: 'center' }}>
        Custom Experiment: Twin-Chamber Vaporization & Condensation Lab
      </div>

      <svg viewBox="0 0 460 250" style={{ width: '100%', maxHeight: '250px' }}>
        {/* Solar Lamp */}
        <g transform="translate(65, 45)">
          <circle cx="0" cy="0" r={12 + solar * 0.08} fill="rgba(253,230,138,0.2)" stroke="#fde68a" strokeWidth="2.2" />
          <text x="0" y="-22" textAnchor="middle" fill="#fde68a" fontSize="11">Solar Heat: {solar}%</text>
          {solar > 20 && (
            <>
              <line x1="16" y1="12" x2="72" y2="95" stroke="#fde68a" strokeWidth="1.5" strokeDasharray="4 4" />
              <line x1="8" y1="18" x2="48" y2="105" stroke="#fde68a" strokeWidth="1.5" strokeDasharray="4 4" />
            </>
          )}
        </g>

        {/* Wind Fan */}
        <g transform="translate(48, 152)">
          <circle cx="0" cy="0" r="18" fill="none" stroke="#93e5f7" strokeWidth="2" />
          <g className={wind > 15 ? 'anim-spin' : ''} style={{ animationDuration: `${Math.max(0.25, 1.8 - wind * 0.015)}s` }}>
            <line x1="-11" y1="0" x2="11" y2="0" stroke="#93e5f7" strokeWidth="3" />
            <line x1="0" y1="-11" x2="0" y2="11" stroke="#93e5f7" strokeWidth="3" />
          </g>
          <text x="0" y="32" textAnchor="middle" fill="#93e5f7" fontSize="11">Wind: {wind}%</text>
          {wind > 20 && (
            <path d="M 24,-6 Q 48,-12 68,-4 M 24,6 Q 48,2 72,8" fill="none" stroke="#93e5f7" strokeWidth="1.6" strokeDasharray="5 3" />
          )}
        </g>

        {/* Glass Chamber */}
        <path d="M 120,210 L 120,90 L 315,52 L 315,210 Z" fill="rgba(255,255,255,0.03)" stroke="#f4f3ea" strokeWidth="2.4" />

        {/* Ice Cubes on Slanted Roof */}
        {iceLid && (
          <g>
            <rect x="175" y="55" width="22" height="16" rx="3" transform="rotate(-11 175 55)" fill="rgba(147,229,247,0.3)" stroke="#93e5f7" strokeWidth="1.8" />
            <rect x="208" y="49" width="22" height="16" rx="3" transform="rotate(-11 208 49)" fill="rgba(147,229,247,0.3)" stroke="#93e5f7" strokeWidth="1.8" />
            <text x="215" y="38" textAnchor="middle" fill="#93e5f7" fontSize="11">Ice-Chilled Glass Lid</text>
          </g>
        )}

        {/* Warm Ocean Tray */}
        <rect x="135" y="176" width="110" height="28" rx="3" fill="rgba(147,229,247,0.22)" stroke="#93e5f7" strokeWidth="2" />
        <text x="190" y="195" textAnchor="middle" fill="#f4f3ea" fontSize="11">Warm Water Dish</text>

        {/* Thermometer showing Cooling Effect */}
        <g transform="translate(152, 130)">
          <rect x="-4" y="0" width="8" height="44" rx="4" fill="none" stroke="#f4f3ea" strokeWidth="1.6" />
          <circle cx="0" cy="48" r="7" fill="#a7f3d0" />
          <rect x="-2" y={18 + Math.min(20, Number(tempDrop) * 2)} width="4" height={28 - Math.min(20, Number(tempDrop) * 2)} fill="#a7f3d0" />
          <text x="-10" y="-6" textAnchor="middle" fill="#a7f3d0" fontSize="10">{dishTemp}°C (-{tempDrop}°)</text>
        </g>

        {/* Rising Vapor Arrows */}
        {[175, 198, 222].map((vx, i) => (
          <path
            key={vx}
            d={`M ${vx},170 Q ${vx - 6},135 ${vx + 4},100`}
            fill="none"
            stroke="#fde68a"
            strokeWidth="1.7"
            strokeDasharray="3 3"
            className="anim-vapor"
            style={{ animationDelay: `${i * 0.45}s`, animationDuration: `${Math.max(0.9, 2.8 - rawRate * 0.018)}s` }}
          />
        ))}

        {/* Condensed Rain into Freshwater Cup */}
        <rect x="268" y="174" width="36" height="32" fill="rgba(167,243,208,0.2)" stroke="#a7f3d0" strokeWidth="2" />
        <text x="286" y="223" textAnchor="middle" fill="#a7f3d0" fontSize="10">Fresh Cup</text>

        {Array.from({ length: condensationDrops }).map((_, idx) => (
          <circle
            key={idx}
            cx={276 + idx * 7}
            cy={74 + idx * 4}
            r="3"
            fill="#93e5f7"
            className="anim-rain"
            style={{ animationDelay: `${idx * 0.28}s` }}
          />
        ))}

        {/* Live Readouts Chalk Box */}
        <g transform="translate(335, 78)">
          <rect x="0" y="0" width="118" height="125" rx="8" fill="rgba(255,255,255,0.03)" stroke="#fde68a" strokeDasharray="4 3" />
          <text x="59" y="22" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="700">Live Readings</text>
          <text x="10" y="46" fill="#f4f3ea" fontSize="11">Evap Rate: {rawRate}%</text>
          <text x="10" y="68" fill="#93e5f7" fontSize="11">Humidity: {humidity}%</text>
          <text x="10" y="90" fill="#a7f3d0" fontSize="11">Cooling: −{tempDrop}°C</text>
          <text x="10" y="112" fill="#fda4af" fontSize="11">
            Rain: {iceLid ? `${condensationDrops}x drops` : 'No lid!'}
          </text>
        </g>
      </svg>

      {/* Interactive Controls */}
      <div
        className="chalk-box ui-sans"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: '8px',
          padding: '8px 10px',
          fontSize: '0.75rem',
          borderColor: 'rgba(147,229,247,0.45)',
        }}
      >
        <label style={{ display: 'flex', flexDirection: 'column', gap: '2px', color: '#fde68a' }}>
          <span>Solar Heat ({solar}%)</span>
          <input type="range" min="10" max="100" value={solar} onChange={(e) => onLabChange({ solar: Number(e.target.value) })} />
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: '2px', color: '#93e5f7' }}>
          <span>Wind Fan ({wind}%)</span>
          <input type="range" min="0" max="100" value={wind} onChange={(e) => onLabChange({ wind: Number(e.target.value) })} />
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: '2px', color: '#fda4af' }}>
          <span>Humidity ({humidity}%)</span>
          <input type="range" min="10" max="95" value={humidity} onChange={(e) => onLabChange({ humidity: Number(e.target.value) })} />
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#a7f3d0', cursor: 'pointer' }}>
          <input type="checkbox" checked={iceLid} onChange={(e) => onLabChange({ iceLid: e.target.checked })} />
          <span>Ice-Cold Lid</span>
        </label>
      </div>
    </div>
  );
}

/* ---------- 4. WATER CYCLE CHALK MURAL ---------- */
function WaterCycleScene() {
  return (
    <div style={{ width: '100%', textAlign: 'center' }}>
      <div className="chalk-hand chalk-glow-cyan" style={{ fontSize: '1.35rem', marginBottom: '4px' }}>
        The Great Sky Engine: Water Cycle
      </div>
      <svg viewBox="0 0 460 275" style={{ width: '100%', maxHeight: '300px' }}>
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#93e5f7" />
          </marker>
        </defs>
        {/* Sun */}
        <circle cx="405" cy="48" r="22" fill="rgba(253,230,138,0.18)" stroke="#fde68a" strokeWidth="2.2" />
        <text x="405" y="84" textAnchor="middle" fill="#fde68a" fontSize="11">Solar Heat</text>

        {/* Mountains & Land */}
        <path d="M 20,210 L 95,95 L 165,180 L 265,205 L 440,205" fill="none" stroke="#a7f3d0" strokeWidth="2.5" />
        {/* Ocean */}
        <path d="M 265,205 L 440,205 L 440,255 L 245,255 Z" fill="rgba(147,229,247,0.18)" stroke="#93e5f7" strokeWidth="2" />
        <text x="355" y="236" textAnchor="middle" fill="#93e5f7" fontSize="13">Salty Ocean</text>

        {/* Tree Transpiration */}
        <path d="M 192,190 L 192,165" stroke="#fde68a" strokeWidth="3" />
        <circle cx="192" cy="154" r="14" fill="rgba(167,243,208,0.2)" stroke="#a7f3d0" strokeWidth="2" />
        <text x="192" y="132" textAnchor="middle" fill="#a7f3d0" fontSize="10">Transpiration</text>

        {/* Evaporation Arrows */}
        {[315, 345, 375].map((x, idx) => (
          <path
            key={x}
            d={`M ${x},198 Q ${x - 8},150 ${x + 2},108`}
            fill="none"
            stroke="#fde68a"
            strokeWidth="2"
            strokeDasharray="4 4"
            className="anim-vapor"
            style={{ animationDelay: `${idx * 0.5}s` }}
          />
        ))}
        <text x="345" y="154" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="700">Evaporation ↑</text>

        {/* Cloud & Condensation */}
        <g transform="translate(175, 58)" className="anim-float">
          <path
            d="M -55,10 Q -65,-14 -32,-16 Q -14,-36 16,-26 Q 48,-32 54,-6 Q 74,2 56,18 L -48,18 Z"
            fill="rgba(244,243,234,0.14)"
            stroke="#f4f3ea"
            strokeWidth="2.3"
          />
          <text x="2" y="2" textAnchor="middle" fill="#f4f3ea" fontSize="12" fontWeight="700">Condensation</text>
        </g>

        {/* Wind Arrow across sky */}
        <path d="M 320,62 L 245,62" stroke="#93e5f7" strokeWidth="2" markerEnd="url(#arrow)" strokeDasharray="5 3" />

        {/* Precipitation */}
        {[100, 118, 136, 154].map((x, i) => (
          <line
            key={x}
            x1={x}
            y1="82"
            x2={x - 5}
            y2="105"
            stroke="#93e5f7"
            strokeWidth="2.2"
            className="anim-rain"
            style={{ animationDelay: `${i * 0.22}s` }}
          />
        ))}
        <text x="72" y="80" textAnchor="middle" fill="#93e5f7" fontSize="12" fontWeight="700">Precipitation ↓</text>

        {/* Runoff Arrow */}
        <path d="M 140,185 Q 200,202 255,218" fill="none" stroke="#a7f3d0" strokeWidth="2.4" strokeDasharray="5 3" />
        <text x="195" y="232" textAnchor="middle" fill="#a7f3d0" fontSize="11">Runoff & Collection →</text>
      </svg>
    </div>
  );
}

/* ---------- 5B. PROOF OF WATER CYCLE, CONVERSION & CONSERVATION ---------- */
function CycleConservationProofScene() {
  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <div className="chalk-hand chalk-glow-yellow" style={{ fontSize: '1.35rem', textAlign: 'center' }}>
        Proof: Water Converts States &amp; Is Conserved!
      </div>
      <svg viewBox="0 0 460 250" style={{ width: '100%', maxHeight: '260px' }}>
        {/* Left: Sealed Terrarium on 100.0g Scale */}
        <g transform="translate(20, 12)">
          <text x="95" y="16" textAnchor="middle" fill="#a7f3d0" fontSize="12" fontWeight="700">
            1. Airtight Jar Scale Proof
          </text>
          {/* Jar */}
          <path d="M 42,58 L 42,165 L 148,165 L 148,58 Q 148,38 95,38 Q 42,38 42,58 Z" fill="rgba(147,229,247,0.06)" stroke="#f4f3ea" strokeWidth="2.2" />
          {/* Tight cork/seal */}
          <rect x="72" y="30" width="46" height="10" rx="3" fill="rgba(253,230,138,0.28)" stroke="#fde68a" strokeWidth="1.8" />
          <text x="95" y="26" textAnchor="middle" fill="#fde68a" fontSize="9.5">AIRTIGHT SEAL</text>
          {/* Water & Plant inside */}
          <rect x="46" y="138" width="98" height="24" fill="rgba(147,229,247,0.25)" stroke="#93e5f7" strokeWidth="1.5" />
          <path d="M 118,138 L 118,112 M 118,122 L 106,112 M 118,120 L 130,110" stroke="#a7f3d0" strokeWidth="2.2" />
          {/* Vapor & Condensation Rain inside jar */}
          <path d="M 72,132 Q 66,105 74,78" fill="none" stroke="#fde68a" strokeWidth="1.6" strokeDasharray="3 3" className="anim-vapor" />
          <circle cx="88" cy="54" r="3" fill="#93e5f7" className="anim-rain" />
          <circle cx="105" cy="58" r="3" fill="#93e5f7" className="anim-rain" style={{ animationDelay: '0.35s' }} />
          {/* Digital Scale */}
          <rect x="28" y="167" width="134" height="36" rx="6" fill="rgba(255,255,255,0.06)" stroke="#a7f3d0" strokeWidth="2" />
          <text x="95" y="186" textAnchor="middle" fill="#a7f3d0" fontSize="13" fontWeight="700">100.0 g = 100.0 g</text>
          <text x="95" y="198" textAnchor="middle" fill="#f4f3ea" fontSize="9">Zero mass lost!</text>
        </g>

        {/* Right: Salt-Separation & Isotope Proof */}
        <g transform="translate(235, 12)">
          <rect x="5" y="6" width="205" height="205" rx="10" fill="rgba(255,255,255,0.03)" stroke="#93e5f7" strokeDasharray="5 3" />
          <text x="108" y="28" textAnchor="middle" fill="#93e5f7" fontSize="12" fontWeight="700">
            2. Conversion &amp; Purity Proof
          </text>
          <text x="18" y="54" fill="#fde68a" fontSize="11">• Salty Ocean Dish (100g)</text>
          <text x="26" y="72" fill="#f4f3ea" fontSize="10.5">↓ Solar Evaporation</text>
          <text x="18" y="92" fill="#fde68a" fontSize="11">• Pure H₂O Gas (leaves salt!)</text>
          <text x="26" y="110" fill="#f4f3ea" fontSize="10.5">↓ Cool Lid Condensation</text>
          <text x="18" y="130" fill="#a7f3d0" fontSize="11">• Pure Fresh Rain + Salt Left</text>

          <line x1="18" y1="145" x2="195" y2="145" stroke="rgba(255,255,255,0.18)" />
          <text x="108" y="166" textAnchor="middle" fill="#fde68a" fontSize="11" fontWeight="700">
            3. ¹⁸O Isotope Field Proof
          </text>
          <text x="108" y="184" textAnchor="middle" fill="#f4f3ea" fontSize="10">
            Hydrologists trace ocean oxygen
          </text>
          <text x="108" y="198" textAnchor="middle" fill="#f4f3ea" fontSize="10">
            atoms into clouds &amp; river snow!
          </text>
        </g>
      </svg>
    </div>
  );
}

/* ---------- 5C. PROOF THAT EARTH HAS 71% WATER ---------- */
function generateGlobePins() {
  const pins = [];
  for (let i = 0; i < 100; i++) {
    // Random point inside circle of radius 66 centered at (0,0)
    const angle = Math.random() * Math.PI * 2;
    const r = Math.sqrt(Math.random()) * 64;
    const isOcean = Math.random() < 0.708;
    pins.push({
      x: Math.cos(angle) * r,
      y: Math.sin(angle) * r,
      isOcean,
    });
  }
  return pins;
}

function Earth71ProofScene() {
  const [pins, setPins] = useState(() => {
    // Initial deterministic 71 ocean / 29 land distribution inside globe
    const init = [];
    for (let i = 0; i < 100; i++) {
      const golden = i * 2.39996;
      const r = Math.sqrt((i + 0.5) / 100) * 63;
      init.push({
        x: Math.cos(golden) * r,
        y: Math.sin(golden) * r,
        isOcean: i < 71,
      });
    }
    return init;
  });

  const oceanCount = pins.filter((p) => p.isOcean).length;
  const landCount = 100 - oceanCount;

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <div className="chalk-hand chalk-glow-cyan" style={{ fontSize: '1.35rem', textAlign: 'center' }}>
        Proof: Why Scientists Know Earth Is 71% Water
      </div>

      <svg viewBox="0 0 460 220" style={{ width: '100%', maxHeight: '230px' }}>
        {/* Left: Interactive 100-Pin Earth Sampler */}
        <g transform="translate(105, 108)">
          <circle cx="0" cy="0" r="70" fill="rgba(147,229,247,0.12)" stroke="#93e5f7" strokeWidth="2.4" />
          <ellipse cx="0" cy="0" rx="70" ry="22" fill="none" stroke="rgba(244,243,234,0.22)" strokeDasharray="3 3" />
          <ellipse cx="0" cy="0" rx="26" ry="70" fill="none" stroke="rgba(244,243,234,0.22)" strokeDasharray="3 3" />

          {pins.map((p, idx) => (
            <circle
              key={idx}
              cx={p.x}
              cy={p.y}
              r="3"
              fill={p.isOcean ? '#93e5f7' : '#a7f3d0'}
              opacity="0.9"
            />
          ))}
          <text x="0" y="92" textAnchor="middle" fill="#fde68a" fontSize="11.5" fontWeight="700">
            100 Random Globe Pins: {oceanCount} Ocean ({oceanCount}%) | {landCount} Land ({landCount}%)
          </text>
        </g>

        {/* Right: Satellite Surface Area Math & Sonar */}
        <g transform="translate(215, 16)">
          <rect x="0" y="0" width="232" height="175" rx="10" fill="rgba(255,255,255,0.03)" stroke="#fde68a" strokeDasharray="4 3" />
          <text x="116" y="24" textAnchor="middle" fill="#fde68a" fontSize="12.5" fontWeight="700">
            1. NASA / ESA Satellite Area
          </text>
          <text x="16" y="50" fill="#93e5f7" fontSize="11.5">Ocean Area: 361 million km²</text>
          <text x="16" y="70" fill="#a7f3d0" fontSize="11.5">Land Area:  149 million km²</text>
          <text x="16" y="90" fill="#f4f3ea" fontSize="11.5">Total Earth: 510 million km²</text>
          <line x1="14" y1="100" x2="218" y2="100" stroke="rgba(255,255,255,0.2)" />
          <text x="116" y="120" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="700">
            361 ÷ 510 = 70.8% ≈ 71% Water!
          </text>
          <text x="116" y="144" textAnchor="middle" fill="#93e5f7" fontSize="10.5">
            2. Sonar &amp; Radar Altimetry confirm
          </text>
          <text x="116" y="159" textAnchor="middle" fill="#f4f3ea" fontSize="10.5">
            exact ocean basin boundaries
          </text>
        </g>
      </svg>

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <button
          type="button"
          onClick={() => setPins(generateGlobePins())}
          className="ui-sans"
          style={{
            padding: '6px 14px',
            borderRadius: '8px',
            border: '1px solid #93e5f7',
            background: 'rgba(147,229,247,0.14)',
            color: '#93e5f7',
            fontWeight: 600,
            fontSize: '0.78rem',
            cursor: 'pointer',
          }}
        >
          🎲 Drop 100 New Random Pins on Earth ({oceanCount}% Water)
        </button>
      </div>
    </div>
  );
}

/* ---------- 5. WATER DISTRIBUTION CHART ---------- */
function WaterDistributionScene() {
  const bars = [
    { label: 'Salty Oceans', pct: '97.0%', w: 280, color: '#93e5f7' },
    { label: 'Ice Caps & Glaciers', pct: '2.1%', w: 46, color: '#f4f3ea' },
    { label: 'Deep Groundwater', pct: '0.6%', w: 24, color: '#a7f3d0' },
    { label: 'Lakes & Rivers (Usable!)', pct: '< 0.03%', w: 8, color: '#fda4af' },
  ];
  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div className="chalk-hand chalk-glow-yellow" style={{ fontSize: '1.4rem', textAlign: 'center' }}>
        Where Is All of Earth’s Water?
      </div>
      <div className="chalk-box" style={{ borderColor: 'rgba(147,229,247,0.45)', padding: '14px' }}>
        {bars.map((b) => (
          <div key={b.label} style={{ marginBottom: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.05rem', color: b.color }}>
              <span>{b.label}</span>
              <strong>{b.pct}</strong>
            </div>
            <div style={{ height: '14px', background: 'rgba(255,255,255,0.06)', borderRadius: '6px', overflow: 'hidden', marginTop: '4px' }}>
              <div style={{ width: `${Math.min(100, (b.w / 280) * 100)}%`, height: '100%', background: b.color, opacity: 0.8 }} />
            </div>
          </div>
        ))}
        <div className="chalk-hand chalk-glow-coral" style={{ fontSize: '1.25rem', textAlign: 'center', marginTop: '6px' }}>
          Out of 100 buckets → less than 1 tablespoon is river/lake freshwater!
        </div>
      </div>
    </div>
  );
}

/* ---------- 6. MISCONCEPTIONS ---------- */
function MisconceptionsScene({ state }) {
  const cards = [
    { id: 1, myth: 'Evaporation needs 100°C boiling', truth: 'Surface molecules escape at ANY liquid temperature!' },
    { id: 2, myth: 'Sweating glass leaks through walls', truth: 'Invisible air vapor condenses on the cold outside.' },
    { id: 3, myth: 'Clouds & kettle puffs are gas', truth: 'They are tiny liquid droplets (or ice crystals)!' },
  ];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%' }}>
      <div className="chalk-hand chalk-glow-yellow" style={{ fontSize: '1.4rem', textAlign: 'center' }}>
        Chalk Myth-Busters
      </div>
      {cards.map((c) => {
        const active = state.activeMyth === c.id;
        return (
          <div
            key={c.id}
            className="chalk-box"
            style={{
              borderColor: active ? '#a7f3d0' : 'rgba(244,243,234,0.22)',
              background: active ? 'rgba(167,243,208,0.08)' : 'transparent',
            }}
          >
            <div className="chalk-strike chalk-glow-coral" style={{ fontSize: '1.05rem' }}>✗ {c.myth}</div>
            {(!active || !state.hideActiveTruth) && <div className="chalk-glow-mint" style={{ fontSize: '1.1rem', marginTop: '4px' }}>✓ {c.truth}</div>}
          </div>
        );
      })}
    </div>
  );
}

/* ---------- 7. REAL-WORLD APPLICATIONS ---------- */
function ApplicationsScene({ state }) {
  const apps = [
    { id: 'pot', title: 'Clay Matka Pot', detail: 'Seeping water evaporates from pores -> chills water inside naturally!' },
    { id: 'still', title: 'Solar Desalination Still', detail: 'Sun vaporizes seawater; cool lid condenses pure salt-free water.' },
    { id: 'weather', title: 'Sweat & Humidity', detail: 'Breeze + dry air cool your skin fast; high humidity blocks cooling.' },
  ];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%' }}>
      <div className="chalk-hand chalk-glow-cyan" style={{ fontSize: '1.4rem', textAlign: 'center' }}>
        States of Water in Everyday Life
      </div>
      {apps.map((a) => {
        const hot = state.highlight === a.id;
        return (
          <div
            key={a.id}
            className="chalk-box"
            style={{
              borderColor: hot ? '#fde68a' : 'rgba(244,243,234,0.25)',
              background: hot ? 'rgba(253,230,138,0.08)' : 'transparent',
            }}
          >
            <div className="chalk-hand chalk-glow-yellow" style={{ fontSize: '1.25rem' }}>{a.title}</div>
            <div style={{ fontSize: '1.05rem', color: '#f4f3ea' }}>{a.detail}</div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- 8. SUMMARY CONCEPT MAP ---------- */
function ConceptMapScene() {
  return (
    <div style={{ width: '100%', textAlign: 'center' }}>
      <div className="chalk-hand chalk-glow-yellow" style={{ fontSize: '1.35rem', marginBottom: '4px' }}>
        Concept Map: How Everything Connects
      </div>
      <svg viewBox="0 0 460 265" style={{ width: '100%', maxHeight: '290px' }}>
        {/* Connecting Lines */}
        <line x1="110" y1="65" x2="230" y2="65" stroke="#a7f3d0" strokeWidth="2.2" />
        <line x1="230" y1="65" x2="360" y2="65" stroke="#fde68a" strokeWidth="2.2" />
        <path d="M 360,92 Q 295,155 230,92" fill="none" stroke="#93e5f7" strokeWidth="2" strokeDasharray="4 3" />
        <line x1="360" y1="90" x2="360" y2="175" stroke="#fde68a" strokeWidth="2" />
        <line x1="230" y1="90" x2="230" y2="175" stroke="#93e5f7" strokeWidth="2" />
        <line x1="110" y1="90" x2="110" y2="175" stroke="#a7f3d0" strokeWidth="2" />

        {/* State Nodes */}
        {[
          { x: 110, y: 65, t: 'SOLID ICE', c: '#93e5f7' },
          { x: 230, y: 65, t: 'LIQUID WATER', c: '#a7f3d0' },
          { x: 360, y: 65, t: 'WATER VAPOR', c: '#fde68a' },
        ].map((n) => (
          <g key={n.t} transform={`translate(${n.x}, ${n.y})`}>
            <rect x="-50" y="-22" width="100" height="44" rx="8" fill="rgba(255,255,255,0.05)" stroke={n.c} strokeWidth="2" />
            <text x="0" y="4" textAnchor="middle" fill={n.c} fontSize="11.5" fontWeight="700">{n.t}</text>
          </g>
        ))}

        <text x="170" y="54" textAnchor="middle" fill="#f4f3ea" fontSize="10">Melts (+Heat)</text>
        <text x="295" y="54" textAnchor="middle" fill="#f4f3ea" fontSize="10">Evap / Boil</text>
        <text x="295" y="136" textAnchor="middle" fill="#93e5f7" fontSize="10">Condenses (−Heat)</text>

        {/* Bottom Nodes */}
        {[
          { x: 110, y: 198, t: 'Glaciers (2.1%)', c: '#93e5f7' },
          { x: 230, y: 198, t: 'Rain & Cooling', c: '#a7f3d0' },
          { x: 360, y: 198, t: 'Sun, Wind, Humidity', c: '#fde68a' },
        ].map((n) => (
          <g key={n.t} transform={`translate(${n.x}, ${n.y})`}>
            <rect x="-56" y="-20" width="112" height="40" rx="8" fill="rgba(255,255,255,0.03)" stroke={n.c} strokeDasharray="4 3" />
            <text x="0" y="4" textAnchor="middle" fill={n.c} fontSize="10.5">{n.t}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}
