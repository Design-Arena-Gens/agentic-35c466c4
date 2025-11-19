"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

const TEXT = "I ate the food quickly.";

export default function Page() {
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voices, setVoices] = useState([]);
  const [selectedVoiceIndex, setSelectedVoiceIndex] = useState(null);

  useEffect(() => {
    const hasAPI = typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
    setSupported(hasAPI);
    if (!hasAPI) return;

    const loadVoices = () => {
      const v = window.speechSynthesis.getVoices();
      setVoices(v);
      // Prefer an English, natural-sounding voice if available
      const preferred = v.findIndex(voice => /en(-|_|\b)/i.test(voice.lang) && /google|natural|neural|enhanced|siri|microsoft/i.test(voice.name));
      const fallback = v.findIndex(voice => /en(-|_|\b)/i.test(voice.lang));
      setSelectedVoiceIndex(preferred >= 0 ? preferred : (fallback >= 0 ? fallback : (v.length ? 0 : null)));
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      if (window && window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, []);

  const speak = useCallback(() => {
    if (!supported) return;
    if (speaking && window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
    }
    const utterance = new SpeechSynthesisUtterance(TEXT);
    if (selectedVoiceIndex != null && voices[selectedVoiceIndex]) {
      utterance.voice = voices[selectedVoiceIndex];
    }
    utterance.rate = 1.0; // natural pace
    utterance.pitch = 1.0; // neutral pitch
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }, [supported, speaking, selectedVoiceIndex, voices]);

  const stop = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, [supported]);

  const ui = useMemo(() => ({
    container: {
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "linear-gradient(120deg, #0f172a, #111827)",
      color: "#e5e7eb",
      padding: "24px"
    },
    card: {
      width: "100%",
      maxWidth: "700px",
      background: "#111827",
      border: "1px solid #1f2937",
      borderRadius: "16px",
      boxShadow: "0 10px 30px rgba(0,0,0,0.35)",
      padding: "24px"
    },
    title: { fontSize: "20px", fontWeight: 600, marginBottom: 8, color: "#93c5fd" },
    text: {
      fontSize: "32px",
      lineHeight: 1.3,
      fontWeight: 700,
      background: "linear-gradient(90deg, #f59e0b, #f97316, #ef4444)",
      WebkitBackgroundClip: "text",
      backgroundClip: "text",
      color: "transparent",
      marginBottom: 20
    },
    controls: { display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" },
    button: {
      padding: "10px 16px",
      borderRadius: 10,
      border: "1px solid #374151",
      background: "#1f2937",
      color: "#e5e7eb",
      cursor: "pointer",
      fontWeight: 600
    },
    select: {
      padding: "10px 12px",
      borderRadius: 10,
      border: "1px solid #374151",
      background: "#0b1220",
      color: "#e5e7eb",
      minWidth: 200
    },
    hint: { marginTop: 16, fontSize: 13, color: "#9ca3af" }
  }), []);

  return (
    <main style={ui.container}>
      <div style={ui.card}>
        <div style={ui.title}>Text</div>
        <div style={ui.text}>{TEXT}</div>

        <div style={ui.controls}>
          <button style={ui.button} onClick={speak} disabled={!supported}>
            {speaking ? "Replay" : "Play"}
          </button>
          <button style={ui.button} onClick={stop} disabled={!supported || !speaking}>
            Stop
          </button>
          <select
            style={ui.select}
            value={selectedVoiceIndex ?? ""}
            onChange={(e) => setSelectedVoiceIndex(Number(e.target.value))}
            disabled={!supported || voices.length === 0}
            aria-label="Voice"
          >
            {voices.length === 0 ? (
              <option value="">Loading voices?</option>
            ) : (
              voices.map((v, i) => (
                <option key={v.name + i} value={i}>
                  {v.name} ({v.lang})
                </option>
              ))
            )}
          </select>
        </div>

        {!supported && (
          <div style={ui.hint}>
            Your browser does not support the Web Speech API. Try Chrome, Edge, or Safari.
          </div>
        )}
        {supported && (
          <div style={ui.hint}>
            Uses your browser's built-in natural voices. Quality varies by platform.
          </div>
        )}
      </div>
    </main>
  );
}
