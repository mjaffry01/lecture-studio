import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import * as water from './data/lectureData';
import { openAIVoices } from './data/openAIVoices';
import { narrationClips } from './narration/clips';
import { chalkAudio } from './utils/chalkAudio';
import { ChalkNotesBoard } from './components/ChalkText';
import { BlackboardVisuals } from './components/BlackboardVisuals';
import { QuestionOverlay } from './components/QuestionOverlay';
import { HandoutDrawer } from './components/HandoutDrawer';
import { LecturePrint } from './components/LecturePrint';
import { LectureChat } from './components/LectureChat';
import { useLectureRecording } from './utils/useLectureRecording';
import { readTabSession, writeTabSession } from './utils/tabSession';

const NO_BADGES = [];

export default function App({ lecture, onBack, onDownload, claudeSettings, sessionId = 'water-example' }) {
  const { FRONT_MATTER, LECTURE_CHAPTERS, STUDENT_HANDOUT, EXAM_CONNECTION } = lecture || water;
  const EXPLORER_BADGES = lecture ? NO_BADGES : water.EXPLORER_BADGES;
  const [restored] = useState(() => {
    const snapshot = readTabSession('player');
    if (snapshot?.id !== sessionId) return {};
    const chapter = LECTURE_CHAPTERS[snapshot.chapterIdx];
    return chapter?.beats[snapshot.beatIdx] ? snapshot : {};
  });
  const [chapterIdx, setChapterIdx] = useState(restored.chapterIdx ?? 0);
  const [beatIdx, setBeatIdx] = useState(restored.beatIdx ?? 0);

  // Playback phases: 'idle' | 'speaking-beat' | 'waiting-answer' | 'speaking-answer' | 'beat-done' | 'finished'
  const [phase, setPhase] = useState(restored.phase ?? 'idle');
  const [isPlaying, setIsPlaying] = useState(false);
  const [beatProgress, setBeatProgress] = useState(['waiting-answer', 'speaking-answer', 'beat-done', 'finished'].includes(phase) ? 1 : 0);
  const [printReady, setPrintReady] = useState(false);
  const [chatOpen, setChatOpen] = useState(restored.chatOpen ?? false);
  const chatButton = useRef(null);
  const recording = useLectureRecording();
  const { stop: stopRecording } = recording;

  useEffect(() => {
    if (phase === 'finished') stopRecording();
  }, [phase, stopRecording]);

  useEffect(() => {
    const clearPrint = () => setPrintReady(false);
    window.addEventListener('afterprint', clearPrint);
    return () => window.removeEventListener('afterprint', clearPrint);
  }, []);

  function printLecture() {
    flushSync(() => setPrintReady(true));
    const originalTitle = document.title;
    document.title = FRONT_MATTER.title;
    try {
      window.print();
    } finally {
      document.title = originalTitle;
    }
  }

  // Voice & Audio controls
  const [voiceEnabled, setVoiceEnabled] = useState(restored.voiceEnabled ?? true);
  const [chalkSoundEnabled, setChalkSoundEnabled] = useState(restored.chalkSoundEnabled ?? true);
  const [showCaptions, setShowCaptions] = useState(restored.showCaptions ?? true);
  const [speechRate, setSpeechRate] = useState(restored.speechRate ?? 0.92);
  const [voices, setVoices] = useState([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState(restored.selectedVoiceURI ?? '');
  const [openAIVoice, setOpenAIVoice] = useState(restored.openAIVoice ?? openAIVoices[0]);
  const [narrationStatus, setNarrationStatus] = useState('');
  const [audioNeedsClick, setAudioNeedsClick] = useState(false);

  // Question / Wait-Time state
  const [waitRemaining, setWaitRemaining] = useState(restored.waitRemaining ?? 0);
  const [waitHeld, setWaitHeld] = useState(restored.waitHeld ?? false);
  const [selectedOptionId, setSelectedOptionId] = useState(restored.selectedOptionId ?? null);

  // Analogy / Focus Helper state
  const [analogyCard, setAnalogyCard] = useState(restored.analogyCard ?? null);

  // Interactive Experiment Lab state
  const [interactiveLab, setInteractiveLab] = useState(restored.interactiveLab ?? false);
  const [labControls, setLabControls] = useState(restored.labControls ?? {
    solar: 75,
    wind: 35,
    humidity: 30,
    iceLid: true,
  });

  // Handout / Front Matter & Rewards modal
  const [handoutOpen, setHandoutOpen] = useState(false);
  const [badgesOpen, setBadgesOpen] = useState(false);

  // Rewards & Explorer Badges state
  const [dropsScore, setDropsScore] = useState(restored.dropsScore ?? 0);
  const [answeredMap, setAnsweredMap] = useState(restored.answeredMap ?? {});
  const [lastReward, setLastReward] = useState(restored.lastReward ?? null);
  const [predictions, setPredictions] = useState(restored.predictions ?? {});

  useLayoutEffect(() => {
    writeTabSession('player', {
      id: sessionId, chapterIdx, beatIdx, phase, chatOpen, voiceEnabled, chalkSoundEnabled, showCaptions,
      speechRate, selectedVoiceURI, openAIVoice, waitRemaining, waitHeld, selectedOptionId,
      interactiveLab, labControls, analogyCard, dropsScore, answeredMap, lastReward, predictions,
    });
  }, [
    sessionId, chapterIdx, beatIdx, phase, chatOpen, voiceEnabled, chalkSoundEnabled, showCaptions,
    speechRate, selectedVoiceURI, openAIVoice, waitRemaining, waitHeld, selectedOptionId,
    interactiveLab, labControls, analogyCard, dropsScore, answeredMap, lastReward, predictions,
  ]);

  const unlockedBadges = useMemo(
    () => EXPLORER_BADGES.filter((b) => dropsScore >= b.minPoints),
    [dropsScore, EXPLORER_BADGES]
  );

  const chapter = LECTURE_CHAPTERS[chapterIdx];
  const beat = chapter.beats[beatIdx];
  const initialPrediction = predictions['hook-3'];

  // Refs for clean async timers & speech callbacks
  const timerRef = useRef(null);
  const waitIntervalRef = useRef(null);
  const advanceTimerRef = useRef(null);
  const utterRef = useRef(null);
  const narrationRef = useRef(null);
  const narrationRequest = useRef(null);
  const narrationURL = useRef(null);
  const narrationCache = useRef(new Map());
  const voiceMuted = useRef(!voiceEnabled);
  const playSessionRef = useRef(0);

  // Load browser TTS voices
  useEffect(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices() || [];
      setVoices(list);
      if (list.length > 0 && !selectedVoiceURI) {
        const preferred =
          list.find((v) => v.lang.startsWith('en') && /natural|neural|online|enhanced|premium/i.test(v.name)) ||
          list.find((v) => v.lang.startsWith('en') && /google|aria|guy|jenny|samantha|daniel/i.test(v.name)) ||
          list.find((v) => v.lang.startsWith('en')) ||
          list[0];
        if (preferred) setSelectedVoiceURI(preferred.voiceURI);
      }
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, [selectedVoiceURI]);

  useEffect(() => {
    chalkAudio.setEnabled(chalkSoundEnabled);
  }, [chalkSoundEnabled]);

  // Compute all visible chalk notes up to the current beat on the current board page
  const boardItems = useMemo(() => {
    // Find the latest clearBoard beat at or before beatIdx in current chapter
    let startIdx = 0;
    for (let i = beatIdx; i >= 0; i--) {
      if (chapter.beats[i].clearBoard) {
        startIdx = i;
        break;
      }
    }

    const list = [];
    for (let i = startIdx; i <= beatIdx; i++) {
      const b = chapter.beats[i];
      const isCurrent = i === beatIdx;
      const shouldShowBeat = !isCurrent || phase !== 'idle' || beatProgress > 0;
      if (!shouldShowBeat) continue;

      for (const n of b.notes) {
        list.push({ ...n, beatId: b.id });
      }

      // If this beat had a question and its answer has been revealed
      const answerShown =
        b.question &&
        (!isCurrent || phase === 'speaking-answer' || phase === 'beat-done' || phase === 'finished');
      if (answerShown) {
        list.push({
          kind: 'arrow',
          text: b.question.boardAnswer,
          color: 'mint',
          beatId: `${b.id}-ans`,
        });
      }
    }
    return list;
  }, [chapter, beatIdx, phase, beatProgress]);

  const stopAllTimersAndSpeech = () => {
    playSessionRef.current += 1;
    narrationRequest.current?.abort();
    narrationRequest.current = null;
    narrationRef.current?.pause();
    narrationRef.current = null;
    if (narrationURL.current) URL.revokeObjectURL(narrationURL.current);
    narrationURL.current = null;
    setNarrationStatus('');
    setAudioNeedsClick(false);
    if (timerRef.current) clearInterval(timerRef.current);
    if (waitIntervalRef.current) clearInterval(waitIntervalRef.current);
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    timerRef.current = null;
    waitIntervalRef.current = null;
    advanceTimerRef.current = null;
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  };

  useEffect(() => {
    return () => stopAllTimersAndSpeech();
  }, []);

  // Move to next beat or chapter
  const goToNextBeat = () => {
    setLastReward(null);
    setAnalogyCard(null);
    setWaitHeld(false);
    if (beatIdx + 1 < chapter.beats.length) {
      setBeatIdx((b) => b + 1);
      setBeatProgress(0);
      setSelectedOptionId(null);
      setPhase('speaking-beat');
    } else if (chapterIdx + 1 < LECTURE_CHAPTERS.length) {
      setChapterIdx((c) => c + 1);
      setBeatIdx(0);
      setBeatProgress(0);
      setSelectedOptionId(null);
      setPhase('speaking-beat');
    } else {
      setIsPlaying(false);
      setPhase('finished');
    }
  };

  // Speak text + animate chalk writing smoothly
  const runSpokenSegment = (text, onComplete, allowChalkScratch = true, rateOverride = null, useNarration = true, preview = false) => {
    const session = ++playSessionRef.current;
    const activeRate = rateOverride ?? speechRate;
    const words = text.trim().split(/\s+/).length;
    const estMs = Math.max(2600, (words / (2.1 * activeRate)) * 1000);
    const startTime = performance.now();
    let completed = false;
    let lastScratchProgress = 0;
    let sawSpeaking = false;

    setBeatProgress(0.02);

    const finish = () => {
      if (completed || playSessionRef.current !== session) return;
      completed = true;
      utterRef.current = null;
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = null;
      setBeatProgress(1);
      onComplete();
    };

    const playClip = (clip, onFailure) => {
      const audio = new Audio(clip);
      narrationRef.current = audio;
      audio.playbackRate = lecture ? activeRate : activeRate / 0.92;
      audio.muted = voiceMuted.current;
      function release() {
        if (narrationRef.current !== audio) return;
        narrationRef.current = null;
        if (narrationURL.current) URL.revokeObjectURL(narrationURL.current);
        narrationURL.current = null;
      }
      const fail = () => {
        if (playSessionRef.current !== session || completed) return;
        clearInterval(timerRef.current);
        audio.pause();
        release();
        onFailure();
      };
      audio.onended = () => {
        release();
        finish();
      };
      audio.onerror = fail;
      timerRef.current = setInterval(() => {
        if (playSessionRef.current !== session || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
        const progress = Math.min(1, audio.currentTime / audio.duration);
        setBeatProgress(progress);
        if (allowChalkScratch && progress < 1 && progress - lastScratchProgress > 0.10) {
          lastScratchProgress = progress;
          chalkAudio.playScratch();
        }
      }, 55);
      audio.play().catch(error => {
        if (lecture && error.name === 'NotAllowedError' && playSessionRef.current === session) {
          setAudioNeedsClick(true);
          setNarrationStatus('Your browser blocked automatic audio playback.');
          return;
        }
        fail();
      });
    };

    if (lecture && (voiceEnabled || preview) && useNarration) {
      const controller = new AbortController();
      narrationRequest.current = controller;
      const cacheKey = JSON.stringify([openAIVoice, text]);
      const failure = message => {
        if (playSessionRef.current !== session) return;
        narrationRequest.current = null;
        setNarrationStatus(message);
        if (!preview) runSpokenSegment(text, onComplete, allowChalkScratch, rateOverride, false);
      };
      setNarrationStatus('Preparing OpenAI narration…');
      const cached = narrationCache.current.get(cacheKey);
      const load = cached ? Promise.resolve(cached) : fetch('/api/narration', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voice: openAIVoice }), signal: controller.signal,
      }).then(async response => {
        if (!response.ok || !response.headers.get('Content-Type')?.startsWith('audio/')) {
          const details = await response.json().catch(() => ({}));
          throw new Error(details.error || 'Start the local server to use OpenAI narration.');
        }
        return response.blob();
      });
      load.then(blob => {
        if (playSessionRef.current !== session) return;
        narrationRequest.current = null;
        if (narrationCache.current.size >= 30) narrationCache.current.delete(narrationCache.current.keys().next().value);
        narrationCache.current.set(cacheKey, blob);
        narrationURL.current = URL.createObjectURL(blob);
        setNarrationStatus('');
        playClip(narrationURL.current, () => failure('OpenAI audio could not play. Playback continues with captions.'));
      }).catch(error => failure(error.message || 'OpenAI narration is unavailable.'));
      return;
    }

    const clip = !lecture && voiceEnabled && useNarration ? narrationClips.get(text) : null;
    if (clip) {
      playClip(clip, () => runSpokenSegment(text, onComplete, allowChalkScratch, rateOverride, false));
      return;
    }

    // Smooth cadence ticker + safety watchdog so beats NEVER hang if browser TTS drops onend
    timerRef.current = setInterval(() => {
      if (playSessionRef.current !== session) return;
      const elapsed = performance.now() - startTime;
      const p = Math.min(1, elapsed / (estMs * 0.92));
      setBeatProgress((prev) => {
        const next = Math.max(prev, p);
        if (allowChalkScratch && next - lastScratchProgress > 0.10 && next < 1) {
          lastScratchProgress = next;
          chalkAudio.playScratch();
        }
        return next;
      });

      const synthSpeaking =
        typeof window !== 'undefined' && window.speechSynthesis && window.speechSynthesis.speaking;
      if (synthSpeaking) sawSpeaking = true;

      if ((!voiceEnabled || lecture) && elapsed >= estMs) {
        finish();
      } else if (voiceEnabled && !lecture) {
        const finishedQuietly = elapsed >= estMs + 1200 && !synthSpeaking;
        const finishedAfterSpeaking = sawSpeaking && elapsed > 1200 && !synthSpeaking;
        const hardTimeout = elapsed >= Math.max(estMs * 1.65, estMs + 3500);
        if (finishedQuietly || finishedAfterSpeaking || hardTimeout) {
          finish();
        }
      }
    }, 55);

    if (!lecture && voiceEnabled && typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      window.speechSynthesis.resume();
      const utter = new SpeechSynthesisUtterance(text.replace(/H[₂2]O/g, 'H two O'));
      utterRef.current = utter;
      utter.rate = activeRate;
      const vObj = voices.find((v) => v.voiceURI === selectedVoiceURI);
      if (vObj) {
        utter.voice = vObj;
        utter.lang = vObj.lang;
      }

      utter.onboundary = (ev) => {
        if (playSessionRef.current !== session) return;
        if (typeof ev.charIndex === 'number' && text.length > 0) {
          const ratio = Math.min(0.98, Math.max(0.04, ev.charIndex / text.length));
          setBeatProgress((prev) => Math.max(prev, ratio));
        }
      };

      utter.onend = () => {
        finish();
      };

      utter.onerror = () => {
        if (playSessionRef.current === session && !completed) {
          const remaining = Math.max(400, estMs - (performance.now() - startTime));
          setTimeout(finish, remaining);
        }
      };

      window.speechSynthesis.speak(utter);
    }
  };

  // Drive active phase whenever isPlaying / chapterIdx / beatIdx / phase changes
  useEffect(() => {
    if (!isPlaying) return;

    if (phase === 'speaking-beat') {
      setInteractiveLab(false);
      runSpokenSegment(beat.spoken, () => {
        if (beat.question) {
          chalkAudio.playChime('ask');
          setWaitHeld(false);
          setWaitRemaining(beat.question.waitSeconds);
          setPhase('waiting-answer');
        } else {
          setPhase('beat-done');
        }
      });
    } else if (phase === 'waiting-answer') {
      if (waitIntervalRef.current) clearInterval(waitIntervalRef.current);
      if (!waitHeld && !beat.question.selfPaced) {
        waitIntervalRef.current = setInterval(() => {
          setWaitRemaining((prev) => {
            if (prev <= 1) {
              clearInterval(waitIntervalRef.current);
              waitIntervalRef.current = null;
              chalkAudio.playChime('reveal');
              setPhase('speaking-answer');
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      }
    } else if (phase === 'speaking-answer' && beat.question) {
      runSpokenSegment(beat.question.answerSpoken, () => {
        setPhase('beat-done');
      });
    } else if (phase === 'beat-done') {
      const breatherMs = beat.question ? 1800 : 1400;
      advanceTimerRef.current = setTimeout(() => {
        goToNextBeat();
      }, breatherMs);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (waitIntervalRef.current) clearInterval(waitIntervalRef.current);
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, phase, chapterIdx, beatIdx, waitHeld]);

  const handlePlayPause = () => {
    chalkAudio.ensureContext();
    if (isPlaying) {
      stopAllTimersAndSpeech();
      setIsPlaying(false);
      return;
    }

    if (phase === 'finished') {
      setChapterIdx(0);
      setBeatIdx(0);
      setBeatProgress(0);
      setSelectedOptionId(null);
      setPhase('speaking-beat');
      setIsPlaying(true);
      return;
    }

    if (phase === 'idle' || phase === 'beat-done') {
      setPhase('speaking-beat');
    }
    setIsPlaying(true);
  };

  const handleSelectChapter = (idx) => {
    stopAllTimersAndSpeech();
    setChapterIdx(idx);
    setBeatIdx(0);
    setBeatProgress(0);
    setSelectedOptionId(null);
    setLastReward(null);
    setAnalogyCard(null);
    setWaitHeld(false);
    setPhase('speaking-beat');
    setIsPlaying(true);
  };

  const handleStepBeat = (delta) => {
    stopAllTimersAndSpeech();
    setSelectedOptionId(null);
    setLastReward(null);
    setAnalogyCard(null);
    setWaitHeld(false);
    if (delta > 0) {
      if (beatIdx + 1 < chapter.beats.length) {
        setBeatIdx(beatIdx + 1);
      } else if (chapterIdx + 1 < LECTURE_CHAPTERS.length) {
        setChapterIdx(chapterIdx + 1);
        setBeatIdx(0);
      }
    } else {
      if (beatIdx > 0) {
        setBeatIdx(beatIdx - 1);
      } else if (chapterIdx > 0) {
        const prevCh = LECTURE_CHAPTERS[chapterIdx - 1];
        setChapterIdx(chapterIdx - 1);
        setBeatIdx(prevCh.beats.length - 1);
      }
    }
    setBeatProgress(0);
    setPhase('speaking-beat');
    setIsPlaying(true);
  };

  const handleExplainSimpler = () => {
    chalkAudio.ensureContext();
    stopAllTimersAndSpeech();
    setIsPlaying(false);
    const analogy = beat.simpleAnalogy || {
      spoken: `Let me put that in super simple words: ${beat.spoken}`,
      boardTip: beat.notes?.[0]?.text || chapter.title,
    };
    setAnalogyCard(analogy);

    if (lecture) {
      runSpokenSegment(analogy.spoken, () => {}, false, 0.82);
      return;
    }
    if (voiceEnabled && typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      window.speechSynthesis.resume();
      const utter = new SpeechSynthesisUtterance(analogy.spoken);
      utterRef.current = utter;
      utter.rate = 0.82;
      const vObj = voices.find((v) => v.voiceURI === selectedVoiceURI);
      if (vObj) utter.voice = vObj;
      window.speechSynthesis.speak(utter);
    }
  };

  const handleSelectOption = (optId) => {
    if (phase !== 'waiting-answer') return;
    setSelectedOptionId(optId);
    const chosen = beat.question?.options.find((o) => o.id === optId);
    if (beat.question?.prediction) {
      setPredictions((previous) => ({ ...previous, [beat.id]: chosen.label }));
      setPhase('speaking-answer');
      return;
    }
    if (chosen?.feedback && !chosen.isCorrect && beat.question.selfPaced) return;
    const alreadyScored = !!answeredMap[beat.id];

    if (chosen && !alreadyScored) {
      const speedBonus = !beat.question.selfPaced && waitRemaining > 0 && chosen.isCorrect ? 25 : 0;
      const earned = chosen.isCorrect ? 100 + speedBonus : 30;
      const nextScore = dropsScore + earned;
      const prevUnlockedIds = new Set(EXPLORER_BADGES.filter((b) => dropsScore >= b.minPoints).map((b) => b.id));
      const newBadge = EXPLORER_BADGES.find((b) => nextScore >= b.minPoints && !prevUnlockedIds.has(b.id)) || null;

      setDropsScore(nextScore);
      setAnsweredMap((prev) => ({ ...prev, [beat.id]: { isCorrect: chosen.isCorrect, points: earned } }));
      setLastReward({ isCorrect: chosen.isCorrect, points: earned, speedBonus: speedBonus > 0, newBadge });
      chalkAudio.playChime(chosen.isCorrect || newBadge ? 'reward' : 'reveal');
    } else {
      chalkAudio.playChime('reveal');
    }

    if (phase === 'waiting-answer') {
      if (waitIntervalRef.current) clearInterval(waitIntervalRef.current);
      setPhase('speaking-answer');
    }
  };

  const handleRevealNow = () => {
    if (waitIntervalRef.current) clearInterval(waitIntervalRef.current);
    chalkAudio.playChime('reveal');
    setPhase('speaking-answer');
  };

  const activeAnswerId = phase === 'speaking-answer' ? `${beat.id}-ans` : beat.id;
  const activeCaptionText =
    phase === 'speaking-answer' && beat.question
      ? beat.question.answerSpoken
      : phase === 'waiting-answer'
      ? beat.question?.selfPaced ? beat.question.prompt : `Thinking Pause (${waitRemaining}s)... ${beat.question?.prompt || ''}`
      : beat.spoken;

  return (
    <>
    {printReady && <LecturePrint frontMatter={FRONT_MATTER} chapters={LECTURE_CHAPTERS} handout={STUDENT_HANDOUT} />}
    <div className="chalkboard-frame no-print">
      {/* Top Wooden Header & Chapter Timeline */}
      <header
        className="ui-sans"
        style={{
          padding: '10px 16px',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
          background: 'rgba(8, 17, 13, 0.72)',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <div className="chalk-hand chalk-glow-yellow" style={{ fontSize: '1.55rem', fontWeight: 700, lineHeight: 1.1 }}>
              {FRONT_MATTER.title}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'rgba(244,243,234,0.72)' }}>
              {chapter.templateStep} • {chapter.title} ({chapter.duration}) — Beat {beatIdx + 1}/{chapter.beats.length}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            {onBack && <button type="button" disabled={recording.state !== 'idle'} onClick={onBack}>Back to lecture studio</button>}
            {onDownload && <button type="button" onClick={onDownload}>Export lecture JSON</button>}
            {window.location.protocol !== 'file:' && (
              <button type="button" ref={chatButton} aria-expanded={chatOpen} aria-controls="lecture-chat-panel" onClick={() => {
                if (!chatOpen && isPlaying) handlePlayPause();
                setChatOpen(!chatOpen);
              }}>Ask about this lecture</button>
            )}
            {phase !== 'finished' && <button type="button" onClick={printLecture}>Save lecture as PDF</button>}
            <button type="button" disabled={!recording.supported || recording.state === 'choosing' || recording.state === 'saving'}
              title={recording.supported ? undefined : 'Open Lecture Studio in a browser that supports screen recording.'}
              onClick={recording.state === 'recording' ? recording.stop : recording.start}>
              {recording.state === 'recording' ? 'Stop recording' : 'Record lecture'}
            </button>
            {recording.file && <button type="button" onClick={() => recording.download(FRONT_MATTER.title)}>Download video</button>}
            {recording.message && <span role="status">{recording.message}</span>}
            {!lecture && <>
            <button
              type="button"
              onClick={() => setBadgesOpen(true)}
              style={{
                padding: '6px 11px',
                borderRadius: '8px',
                border: '1px solid #a7f3d0',
                background: 'rgba(167,243,208,0.14)',
                color: '#a7f3d0',
                fontWeight: 700,
                fontSize: '0.78rem',
                cursor: 'pointer',
              }}
            >
              💧 {dropsScore} Drops • 🏆 {unlockedBadges.length}/{EXPLORER_BADGES.length} Badges
            </button>

            <button
              type="button"
              onClick={() => {
                const labChIdx = LECTURE_CHAPTERS.findIndex((c) => c.id === 'chunk-2');
                if (labChIdx >= 0) setChapterIdx(labChIdx);
                setBeatIdx(0);
                setInteractiveLab((v) => !v);
              }}
              style={{
                padding: '6px 11px',
                borderRadius: '8px',
                border: '1px solid #93e5f7',
                background: interactiveLab ? '#93e5f7' : 'rgba(147,229,247,0.12)',
                color: interactiveLab ? '#0b1712' : '#93e5f7',
                fontWeight: 600,
                fontSize: '0.78rem',
                cursor: 'pointer',
              }}
            >
              {interactiveLab ? '🧪 Lab Sandbox ON' : '🧪 Try Interactive Lab'}
            </button>

            </>}
            <button
              type="button"
              onClick={() => setHandoutOpen(true)}
              style={{
                padding: '6px 11px',
                borderRadius: '8px',
                border: '1px solid #fde68a',
                background: 'rgba(253,230,138,0.12)',
                color: '#fde68a',
                fontWeight: 600,
                fontSize: '0.78rem',
                cursor: 'pointer',
              }}
            >
              📄 Objectives, Handout & Answer Key
            </button>
          </div>
        </div>

        {/* 9-Part Template Chapter Pills */}
        <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '2px' }}>
          {LECTURE_CHAPTERS.map((ch, idx) => {
            const active = idx === chapterIdx;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => handleSelectChapter(idx)}
                style={{
                  whiteSpace: 'nowrap',
                  padding: '4px 10px',
                  borderRadius: '99px',
                  border: active ? '1.5px solid #fde68a' : '1px solid rgba(255,255,255,0.16)',
                  background: active ? 'rgba(253,230,138,0.18)' : 'rgba(255,255,255,0.04)',
                  color: active ? '#fde68a' : 'rgba(244,243,234,0.78)',
                  fontSize: '0.75rem',
                  fontWeight: active ? 700 : 500,
                  cursor: 'pointer',
                }}
              >
                {ch.templateStep}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Split Blackboard Workspace */}
      <main
        style={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(330px, 1fr))',
          gap: '18px',
          padding: '18px 22px',
          alignItems: 'start',
        }}
      >
        {/* Left Chalk Column: Progressive Handwriting Notes + Questions */}
        <section
          style={{
            minHeight: '360px',
            paddingRight: '8px',
            borderRight: '1px dashed rgba(244,243,234,0.14)',
          }}
        >
          <ChalkNotesBoard
            items={boardItems}
            activeBeatId={activeAnswerId}
            beatProgress={beatProgress}
            isWriting={isPlaying && (phase === 'speaking-beat' || phase === 'speaking-answer')}
          />

          {phase === 'idle' && boardItems.length === 0 && (
            <button
              type="button"
              onClick={handlePlayPause}
              className="chalk-hand"
              style={{
                marginTop: '16px',
                padding: '12px 22px',
                borderRadius: '12px',
                border: '2px dashed #a7f3d0',
                background: 'rgba(167, 243, 208, 0.14)',
                color: '#a7f3d0',
                fontSize: '1.55rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              ▶ Start Continuous Voice &amp; Chalk Lecture
            </button>
          )}

          {analogyCard && (
            <div
              className="chalk-box"
              style={{
                marginTop: '12px',
                borderColor: '#93e5f7',
                background: 'rgba(147, 229, 247, 0.1)',
                padding: '10px 14px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                <span className="chalk-hand chalk-glow-cyan" style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                  💡 Simple Analogy
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAnalogyCard(null);
                    setIsPlaying(true);
                    if (phase === 'idle' || phase === 'beat-done') setPhase('speaking-beat');
                  }}
                  className="ui-sans"
                  style={{
                    background: '#a7f3d0',
                    color: '#0b1712',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '4px 10px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Got It — Resume ▶
                </button>
              </div>
              <div className="chalk-note chalk-glow-mint" style={{ fontSize: '1.15rem', marginTop: '4px' }}>
                {analogyCard.boardTip}
              </div>
              <div className="ui-sans" style={{ fontSize: '0.84rem', color: '#f4f3ea', opacity: 0.9, marginTop: '6px' }}>
                {analogyCard.spoken}
              </div>
            </div>
          )}

          {beat.id === 'sum-1' && initialPrediction && (
            <p className="chalk-note">Your opening prediction: {initialPrediction} What would you keep or change now?</p>
          )}

          {beat.question && (phase === 'waiting-answer' || phase === 'speaking-answer' || phase === 'beat-done') && (
            <QuestionOverlay
              question={beat.question}
              phase={phase}
              waitRemaining={waitRemaining}
              waitTotal={beat.question.waitSeconds}
              waitHeld={waitHeld}
              selectedOptionId={selectedOptionId}
              lastReward={lastReward}
              onSelectOption={handleSelectOption}
              onToggleHoldWait={() => setWaitHeld((h) => !h)}
              onAddTime={() => setWaitRemaining((w) => w + 5)}
              onRevealNow={handleRevealNow}
            />
          )}

          {EXAM_CONNECTION && (chapter.id === 'assessment' || phase === 'finished') && (
            <details key={phase === 'finished' ? 'exam-finished' : 'exam-assessment'} className="chalk-box ui-sans" style={{ marginTop: '14px', padding: '12px 14px' }}>
              <summary style={{ cursor: 'pointer', fontWeight: 700 }}>{EXAM_CONNECTION.title}</summary>
              <p>{EXAM_CONNECTION.takeaway}</p>
              <ul>
                {EXAM_CONNECTION.mappings.map(({ exam, topic, source, year }) => (
                  <li key={exam}>
                    <strong>{exam}</strong> — {topic}{' '}
                    <a href={source} target="_blank" rel="noreferrer" style={{ color: '#93e5f7' }}>
                      Official {year} syllabus
                    </a>
                  </li>
                ))}
              </ul>
              <p>Follow Captain Droplet from an everyday observation to an exam calculation. These are practice questions written for this lesson.</p>
              {EXAM_CONNECTION.challenges.map(({ label, prompt, answer }) => (
                <details key={label} style={{ marginTop: '8px' }}>
                  <summary style={{ cursor: 'pointer' }}>{label}</summary>
                  <p>{prompt}</p>
                  <details>
                    <summary style={{ cursor: 'pointer' }}>Show worked answer</summary>
                    <p>{answer}</p>
                  </details>
                </details>
              ))}
            </details>
          )}

          {phase === 'finished' && (
            <div className="chalk-box ui-sans" style={{ marginTop: '14px', borderColor: '#a7f3d0', background: 'rgba(167,243,208,0.1)', padding: '14px' }}>
              <div className="chalk-hand chalk-glow-yellow" style={{ fontSize: '1.5rem', fontWeight: 700 }}>
                {lecture ? 'Lecture complete' : 'Aquaria Expedition Complete!'}
              </div>
              <div className="studio-actions">
                <button type="button" onClick={printLecture}>Save lecture as PDF</button>
                {recording.file && <button type="button" onClick={() => recording.download(FRONT_MATTER.title)}>Download video</button>}
              </div>
              <div style={{ fontSize: '0.9rem', marginTop: '6px', color: '#f4f3ea' }}>
                {!lecture && <>Final Score: <strong style={{ color: '#a7f3d0' }}>{dropsScore} Drops</strong> • Questions Answered:{' '}
                <strong>{Object.keys(answeredMap).length}</strong> • Badges Unlocked:{' '}
                <strong style={{ color: '#fde68a' }}>{unlockedBadges.length}/{EXPLORER_BADGES.length}</strong></>}
              </div>
            </div>
          )}
        </section>

        {/* Right Chalk Column: Live Drawn Maps, Molecules, Experiments & Charts */}
        <section
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '360px',
            gap: '10px',
          }}
        >
          {beat.focusCue && !interactiveLab && (
            <div
              className="ui-sans"
              style={{
                width: '100%',
                padding: '6px 12px',
                borderRadius: '99px',
                border: '1px solid rgba(253, 230, 138, 0.5)',
                background: 'rgba(253, 230, 138, 0.1)',
                color: '#fde68a',
                fontSize: '0.8rem',
                fontWeight: 600,
                textAlign: 'center',
              }}
            >
              👀 Focus Here: {beat.focusCue}
            </div>
          )}

          <BlackboardVisuals
            progress={phase === 'speaking-beat' || phase === 'idle' ? beatProgress : 1}
            scene={interactiveLab ? 'experiment-lab' : chapter.scene}
            sceneState={{
              ...beat.sceneState,
              hideActiveTruth: beat.question?.selfPaced && phase !== 'speaking-answer' && phase !== 'beat-done',
            }}
            labControls={labControls}
            onLabChange={(patch) => {
              setInteractiveLab(true);
              setLabControls((prev) => ({ ...prev, ...patch }));
            }}
            interactiveMode={interactiveLab}
          />
        </section>
      </main>
      <div id="lecture-chat-panel">
        <LectureChat sessionId={sessionId} claudeSettings={claudeSettings} open={chatOpen} onClose={() => { setChatOpen(false); chatButton.current?.focus(); }}
          frontMatter={FRONT_MATTER} chapters={LECTURE_CHAPTERS} chapter={chapter} beat={beat} />
      </div>

      {/* Subtle Spoken Voice Caption Strip (Toggleable) */}
      {showCaptions && (
        <div
          className="ui-sans"
          style={{
            margin: '0 20px 10px',
            padding: '8px 14px',
            borderRadius: '8px',
            background: 'rgba(0,0,0,0.42)',
            border: '1px solid rgba(255,255,255,0.12)',
            fontSize: '0.88rem',
            color: 'rgba(244,243,234,0.9)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <span style={{ color: '#fde68a', fontWeight: 700, whiteSpace: 'nowrap' }}>
            {isPlaying ? '🎙 Teacher:' : '⏸ Paused:'}
          </span>
          <span>{activeCaptionText}</span>
        </div>
      )}

      {/* Wooden Chalk Tray Controls */}
      <footer
        className="chalk-tray ui-sans"
        style={{
          padding: '10px 18px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px',
        }}
      >
        {/* Playback Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => handleStepBeat(-1)}
            style={trayBtnStyle}
            title="Previous beat"
          >
            ⏮ Prev
          </button>

          <button
            type="button"
            onClick={handlePlayPause}
            style={{
              ...trayBtnStyle,
              background: isPlaying ? '#fda4af' : '#a7f3d0',
              color: '#0b1712',
              fontWeight: 700,
              padding: '7px 16px',
            }}
          >
            {isPlaying ? '⏸ Pause Lecture' : phase === 'finished' ? '↺ Replay Lecture' : '▶ Play Voice & Chalk'}
          </button>

          <button
            type="button"
            onClick={() => handleStepBeat(1)}
            style={trayBtnStyle}
            title="Next beat"
          >
            Next ⏭
          </button>

          <button
            type="button"
            onClick={handleExplainSimpler}
            style={{
              ...trayBtnStyle,
              borderColor: '#93e5f7',
              color: '#93e5f7',
              fontWeight: 600,
            }}
            title="Pause and hear a simple everyday analogy for this idea"
          >
            💡 Explain Simpler
          </button>
        </div>

        {/* Decorative Chalk Sticks on the Ledge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }} aria-hidden="true">
          <div className="chalk-stick" style={{ width: '36px', background: '#f4f3ea', transform: 'rotate(-2deg)' }} />
          <div className="chalk-stick" style={{ width: '30px', background: '#fde68a', transform: 'rotate(3deg)' }} />
          <div className="chalk-stick" style={{ width: '34px', background: '#93e5f7', transform: 'rotate(-1deg)' }} />
          <div className="chalk-stick" style={{ width: '26px', background: '#fda4af', transform: 'rotate(2deg)' }} />
          <div
            style={{
              width: '54px',
              height: '14px',
              background: 'linear-gradient(180deg, #3f3f46 0%, #27272a 70%, #a16207 70%)',
              borderRadius: '3px',
              marginLeft: '6px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.5)',
            }}
          />
        </div>

        {/* Voice, Speed, Chalk Sound & Captions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', fontSize: '0.78rem' }}>
          {lecture && <span>OpenAI AI-generated narration</span>}
          {narrationStatus && <span role="status">{narrationStatus}</span>}
          {audioNeedsClick && <button type="button" style={trayBtnStyle} onClick={() => {
            const audio = narrationRef.current;
            if (!audio) return;
            audio.play().then(() => {
              if (narrationRef.current !== audio) return;
              setAudioNeedsClick(false);
              setNarrationStatus('');
            }).catch(() => {
              if (narrationRef.current === audio) setNarrationStatus('The browser could not start audio. Try the studio in a regular browser tab.');
            });
          }}>Play audio</button>}
          {lecture && <button type="button" style={trayBtnStyle} onClick={() => {
            stopAllTimersAndSpeech();
            setIsPlaying(false);
            voiceMuted.current = false;
            setVoiceEnabled(true);
            runSpokenSegment('This is your OpenAI lecture narrator.', () => setNarrationStatus('OpenAI voice test completed.'), false, null, true, true);
          }}>Test OpenAI voice</button>}
          <button
            type="button"
            onClick={() => {
              voiceMuted.current = voiceEnabled;
              if (narrationRef.current) narrationRef.current.muted = voiceMuted.current;
              if (voiceEnabled && typeof window !== 'undefined' && window.speechSynthesis) {
                window.speechSynthesis.cancel();
              }
              setVoiceEnabled((v) => !v);
            }}
            style={trayBtnStyle}
          >
            {voiceEnabled ? '🔊 Voice: ON' : '🔇 Voice: Muted'}
          </button>

          <button type="button" onClick={() => setChalkSoundEnabled((v) => !v)} style={trayBtnStyle}>
            {chalkSoundEnabled ? '✏️ Chalk SFX: ON' : '✏️ Chalk SFX: OFF'}
          </button>

          <button type="button" onClick={() => setShowCaptions((v) => !v)} style={trayBtnStyle}>
            {showCaptions ? '💬 Captions: ON' : '💬 Captions: OFF'}
          </button>

          <select
            value={speechRate}
            onChange={(e) => setSpeechRate(Number(e.target.value))}
            style={{
              ...trayBtnStyle,
              padding: '5px 8px',
            }}
            aria-label="Speech speed"
          >
            <option value={0.75} style={{ color: '#111' }}>0.75x Extra Slow</option>
            <option value={0.88} style={{ color: '#111' }}>0.88x Calm Teacher</option>
            <option value={1} style={{ color: '#111' }}>1.0x Normal</option>
            <option value={1.15} style={{ color: '#111' }}>1.15x Brisk</option>
          </select>

          {lecture ? (
            <select aria-label="OpenAI narrator" style={trayBtnStyle} value={openAIVoice}
              onChange={event => setOpenAIVoice(event.target.value)}>
              {openAIVoices.map(voice => <option key={voice} value={voice} style={{ color: '#111' }}>{voice}</option>)}
            </select>
          ) : voices.length > 0 && (
            <select
              value={selectedVoiceURI}
              onChange={(e) => setSelectedVoiceURI(e.target.value)}
              style={{
                ...trayBtnStyle,
                maxWidth: '170px',
                padding: '5px 8px',
              }}
              aria-label="TTS Voice"
            >
              {voices
                .filter((v) => v.lang.startsWith('en'))
                .map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI} style={{ color: '#111' }}>
                    {v.name}
                  </option>
                ))}
            </select>
          )}
        </div>
      </footer>

      <HandoutDrawer data={{ FRONT_MATTER, LECTURE_CHAPTERS, STUDENT_HANDOUT }} isOpen={handoutOpen} onClose={() => setHandoutOpen(false)} />

      {badgesOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.72)',
            zIndex: 55,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '16px',
          }}
        >
          <div
            className="ui-sans"
            style={{
              background: '#162921',
              color: '#f4f3ea',
              border: '2px solid rgba(167,243,208,0.55)',
              borderRadius: '14px',
              maxWidth: '580px',
              width: '100%',
              padding: '20px',
              boxShadow: '0 24px 60px rgba(0,0,0,0.65)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div>
                <h2 style={{ margin: 0, color: '#fde68a', fontSize: '1.25rem' }}>🏆 Aquaria Explorer Rewards</h2>
                <div style={{ fontSize: '0.84rem', color: '#a7f3d0', marginTop: '2px' }}>
                  Total Earned: <strong>{dropsScore} Drops</strong> • Answer questions during Thinking Pauses to earn +100 Drops (+25 Speed Bonus)!
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBadgesOpen(false)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '8px',
                  border: 'none',
                  background: 'rgba(253,164,175,0.2)',
                  color: '#fda4af',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Close
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
              {EXPLORER_BADGES.map((b) => {
                const earned = dropsScore >= b.minPoints;
                return (
                  <div
                    key={b.id}
                    style={{
                      padding: '10px 12px',
                      borderRadius: '10px',
                      border: `1.5px solid ${earned ? '#a7f3d0' : 'rgba(255,255,255,0.14)'}`,
                      background: earned ? 'rgba(167,243,208,0.12)' : 'rgba(255,255,255,0.03)',
                      opacity: earned ? 1 : 0.6,
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', color: earned ? '#fde68a' : '#f4f3ea' }}>
                      {b.icon} {b.name} {earned ? '✓' : `(${b.minPoints} Drops)`}
                    </div>
                    <div style={{ fontSize: '0.8rem', marginTop: '4px', opacity: 0.88 }}>{b.desc}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
    </>
  );
}

const trayBtnStyle = {
  background: 'rgba(17, 34, 27, 0.85)',
  color: '#f4f3ea',
  border: '1px solid rgba(255,255,255,0.22)',
  borderRadius: '7px',
  padding: '6px 10px',
  fontSize: '0.78rem',
  cursor: 'pointer',
};
