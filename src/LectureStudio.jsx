import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import App from './App';
import { buildLecture, subjects } from './data/lectureFormat';
import { readTabSession, writeTabSession } from './utils/tabSession';
import { claudeModels, claudeRequestHeaders, recommendedClaudeModel } from './data/claudeModels';

const initial = { topic: '', subject: subjects[0], grade: 6, minutes: 25, notes: '' };
const served = window.location.protocol !== 'file:';
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const fieldLimits = { topic: 200, notes: 8000 };
const fieldNames = { topic: 'Topic', notes: 'Source notes' };

export default function LectureStudio() {
  const [form, setForm] = useState(() => ({ ...initial, ...readTabSession('draft') }));
  const [serverClaude, setServerClaude] = useState(null);
  const [claudeKey, setClaudeKey] = useState('');
  const [chosenModel, setChosenModel] = useState('');
  const [connection, setConnection] = useState({ pending: false, message: '' });
  const model = chosenModel || serverClaude?.model || recommendedClaudeModel;
  const claudeSettings = { key: claudeKey.trim(), model };
  const canUseClaude = Boolean(serverClaude && (serverClaude.configured || claudeSettings.key));
  const modelOptions = claudeModels.some(option => option.id === model)
    ? claudeModels : [...claudeModels, { id: model, label: model, use: 'Model configured on the server.' }];
  const [status, setStatus] = useState(served ? 'Checking Claude connection…' : 'Start the local server to generate with Claude.');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const [lessonSession, setLessonSession] = useState(() => readTabSession('lesson'));
  const saved = lessonSession?.data;
  const activeLecture = useMemo(() => {
    if (!lessonSession?.open || !saved) return null;
    try {
      return buildLecture(saved.lecture, saved);
    } catch {
      return null;
    }
  }, [lessonSession, saved]);

  useLayoutEffect(() => { writeTabSession('draft', form); }, [form]);
  useLayoutEffect(() => { writeTabSession('lesson', lessonSession); }, [lessonSession]);
  const [dictation, setDictation] = useState(null);
  const [dictationStatus, setDictationStatus] = useState('');
  const recognitionRef = useRef(null);

  useEffect(() => () => {
    const recognition = recognitionRef.current;
    recognitionRef.current = null;
    recognition?.abort();
  }, []);

  function toggleDictation(field) {
    if (recognitionRef.current) {
      if (dictation?.field === field && !dictation.stopping) {
        setDictation({ field, stopping: true });
        setDictationStatus('Finishing dictation…');
        recognitionRef.current.stop();
      }
      return;
    }
    if (!Recognition) return;

    const recognition = new Recognition();
    recognitionRef.current = recognition;
    recognition.lang = 'en-IN';
    recognition.continuous = true;
    recognition.interimResults = false;
    let receivedText = false;
    let failed = false;

    function finish() {
      if (recognitionRef.current !== recognition) return;
      recognitionRef.current = null;
      setDictation(null);
      if (!failed) setDictationStatus(receivedText ? `Dictation ended for ${fieldNames[field]}.` : 'No speech was captured. Try again.');
    }

    recognition.onresult = event => {
      if (recognitionRef.current !== recognition) return;
      const fragments = [];
      for (let index = event.resultIndex; index < event.results.length; index++) {
        if (event.results[index].isFinal) fragments.push(event.results[index][0].transcript.trim());
      }
      const transcript = fragments.filter(Boolean).join(' ');
      if (!transcript) return;
      receivedText = true;
      setForm(current => ({
        ...current,
        [field]: `${current[field]}${current[field] && !/\s$/.test(current[field]) ? ' ' : ''}${transcript}`.slice(0, fieldLimits[field]),
      }));
    };
    recognition.onerror = event => {
      if (recognitionRef.current !== recognition) return;
      failed = true;
      const messages = {
        'not-allowed': 'Allow microphone access in your browser to use dictation.',
        'service-not-allowed': 'This browser has disabled speech recognition.',
        'audio-capture': 'No microphone was found.',
        'no-speech': 'No speech was detected. Try again.',
        network: 'The browser’s speech recognition service could not connect.',
      };
      setDictationStatus(messages[event.error] || 'Dictation stopped. Try again.');
      finish();
    };
    recognition.onend = finish;
    recognition.onstart = () => {
      if (recognitionRef.current === recognition) setDictationStatus(`Listening for ${fieldNames[field]}…`);
    };

    try {
      setDictation({ field, stopping: false });
      setDictationStatus('Starting microphone…');
      recognition.start();
    } catch {
      failed = true;
      setDictationStatus('The microphone could not start. Try again.');
      finish();
    }
  }

  function dictationButton(field) {
    const active = dictation?.field === field;
    return (
      <button type="button" className="studio-dictate"
        aria-label={`${active ? 'Stop dictation for' : 'Dictate'} ${fieldNames[field]}`}
        disabled={!Recognition || pending || Boolean(dictation && (!active || dictation.stopping))}
        onClick={() => toggleDictation(field)}>
        {active ? 'Stop dictation' : 'Dictate'}
      </button>
    );
  }

  useEffect(() => {
    if (!served) return;
    fetch('/api/lecture')
      .then(response => response.json())
      .then(data => {
        if (typeof data.model !== 'string') throw new Error('Missing Claude configuration.');
        setServerClaude(data);
        setStatus('');
      })
      .catch(() => setStatus('Start the local server to generate with Claude.'));
  }, []);

  function openLecture(data) {
    if (!subjects.includes(data.subject) || !Number.isInteger(data.grade) || data.grade < 1 || data.grade > 12) {
      throw new Error('Choose a lecture JSON exported by this studio.');
    }
    buildLecture(data.lecture, data);
    setLessonSession({ id: globalThis.crypto?.randomUUID?.() ?? String(Date.now()), data, open: true });
  }

  async function generate(event) {
    event.preventDefault();
    if (dictation || !canUseClaude) return;
    setError('');
    setPending(true);
    try {
      const response = await fetch('/api/lecture', {
        method: 'POST', headers: claudeRequestHeaders(claudeSettings), body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      openLecture(data);
    } catch (failure) {
      setError(failure.message || 'Lecture generation failed.');
    } finally {
      setPending(false);
    }
  }

  async function testClaude() {
    setConnection({ pending: true, message: '' });
    try {
      const response = await fetch('/api/claude-check', {
        method: 'POST', headers: claudeRequestHeaders(claudeSettings), body: '{}',
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setConnection({ pending: false, message: 'Anthropic accepted the key and this model is available.' });
    } catch (failure) {
      setConnection({ pending: false, message: failure.message || 'The connection test failed.' });
    }
  }

  async function importLecture(event) {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    setError('');
    try {
      if (file.size > 1000000) throw new Error('Lecture JSON must be under 1 MB.');
      openLecture(JSON.parse(await file.text()));
    } catch (failure) {
      setError(failure.message);
    }
  }

  function downloadLecture() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(saved, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    const slug = saved.lecture.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
    link.download = `${slug || 'lecture'}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  if (activeLecture) return (
    <App key={lessonSession.id} sessionId={lessonSession.id} lecture={activeLecture} claudeSettings={claudeSettings}
      onBack={() => setLessonSession(current => ({ ...current, open: false }))} onDownload={downloadLecture} />
  );

  const update = (field, value) => setForm(current => ({ ...current, [field]: value }));
  return (
    <main className="lecture-studio ui-sans">
      <h1>Lecture Studio</h1>
      <p>Turn a topic and class level into a lesson you can teach or study from.</p>
      <details className="studio-about">
        <summary>What Lecture Studio does</summary>
        <p>Choose a subject, standard, and duration. Claude builds a lesson with a chapter outline, worked examples, blackboard notes, annotated diagrams, vocabulary, practice questions, and an activity.</p>
        <p>Play the lesson with captions and optional OpenAI narration. Pause to ask the tutor a follow-up question, export the lesson as JSON or PDF, or record the playback as video.</p>
      </details>
      {served && (
        <fieldset className="studio-claude-settings" disabled={pending || connection.pending}>
          <legend>Claude settings</legend>
          <label>Anthropic API key
            <input type="password" autoComplete="off" spellCheck={false} maxLength={512}
              placeholder={serverClaude?.configured ? 'Server key is set. Enter your own only to override it.' : 'Enter your Anthropic API key'}
              value={claudeKey} onChange={event => { setClaudeKey(event.target.value); setConnection({ pending: false, message: '' }); }} />
          </label>
          <p>A key entered here is kept in memory until you refresh or close the page. It is sent to this server for Claude requests.</p>
          <label>Claude model
            <select value={model} onChange={event => { setChosenModel(event.target.value); setConnection({ pending: false, message: '' }); }}>
              {modelOptions.map(option => <option key={option.id} value={option.id}>
                {option.label}{option.id === recommendedClaudeModel ? ' · Recommended' : ''}
              </option>)}
            </select>
          </label>
          <p>{modelOptions.find(option => option.id === model)?.use}</p>
          <div className="studio-actions">
            <button type="button" disabled={!canUseClaude} onClick={testClaude}>{connection.pending ? 'Checking…' : 'Test Claude connection'}</button>
          </div>
          {connection.message && <p role="status">{connection.message}</p>}
        </fieldset>
      )}
      <form onSubmit={generate}>
        <div className="studio-dictation-field">
          <label>Topic<input required maxLength={fieldLimits.topic} value={form.topic} onChange={event => update('topic', event.target.value)} placeholder="e.g. Photosynthesis or How local government works" /></label>
          {dictationButton('topic')}
        </div>
        <div className="studio-fields">
          <label>Subject<select value={form.subject} onChange={event => update('subject', event.target.value)}>
            {subjects.map(subject => <option key={subject}>{subject}</option>)}
          </select></label>
          <label>Standard<input type="number" required min={1} max={12} value={Number.isFinite(form.grade) ? form.grade : ''} onChange={event => update('grade', event.target.valueAsNumber)} /></label>
          <label>Classroom minutes<input type="number" required min={5} max={90} value={Number.isFinite(form.minutes) ? form.minutes : ''} onChange={event => update('minutes', event.target.valueAsNumber)} /></label>
        </div>
        <div className="studio-dictation-field">
          <label>Source notes or syllabus (optional)<textarea rows={5} maxLength={fieldLimits.notes} value={form.notes} onChange={event => update('notes', event.target.value)} /></label>
          {dictationButton('notes')}
        </div>
        <p role="status">{Recognition ? dictationStatus : 'This browser does not provide speech recognition. You can still type in both fields.'}</p>
        <p role="status">{pending ? 'Claude is preparing the lesson and checking the diagrams.' : status}</p>
        {error && <p role="alert">{error}</p>}
        <div className="studio-actions">
          <button disabled={!canUseClaude || pending || connection.pending || Boolean(dictation)} type="submit">Generate with Claude</button>
          {saved && <button disabled={pending || Boolean(dictation)} type="button" onClick={() => setLessonSession(current => ({ ...current, open: true }))}>Open last lecture</button>}
        </div>
      </form>
      <label className="studio-import">Import a lecture JSON<input disabled={pending || Boolean(dictation)} type="file" accept=".json,application/json" onChange={importLecture} /></label>
    </main>
  );
}
