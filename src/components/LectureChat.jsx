import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { claudeRequestHeaders } from '../data/claudeModels';
import { readTabSession, writeTabSession } from '../utils/tabSession';

export function LectureChat({ sessionId, claudeSettings, open, onClose, frontMatter, chapters, chapter, beat }) {
  const [restored] = useState(() => {
    const snapshot = readTabSession('chat');
    return snapshot?.id === sessionId ? snapshot : {};
  });
  const [messages, setMessages] = useState(restored.messages ?? []);
  const [question, setQuestion] = useState(restored.question ?? '');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const request = useRef(null);
  const input = useRef(null);

  useLayoutEffect(() => {
    writeTabSession('chat', { id: sessionId, messages, question });
  }, [sessionId, messages, question]);

  useEffect(() => () => {
    const controller = request.current;
    request.current = null;
    controller?.abort();
  }, []);
  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  async function ask(event) {
    event.preventDefault();
    const text = question.trim();
    if (!text || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    setError('');
    const overview = chapters.map(section => [
      section.title,
      ...section.beats.map(item => item.notes.map(note => note.text).join('; ').slice(0, 300)),
    ].join('\n')).join('\n\n').slice(0, 5500);
    const context = [
      `${frontMatter.title.slice(0, 300)} · ${frontMatter.audience.slice(0, 100)}`,
      `Current chapter: ${chapter.title.slice(0, 200)}`,
      `Current explanation: ${beat.spoken.slice(0, 4000)}`,
      `Current blackboard: ${beat.notes.map(note => note.text).join('; ').slice(0, 2000)}`,
      `Lecture outline:\n${overview}`,
    ].join('\n\n');
    try {
      const response = await fetch('/api/lecture-chat', {
        method: 'POST',
        headers: claudeRequestHeaders(claudeSettings),
        body: JSON.stringify({
          context, question: text,
          history: messages.slice(-8).map(message => ({ ...message, content: message.content.slice(0, 4000) })),
        }),
        signal: controller.signal,
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || typeof data.answer !== 'string') {
        throw new Error(data.error || 'Restart Lecture Studio to connect to the lecture tutor.');
      }
      if (request.current !== controller) return;
      setMessages(previous => [...previous, { role: 'user', content: text }, { role: 'assistant', content: data.answer }]);
      setQuestion('');
    } catch (failure) {
      if (request.current === controller) setError(failure.message || 'The tutor could not answer. Try again.');
    } finally {
      if (request.current === controller) {
        request.current = null;
        setPending(false);
      }
    }
  }

  return (
    <aside className="lecture-chat ui-sans no-print" hidden={!open} aria-labelledby="lecture-chat-title">
      <div className="lecture-chat-header">
        <h2 id="lecture-chat-title">Ask about this lecture</h2>
        <button type="button" onClick={onClose}>Close chat</button>
      </div>
      <p>Ask why something happens, request another example, or work through a step.</p>
      <div className="lecture-chat-messages" role="log" aria-label="Lecture conversation">
        {messages.map((message, index) => (
          <div key={index} className={`lecture-chat-${message.role}`}>
            <strong>{message.role === 'user' ? 'You' : 'Claude'}</strong>
            <p>{message.content}</p>
          </div>
        ))}
      </div>
      <form onSubmit={ask}>
        <label htmlFor="lecture-question">Your question</label>
        <textarea ref={input} id="lecture-question" value={question} maxLength={1500} rows={3}
          onChange={event => setQuestion(event.target.value)} readOnly={pending} required />
        <button type="submit" disabled={pending || !question.trim()}>{pending ? 'Asking Claude…' : 'Ask Claude'}</button>
        {pending && <span role="status">Claude is working on your answer.</span>}
        {error && <p role="alert">{error}</p>}
      </form>
    </aside>
  );
}
