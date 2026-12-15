import { useCallback, useEffect, useRef, useState } from 'react';

export function useLectureRecording() {
  const [state, setState] = useState('idle');
  const [message, setMessage] = useState('');
  const [file, setFile] = useState(null);
  const [needsDownload, setNeedsDownload] = useState(false);
  const capture = useRef(null);
  const mounted = useRef(false);
  const supported = Boolean(navigator.mediaDevices?.getDisplayMedia && window.MediaRecorder);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      const session = capture.current;
      capture.current = null;
      if (session?.recorder?.state === 'recording') session.recorder.stop();
      session?.stream?.getTracks().forEach(track => track.stop());
    };
  }, []);

  useEffect(() => {
    if (state === 'idle' && !needsDownload) return;
    const warn = event => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [state, needsDownload]);

  const stop = useCallback(() => {
    const recorder = capture.current?.recorder;
    if (recorder?.state === 'recording') {
      setState('saving');
      recorder.stop();
    }
  }, []);

  async function start() {
    if (capture.current || !supported) return;
    const session = {};
    capture.current = session;
    setState('choosing');
    setMessage('Choose this lecture tab and enable tab audio to capture narration.');
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true, preferCurrentTab: true });
      if (capture.current !== session) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      session.stream = stream;
      const types = ['video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'];
      const mimeType = types.find(type => MediaRecorder.isTypeSupported(type));
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      session.recorder = recorder;
      const chunks = [];
      let failed = false;
      recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
      recorder.onerror = () => {
        failed = true;
        if (mounted.current) setMessage('Recording stopped because the browser encountered an error.');
        stream.getTracks().forEach(track => track.stop());
      };
      recorder.onstop = () => {
        stream.getTracks().forEach(track => track.stop());
        if (capture.current !== session) return;
        capture.current = null;
        setState('idle');
        if (chunks.length) {
          const blob = new Blob(chunks, { type: recorder.mimeType || chunks[0].type });
          setFile(blob);
          setNeedsDownload(true);
          setMessage(failed ? 'Partial recording ready to download.' : 'Recording ready to download.');
        } else if (!failed) {
          setMessage('No video was captured.');
        }
      };
      stream.getVideoTracks()[0].addEventListener('ended', stop, { once: true });
      recorder.start(1000);
      setFile(null);
      setNeedsDownload(false);
      setState('recording');
      setMessage(stream.getAudioTracks().length ? 'Recording video and tab audio.' : 'Recording video only. Tab audio was not shared.');
    } catch (error) {
      session.stream?.getTracks().forEach(track => track.stop());
      if (capture.current !== session) return;
      capture.current = null;
      setState('idle');
      setMessage(error.name === 'NotAllowedError' ? 'Screen sharing was cancelled or denied.' : 'This browser could not start a lecture recording.');
    }
  }

  function download(title) {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    const name = title.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 100);
    const extension = file.type.includes('mp4') ? 'mp4' : file.type.includes('webm') ? 'webm' : 'mkv';
    link.href = url;
    link.download = `${name || 'lecture'}.${extension}`;
    link.click();
    setNeedsDownload(false);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return { supported, state, message, file, start, stop, download };
}
