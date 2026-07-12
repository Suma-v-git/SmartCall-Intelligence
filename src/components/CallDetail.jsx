import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Play, 
  Pause, 
  ArrowLeft, 
  AlertOctagon, 
  Clock, 
  Sparkles, 
  BookOpen, 
  ChevronRight,
  ShieldCheck,
  Volume2,
  Square,
  RefreshCw,
  Bot
} from 'lucide-react';

export default function CallDetail({ callId, onBack, userRole = 'Director', onUpdateCall }) {
  const [call, setCall] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(225);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [searchQuery, setSearchQuery] = useState('');
  const [hasAudio, setHasAudio] = useState(false);
  const [ttsSupported, setTtsSupported] = useState(false);
  const [ttsSegmentIndex, setTtsSegmentIndex] = useState(-1);
  const [voices, setVoices] = useState([]);
  const [reanalyzing, setReanalyzing] = useState(false);
  const [reanalyzError, setReanalyzError] = useState('');
  
  // Contest/Feedback loop states
  const [contestingIdx, setContestingIdx] = useState(null);
  const [contestReason, setContestReason] = useState('');
  const [reviewingIdx, setReviewingIdx] = useState(null);
  const [leaderNotes, setLeaderNotes] = useState('');
  const [feedbackLoading, setFeedbackLoading] = useState(false);


  const audioRef = useRef(null);
  const canvasRef = useRef(null);
  const transcriptRefs = useRef([]);
  const timerRef = useRef(null);
  const ttsRef = useRef({ utterance: null, segIdx: 0, active: false });

  // ── Load voices for TTS ──────────────────────────────────────────
  useEffect(() => {
    const supported = 'speechSynthesis' in window;
    setTtsSupported(supported);
    if (!supported) return;

    const loadVoices = () => {
      const v = window.speechSynthesis.getVoices();
      if (v.length > 0) setVoices(v);
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => { window.speechSynthesis.onvoiceschanged = null; };
  }, []);

  // Pick best voice: prefer English, advisor = male-ish, customer = female-ish
  const pickVoice = useCallback((role) => {
    if (voices.length === 0) return null;
    const enVoices = voices.filter(v => v.lang.startsWith('en'));
    const pool = enVoices.length > 0 ? enVoices : voices;
    // Simple heuristic: female names for customer, male for advisor
    const femaleKeywords = ['female', 'woman', 'girl', 'zira', 'susan', 'samantha', 'victoria'];
    const maleKeywords   = ['male', 'man', 'david', 'mark', 'daniel', 'alex', 'george'];
    if (role === 'Customer') {
      const f = pool.find(v => femaleKeywords.some(k => v.name.toLowerCase().includes(k)));
      return f || pool[Math.min(1, pool.length - 1)];
    } else {
      const m = pool.find(v => maleKeywords.some(k => v.name.toLowerCase().includes(k)));
      return m || pool[0];
    }
  }, [voices]);

  // ── Fetch call ────────────────────────────────────────────────────
  useEffect(() => {
    setLoading(true);
    fetch(`/api/calls/${callId}`)
      .then(res => res.json())
      .then(data => {
        setCall(data);
        setHasAudio(!!data.audioFilename);
        if (data.duration) {
          const [m, s] = data.duration.split(':').map(Number);
          // For TTS calls, estimate duration from transcript word count
          if (!data.audioFilename && data.transcript) {
            const totalWords = data.transcript.reduce((acc, seg) => acc + seg.text.split(' ').length, 0);
            setDuration(Math.max(30, Math.round(totalWords * 0.45))); // ~0.45s per word speaking pace
          } else {
            setDuration(m * 60 + s);
          }
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [callId]);

  // ── Cleanup TTS on unmount / callId change ─────────────────────────
  useEffect(() => {
    return () => {
      stopAll();
    };
  }, [callId]);

  const stopAll = () => {
    ttsRef.current.active = false;
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    if (timerRef.current) clearInterval(timerRef.current);
    setIsPlaying(false);
    setTtsSegmentIndex(-1);
  };

  // ── TTS playback engine ────────────────────────────────────────────
  const speakSegment = useCallback((segments, idx, startTime) => {
    if (!ttsRef.current.active || idx >= segments.length) {
      setIsPlaying(false);
      setTtsSegmentIndex(-1);
      ttsRef.current.active = false;
      return;
    }

    const seg = segments[idx];
    setTtsSegmentIndex(idx);
    setHighlightedIndex(idx);

    // Scroll to segment
    const el = transcriptRefs.current[idx];
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });

    const utterance = new SpeechSynthesisUtterance(seg.text);
    utterance.rate = 0.92;
    utterance.pitch = seg.speaker === 'Customer' ? 1.15 : 0.88;
    utterance.volume = 1;
    const voice = pickVoice(seg.speaker);
    if (voice) utterance.voice = voice;

    ttsRef.current.utterance = utterance;

    utterance.onend = () => {
      if (!ttsRef.current.active) return;
      speakSegment(segments, idx + 1, startTime);
    };
    utterance.onerror = () => {
      if (!ttsRef.current.active) return;
      speakSegment(segments, idx + 1, startTime);
    };

    window.speechSynthesis.speak(utterance);
  }, [pickVoice]);

  // ── Timer tick for currentTime (for both TTS and simulated) ────────
  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setCurrentTime(prev => {
          if (prev >= duration) {
            stopAll();
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isPlaying, duration]);

  // ── Play / Pause toggle ────────────────────────────────────────────
  const togglePlayPause = () => {
    if (hasAudio && audioRef.current) {
      // Real audio file
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play().catch(() => {});
        setIsPlaying(true);
      }
    } else if (ttsSupported && call?.transcript?.length > 0) {
      // TTS playback
      if (isPlaying) {
        window.speechSynthesis.cancel();
        ttsRef.current.active = false;
        setIsPlaying(false);
        setTtsSegmentIndex(-1);
        if (timerRef.current) clearInterval(timerRef.current);
      } else {
        window.speechSynthesis.cancel();
        ttsRef.current.active = true;
        setIsPlaying(true);
        setCurrentTime(0);
        speakSegment(call.transcript, 0, 0);
      }
    }
  };

  // ── Stop button ────────────────────────────────────────────────────
  const handleStop = () => {
    if (hasAudio && audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    stopAll();
    setCurrentTime(0);
  };

  // ── Real audio event handlers ──────────────────────────────────────
  const handleAudioLoadedMetadata = () => {
    if (audioRef.current?.duration && isFinite(audioRef.current.duration)) {
      setDuration(Math.floor(audioRef.current.duration));
    }
  };
  const handleAudioTimeUpdate = () => {
    if (audioRef.current) setCurrentTime(Math.floor(audioRef.current.currentTime));
  };
  const handleAudioEnded = () => { setIsPlaying(false); setCurrentTime(0); };

  // ── Timeline slider ────────────────────────────────────────────────
  const handleTimelineChange = (e) => {
    const newTime = parseInt(e.target.value);
    setCurrentTime(newTime);
    if (hasAudio && audioRef.current) {
      audioRef.current.currentTime = newTime;
    }
    // For TTS: scrub to nearest segment
    if (!hasAudio && ttsSupported && call?.transcript) {
      window.speechSynthesis.cancel();
      if (isPlaying) {
        ttsRef.current.active = true;
        // find segment whose timestamp is <= newTime
        const nearestIdx = call.transcript.reduce((best, seg, i) => {
          const [m, s] = seg.timestamp.split(':').map(Number);
          const segSec = m * 60 + s;
          return segSec <= newTime ? i : best;
        }, 0);
        speakSegment(call.transcript, nearestIdx, newTime);
      }
    }
  };

  // ── Canvas waveform ────────────────────────────────────────────────
  useEffect(() => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    let animId;
    const barsCount = 60;
    const barWidth = 3;
    const gap = 2;
    const peaks = [];
    const hashSource = callId || 'seed';
    for (let i = 0; i < barsCount; i++) {
      const charCode = hashSource.charCodeAt(i % hashSource.length);
      peaks.push((charCode % 15) + 5);
    }
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const currentBarIndex = duration > 0 ? Math.floor((currentTime / duration) * barsCount) : 0;
      for (let i = 0; i < barsCount; i++) {
        const x = i * (barWidth + gap) + 10;
        let barHeight = peaks[i];
        if (isPlaying) {
          const jitter = Math.sin(Date.now() / 150 + i) * 3;
          barHeight = Math.max(3, barHeight + jitter);
        }
        const y = (height - barHeight) / 2;
        if (i <= currentBarIndex) {
          ctx.fillStyle = i % 2 === 0 ? '#6366f1' : '#06b6d4';
        } else {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
        }
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, 1.5);
        ctx.fill();
      }
      if (isPlaying) animId = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, currentTime, duration, callId]);

  // ── Timestamp jump ─────────────────────────────────────────────────
  const jumpToTimestamp = (timeString) => {
    const [m, s] = timeString.split(':').map(Number);
    const targetSecs = m * 60 + s;
    setCurrentTime(targetSecs);
    if (hasAudio && audioRef.current) {
      audioRef.current.currentTime = targetSecs;
    }
    if (call?.transcript) {
      const segIdx = call.transcript.findIndex(seg => seg.timestamp === timeString);
      if (segIdx !== -1) {
        setHighlightedIndex(segIdx);
        const el = transcriptRefs.current[segIdx];
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        // Resume TTS from this segment if not playing
        if (!hasAudio && ttsSupported && isPlaying) {
          window.speechSynthesis.cancel();
          ttsRef.current.active = true;
          speakSegment(call.transcript, segIdx, targetSecs);
        }
      }
    }
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // ── Helpers ────────────────────────────────────────────────────────
  const getScoreColor = (score) => {
    if (score >= 85) return 'var(--color-success)';
    if (score >= 70) return 'var(--color-warning)';
    return 'var(--color-danger)';
  };

  // ── Re-analyze with real Gemini AI ─────────────────────────────────
  const handleReanalyze = async () => {
    setReanalyzing(true);
    setReanalyzError('');
    try {
      const res = await fetch(`/api/calls/${callId}/reanalyze`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Re-analysis failed.');
      setCall(data);
    } catch (err) {
      setReanalyzError(err.message);
    } finally {
      setReanalyzing(false);
    }
  };

  // ── Contest / Feedback Loop Submissions ─────────────────────────────
  const submitContest = async (issueIdx) => {
    if (!contestReason.trim()) return;
    setFeedbackLoading(true);
    try {
      const res = await fetch(`/api/calls/${callId}/issues/${issueIdx}/contest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: contestReason })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit contest.');
      
      setCall(data);
      setContestingIdx(null);
      setContestReason('');
      if (onUpdateCall) onUpdateCall();
    } catch (err) {
      alert(err.message);
    } finally {
      setFeedbackLoading(false);
    }
  };

  const submitReview = async (issueIdx, action) => {
    setFeedbackLoading(true);
    try {
      const res = await fetch(`/api/calls/${callId}/issues/${issueIdx}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, notes: leaderNotes })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to review contest.');
      
      setCall(data);
      setReviewingIdx(null);
      setLeaderNotes('');
      if (onUpdateCall) onUpdateCall();
    } catch (err) {
      alert(err.message);
    } finally {
      setFeedbackLoading(false);
    }
  };

  const filteredTranscript = searchQuery
    ? call?.transcript?.filter(seg => seg.text.toLowerCase().includes(searchQuery.toLowerCase()))
    : call?.transcript;

  // ── Loading / Error ────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
        <div style={{ color: 'var(--color-secondary)', marginBottom: '1rem' }}>
          <Sparkles size={32} />
        </div>
        AI is fetching quality transcripts...
      </div>
    );
  }
  if (!call) {
    return <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-danger)' }}>Error: Call not found.</div>;
  }

  // ── Status label for the audio badge ─────────────────────────────
  const audioBadge = hasAudio
    ? { icon: <Volume2 size={12} />, label: 'Audio Available',  color: 'var(--color-success)',   bg: 'rgba(16,185,129,0.1)',  border: 'rgba(16,185,129,0.2)' }
    : ttsSupported
      ? { icon: <Volume2 size={12} />, label: 'AI Voice Playback', color: 'var(--color-secondary)', bg: 'rgba(6,182,212,0.1)',   border: 'rgba(6,182,212,0.2)'  }
      : { icon: <Volume2 size={12} />, label: 'Transcript Only',  color: 'var(--text-secondary)', bg: 'rgba(156,163,175,0.1)', border: 'rgba(156,163,175,0.2)' };

  // ── Render ─────────────────────────────────────────────────────────
  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      {/* Hidden real audio element for uploaded calls */}
      {hasAudio && (
        <audio
          ref={audioRef}
          src={`/api/audio/${call.audioFilename}`}
          preload="metadata"
          onLoadedMetadata={handleAudioLoadedMetadata}
          onTimeUpdate={handleAudioTimeUpdate}
          onEnded={handleAudioEnded}
        />
      )}

      {/* ── Header ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button className="btn btn-secondary" onClick={onBack} style={{ padding: '8px' }}>
            <ArrowLeft size={16} />
          </button>
          <div>
            <h2 style={{ fontSize: '1.5rem', fontFamily: 'var(--font-title)' }}>
              Call Analysis: {call.customerName}
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
              Audited for <strong>{call.advisorName}</strong> ({call.teamName}) • {new Date(call.date).toLocaleDateString()}
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="badge" style={{
            background: audioBadge.bg, color: audioBadge.color,
            border: `1px solid ${audioBadge.border}`, display: 'flex', alignItems: 'center', gap: '4px'
          }}>
            {audioBadge.icon} {audioBadge.label}
          </span>
          <span className="badge badge-medium" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Clock size={12} /> {call.duration}
          </span>
          {call.issues.length === 0
            ? <span className="badge" style={{ background: 'rgba(16,185,129,0.1)', color: 'var(--color-success)', border: '1px solid rgba(16,185,129,0.2)' }}>Fully Compliant</span>
            : <span className="badge badge-critical">{call.issues.length} Issues Found</span>
          }
        </div>
      </div>

      {/* ── Simulated Analysis Warning ── */}
      {call.audioFilename && call.analysisMode === 'simulated' && (
        <div style={{
          display: 'flex', alignItems: 'flex-start', gap: '12px',
          padding: '14px 18px',
          background: 'rgba(245, 158, 11, 0.07)',
          border: '1px solid rgba(245, 158, 11, 0.3)',
          borderRadius: '10px'
        }}>
          <Bot size={20} style={{ color: 'var(--color-warning)', flexShrink: 0, marginTop: '2px' }} />
          <div style={{ flex: 1 }}>
            <p style={{ fontWeight: '600', fontSize: '13px', color: 'var(--color-warning)', marginBottom: '4px' }}>
              ⚠️ Transcript doesn't match your audio
            </p>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
              The Gemini API was unavailable (rate limit or quota) when this call was uploaded, so a <strong>mock transcript</strong> was generated instead of transcribing your real audio.
              Your audio file is stored safely. Click <strong>Re-analyze</strong> to retry with Gemini AI and get the real transcript, scores, and compliance audit.
            </p>
            {reanalyzError && (
              <p style={{ fontSize: '11px', color: 'var(--color-danger)', marginTop: '6px' }}>{reanalyzError}</p>
            )}
          </div>
          <button
            onClick={handleReanalyze}
            disabled={reanalyzing}
            className="btn btn-primary"
            style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', padding: '8px 14px', opacity: reanalyzing ? 0.7 : 1 }}
          >
            <RefreshCw size={13} style={{ animation: reanalyzing ? 'spin 1s linear infinite' : 'none' }} />
            {reanalyzing ? 'Analyzing...' : 'Re-analyze with Gemini AI'}
          </button>
        </div>
      )}

      {/* ── Main grid ── */}
      <div className="detail-grid">

        {/* ── LEFT: Player + Transcript ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

          {/* ─ Audio Player Card ─ */}
          <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '12px' }}>

            {/* TTS info banner */}
            {!hasAudio && ttsSupported && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                padding: '8px 12px',
                background: 'rgba(6,182,212,0.07)',
                border: '1px solid rgba(6,182,212,0.15)',
                borderRadius: '6px', fontSize: '11px', color: 'var(--color-secondary)'
              }}>
                <Volume2 size={14} />
                <span>
                  <strong>AI Voice Playback</strong> — The transcript will be read aloud using your browser's text-to-speech engine.
                  Advisor and Customer voices are distinct. Click ▶ to listen.
                </span>
              </div>
            )}

            {!hasAudio && !ttsSupported && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                padding: '8px 12px',
                background: 'rgba(245,158,11,0.08)',
                border: '1px solid rgba(245,158,11,0.15)',
                borderRadius: '6px', fontSize: '11px', color: 'var(--color-warning)'
              }}>
                Text-to-speech is not supported in your browser. Transcript is available below.
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>

              {/* Play / Pause */}
              <button
                onClick={togglePlayPause}
                className="btn btn-primary"
                style={{ width: '44px', height: '44px', borderRadius: '50%', padding: 0, flexShrink: 0 }}
                title={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying
                  ? <Pause size={18} fill="currentColor" />
                  : <Play  size={18} fill="currentColor" style={{ marginLeft: '2px' }} />
                }
              </button>

              {/* Stop */}
              {isPlaying && (
                <button
                  onClick={handleStop}
                  className="btn btn-secondary"
                  style={{ width: '36px', height: '36px', borderRadius: '50%', padding: 0, flexShrink: 0 }}
                  title="Stop"
                >
                  <Square size={14} fill="currentColor" />
                </button>
              )}

              {/* Waveform */}
              <div style={{ flex: 1, height: '40px' }}>
                <canvas
                  ref={canvasRef}
                  width="350" height="40"
                  style={{ width: '100%', height: '100%', display: 'block' }}
                />
              </div>

              {/* Time */}
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontFamily: 'monospace', minWidth: '80px', textAlign: 'right' }}>
                {formatTime(currentTime)} / {formatTime(duration)}
              </div>
            </div>

            {/* Timeline slider */}
            <input
              type="range"
              min="0" max={duration} value={currentTime}
              onChange={handleTimelineChange}
              style={{
                width: '100%', accentColor: 'var(--color-secondary)',
                height: '4px', background: 'rgba(255,255,255,0.1)',
                borderRadius: '2px', cursor: 'pointer'
              }}
            />

            {/* TTS active segment indicator */}
            {!hasAudio && ttsSegmentIndex >= 0 && call?.transcript && (
              <div style={{
                fontSize: '11px', color: 'var(--color-secondary)',
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '6px 10px',
                background: 'rgba(6,182,212,0.05)',
                borderRadius: '4px'
              }}>
                <Volume2 size={11} />
                <span>
                  Speaking: <strong>{call.transcript[ttsSegmentIndex]?.speaker}</strong> at{' '}
                  <span style={{ fontFamily: 'monospace' }}>{call.transcript[ttsSegmentIndex]?.timestamp}</span>
                </span>
              </div>
            )}
          </div>

          {/* ─ Diarized Transcript ─ */}
          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', height: '480px' }}>
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              marginBottom: '1.25rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px'
            }}>
              <h3 style={{ fontSize: '1rem' }}>Diarized Call Transcript</h3>
              <input
                type="text" placeholder="Search transcript..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="form-input"
                style={{ width: '190px', padding: '5px 10px', fontSize: '12px' }}
              />
            </div>

            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '14px', paddingRight: '8px' }}>
              {filteredTranscript?.map((segment, index) => {
                const isAdvisor = segment.speaker === 'Advisor';
                const isTtsCurrent = ttsSegmentIndex === index;
                const isHighlighted = highlightedIndex === index;

                return (
                  <div
                    key={index}
                    ref={el => transcriptRefs.current[index] = el}
                    style={{ display: 'flex', flexDirection: 'column', alignItems: isAdvisor ? 'flex-start' : 'flex-end', width: '100%', scrollMargin: '20px' }}
                  >
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: '6px',
                      marginBottom: '2px', fontSize: '11px', color: 'var(--text-muted)'
                    }}>
                      {isTtsCurrent && (
                        <span style={{ display: 'inline-flex', gap: '2px', alignItems: 'center' }}>
                          {[0,1,2].map(i => (
                            <span key={i} style={{
                              width: '3px', height: '10px',
                              background: 'var(--color-secondary)',
                              borderRadius: '2px',
                              animation: `soundBar 0.6s ease ${i * 0.15}s infinite alternate`
                            }} />
                          ))}
                        </span>
                      )}
                      <span style={{ fontWeight: '600', color: isAdvisor ? 'var(--color-primary)' : 'var(--color-secondary)' }}>
                        {isAdvisor ? call.advisorName : 'Customer'}
                      </span>
                      <button
                        onClick={() => jumpToTimestamp(segment.timestamp)}
                        style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontFamily: 'monospace', fontSize: '10px' }}
                      >
                        ({segment.timestamp})
                      </button>
                    </div>

                    <div style={{
                      background: isTtsCurrent
                        ? 'rgba(6,182,212,0.12)'
                        : isHighlighted
                          ? 'rgba(6,182,212,0.08)'
                          : isAdvisor ? 'rgba(99,102,241,0.07)' : 'rgba(255,255,255,0.02)',
                      border: isTtsCurrent
                        ? '1px solid rgba(6,182,212,0.45)'
                        : isHighlighted
                          ? '1px solid rgba(6,182,212,0.2)'
                          : isAdvisor ? '1px solid rgba(99,102,241,0.15)' : '1px solid var(--border-light)',
                      padding: '10px 14px',
                      borderRadius: isAdvisor ? '0 10px 10px 10px' : '10px 0 10px 10px',
                      maxWidth: '76%',
                      fontSize: '13px',
                      lineHeight: '1.45',
                      color: 'var(--text-primary)',
                      transition: 'all 0.2s ease',
                      boxShadow: isTtsCurrent ? '0 0 12px rgba(6,182,212,0.15)' : 'none'
                    }}>
                      {segment.text}
                    </div>
                  </div>
                );
              })}
              {filteredTranscript?.length === 0 && (
                <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-muted)' }}>
                  No speech segments match search filter.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── RIGHT: Scores + Summary + Issues ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

          {/* Grade dial */}
          <div className="glass-panel" style={{ padding: '1.5rem', textAlign: 'center' }}>
            <h3 style={{ fontSize: '13px', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '10px', letterSpacing: '0.05em' }}>
              Overall Advisor Grade
            </h3>
            <div style={{ position: 'relative', width: '110px', height: '110px', margin: '0 auto 14px auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="110" height="110" viewBox="0 0 36 36" style={{ transform: 'rotate(-90deg)', overflow: 'visible' }}>
                <circle cx="18" cy="18" r="16" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="3" />
                <circle
                  cx="18" cy="18" r="16" fill="none"
                  stroke={getScoreColor(call.scores.overall)}
                  strokeWidth="3"
                  strokeDasharray={`${call.scores.overall} 100`}
                  pathLength="100"
                  strokeLinecap="round"
                  style={{ transition: 'stroke-dasharray 0.6s ease', filter: `drop-shadow(0 0 4px ${getScoreColor(call.scores.overall)})` }}
                />
              </svg>
              <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <span style={{ fontSize: '26px', fontWeight: '700', fontFamily: 'var(--font-title)', color: getScoreColor(call.scores.overall) }}>
                  {call.scores.overall}
                </span>
                <span style={{ fontSize: '9px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>/ 100</span>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', borderTop: '1px solid var(--border-light)', paddingTop: '14px' }}>
              {[
                { label: 'Greeting',   val: call.scores.greeting },
                { label: 'Discovery',  val: call.scores.needs_discovery },
                { label: 'Product Knowledge', val: call.scores.product_knowledge || 0 },
                { label: 'Objections', val: call.scores.objection_handling },
                { label: 'Compliance', val: call.scores.compliance },
                { label: 'Trial Booking', val: call.scores.trial_booking || 0 }
              ].map(({ label, val }) => (
                <div key={label} style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{label}</div>
                  <div style={{ fontSize: '14px', fontWeight: '700', color: getScoreColor(val) }}>{val}%</div>
                  <div style={{ height: '3px', borderRadius: '2px', background: 'rgba(255,255,255,0.05)', marginTop: '4px' }}>
                    <div style={{ height: '100%', width: `${val}%`, background: getScoreColor(val), borderRadius: '2px', transition: 'width 0.6s ease' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Summary */}
          <div className="glass-panel" style={{ padding: '1.25rem' }}>
            <h4 style={{ fontSize: '13px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
              <Sparkles size={14} style={{ color: 'var(--color-secondary)' }} />
              AI Executive Summary
            </h4>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.5', marginBottom: '12px' }}>
              {call.summary}
            </p>
            <h4 style={{ fontSize: '13px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', borderTop: '1px solid var(--border-light)', paddingTop: '10px' }}>
              <BookOpen size={14} style={{ color: 'var(--color-primary)' }} />
              Advisor Coaching Tips
            </h4>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
              {call.recommendations}
            </p>
          </div>

          {/* Compliance Issues */}
          <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <h4 style={{ fontSize: '13px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <AlertOctagon size={14} style={{ color: call.issues.length > 0 ? 'var(--color-danger)' : 'var(--color-success)' }} />
              Compliance Checklist Issues
            </h4>
            {call.issues.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {call.issues.map((iss, i) => {
                  const isPending = iss.contestStatus === 'pending';
                  const isApproved = iss.contestStatus === 'approved';
                  const isRejected = iss.contestStatus === 'rejected';
                  
                  return (
                    <div
                      key={i}
                      className="glass-panel-interactive"
                      style={{ 
                        padding: '12px 14px', 
                        background: isApproved ? 'rgba(16, 185, 129, 0.03)' : 'rgba(255,255,255,0.02)', 
                        border: isApproved 
                          ? '1px solid rgba(16, 185, 129, 0.3)' 
                          : isPending 
                            ? '1px solid rgba(245, 158, 11, 0.3)' 
                            : '1px solid var(--border-light)', 
                        borderRadius: '6px', 
                        display: 'flex', 
                        flexDirection: 'column', 
                        gap: '8px',
                        position: 'relative'
                      }}
                    >
                      {/* Timestamp & Status — clicking this row jumps to audio */}
                      <div 
                        onClick={() => jumpToTimestamp(iss.timestamp)}
                        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'var(--color-secondary)', fontWeight: '600' }}>
                          <Clock size={11} /> Timestamp: {iss.timestamp} (Click to Jump)
                        </div>
                        {iss.contestStatus && (
                          <span style={{ 
                            fontSize: '9px', fontWeight: 'bold', padding: '2px 6px', borderRadius: '4px',
                            background: isApproved ? 'rgba(16,185,129,0.1)' : isPending ? 'rgba(245,158,11,0.1)' : 'rgba(239,68,68,0.1)',
                            color: isApproved ? 'var(--color-success)' : isPending ? 'var(--color-warning)' : 'var(--color-danger)'
                          }}>
                            {isApproved ? 'Dismissed' : isPending ? 'Pending Review' : 'Upheld'}
                          </span>
                        )}
                      </div>

                      {/* Quote */}
                      {iss.quote && (
                        <div style={{ padding: '8px 10px', background: 'rgba(255,255,255,0.03)', borderLeft: `3px solid ${isApproved ? 'var(--color-success)' : 'var(--color-secondary)'}`, borderRadius: '0 4px 4px 0', fontSize: '11.5px', fontStyle: 'italic', color: 'var(--text-primary)', lineHeight: '1.4' }}>
                          "{iss.quote}"
                        </div>
                      )}

                      {/* Reason */}
                      <div style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                        <strong style={{ color: 'var(--text-muted)' }}>Reason:</strong> {iss.reason}
                      </div>

                      {/* Contested details if any */}
                      {iss.contestReason && (
                        <div style={{ padding: '8px', background: 'rgba(245, 158, 11, 0.04)', border: '1px solid rgba(245, 158, 11, 0.15)', borderRadius: '4px', fontSize: '11px' }}>
                          <strong style={{ color: 'var(--color-warning)' }}>Advisor Contest Reason:</strong> {iss.contestReason}
                        </div>
                      )}

                      {/* Leader notes if any */}
                      {iss.leaderNotes && (
                        <div style={{ padding: '8px', background: isApproved ? 'rgba(16, 185, 129, 0.04)' : 'rgba(239, 68, 68, 0.04)', border: `1px solid ${isApproved ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)'}`, borderRadius: '4px', fontSize: '11px' }}>
                          <strong style={{ color: isApproved ? 'var(--color-success)' : 'var(--color-danger)' }}>Leader Review Notes:</strong> {iss.leaderNotes}
                        </div>
                      )}

                      {/* Severity & Issue Type */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '6px', marginTop: '2px' }}>
                        <span style={{ fontSize: '11px', fontWeight: '500', color: 'var(--text-muted)' }}>{iss.issue}</span>
                        <span className={`badge badge-${iss.severity.toLowerCase()}`} style={{ fontSize: '8px' }}>{iss.severity}</span>
                      </div>

                      {/* ── Advisor: Contest Flag button ── */}
                      {userRole === 'Advisor' && !iss.contestStatus && contestingIdx !== i && (
                        <button
                          onClick={(e) => { e.stopPropagation(); setContestingIdx(i); setContestReason(''); }}
                          className="btn btn-secondary"
                          style={{ alignSelf: 'flex-end', fontSize: '10px', padding: '4px 10px', marginTop: '4px' }}
                        >
                          Contest Flag
                        </button>
                      )}

                      {/* ── Advisor: Contest reason form ── */}
                      {contestingIdx === i && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '6px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '8px' }}>
                          <label style={{ fontSize: '10px', color: 'var(--text-secondary)', fontWeight: '600' }}>Provide Contest Reason</label>
                          <textarea
                            value={contestReason}
                            onChange={(e) => setContestReason(e.target.value)}
                            onClick={(e) => e.stopPropagation()}
                            placeholder="Why is this flag unfair? Explain..."
                            style={{ width: '100%', background: '#0e1424', border: '1px solid var(--border-light)', borderRadius: '4px', color: '#fff', fontSize: '11px', padding: '6px', resize: 'vertical', minHeight: '56px', boxSizing: 'border-box' }}
                          />
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                            <button
                              onClick={(e) => { e.stopPropagation(); setContestingIdx(null); setContestReason(''); }}
                              className="btn btn-secondary"
                              style={{ fontSize: '10px', padding: '4px 10px' }}
                            >Cancel</button>
                            <button
                              onClick={(e) => { e.stopPropagation(); submitContest(i); }}
                              disabled={feedbackLoading || !contestReason.trim()}
                              className="btn btn-primary"
                              style={{ fontSize: '10px', padding: '4px 10px' }}
                            >
                              {feedbackLoading ? 'Submitting…' : 'Submit Contest'}
                            </button>
                          </div>
                        </div>
                      )}

                      {/* ── Leader/Director: Review Contest button ── */}
                      {userRole !== 'Advisor' && iss.contestStatus === 'pending' && reviewingIdx !== i && (
                        <button
                          onClick={(e) => { e.stopPropagation(); setReviewingIdx(i); setLeaderNotes(''); }}
                          className="btn btn-primary"
                          style={{ alignSelf: 'flex-end', fontSize: '10px', padding: '4px 10px', marginTop: '4px' }}
                        >
                          Review Contest
                        </button>
                      )}

                      {/* ── Leader/Director: Review form ── */}
                      {reviewingIdx === i && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '6px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '8px' }}>
                          <label style={{ fontSize: '10px', color: 'var(--text-secondary)', fontWeight: '600' }}>Leader Review Notes</label>
                          <textarea
                            value={leaderNotes}
                            onChange={(e) => setLeaderNotes(e.target.value)}
                            onClick={(e) => e.stopPropagation()}
                            placeholder="Add evaluation notes..."
                            style={{ width: '100%', background: '#0e1424', border: '1px solid var(--border-light)', borderRadius: '4px', color: '#fff', fontSize: '11px', padding: '6px', resize: 'vertical', minHeight: '56px', boxSizing: 'border-box' }}
                          />
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                            <button
                              onClick={(e) => { e.stopPropagation(); setReviewingIdx(null); setLeaderNotes(''); }}
                              className="btn btn-secondary"
                              style={{ fontSize: '10px', padding: '4px 10px' }}
                            >Cancel</button>
                            <button
                              onClick={(e) => { e.stopPropagation(); submitReview(i, 'reject'); }}
                              disabled={feedbackLoading}
                              style={{ fontSize: '10px', padding: '4px 10px', background: 'rgba(239, 68, 68, 0.12)', color: 'var(--color-danger)', border: '1px solid rgba(239, 68, 68, 0.25)', borderRadius: '4px', cursor: 'pointer' }}
                            >
                              Reject (Uphold)
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); submitReview(i, 'approve'); }}
                              disabled={feedbackLoading}
                              style={{ fontSize: '10px', padding: '4px 10px', background: 'rgba(16, 185, 129, 0.12)', color: 'var(--color-success)', border: '1px solid rgba(16, 185, 129, 0.25)', borderRadius: '4px', cursor: 'pointer' }}
                            >
                              Approve (Dismiss)
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '1rem 0', color: 'var(--color-success)' }}>
                <ShieldCheck size={28} style={{ marginBottom: '6px' }} />
                <p style={{ fontSize: '11px', fontWeight: '600' }}>No Guideline Breaches Detected</p>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Sound bar animation keyframes injected inline */}
      <style>{`
        @keyframes soundBar {
          from { transform: scaleY(0.4); opacity: 0.6; }
          to   { transform: scaleY(1.0); opacity: 1.0; }
        }
      `}</style>
    </div>
  );
}
