"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Volume2,
  VolumeX,
  Sparkles,
  MessageCircle,
  Send,
  X,
  Languages,
} from "lucide-react";

interface NammaMascotProps {
  latestMessage: string;
  isDark: boolean;
  userName?: string | null;
  redZoneCount?: number;
  gridContext?: string;
}

interface ChatTurn {
  role: "user" | "assistant";
  text: string;
}

type VoiceGender = "boy" | "girl";

function inferVoiceGender(name?: string | null): VoiceGender {
  if (!name) return "boy";
  return /(kavitha|megha|ananya|priya|divya|sneha|shruthi|pooja|lakshmi|nandini|aishwarya|sarah|jeevitha|rohini|rani|maya|tara|riya)/i.test(
    name
  )
    ? "girl"
    : "boy";
}

const KANNADA_PHRASES = [
  "ನಮಸ್ಕಾರ ಬೆಂಗಳೂರು! ಹೊಸ ಸಮಸ್ಯೆ ಇದೆಯೇ? ಬೇಗ ಸರಿಪಡಿಸುತ್ತೇವೆ.",
  "ರೆಡ್ ಝೋನ್ ಮಾಹಿತಿ ಮತ್ತು ಪ್ರಗತಿ ವಿವರ ಇಲ್ಲೇ ಲಭ್ಯವಿದೆ.",
  "ನಿಮ್ಮ ದೂರು ದಾಖಲಾದರೆ ಕ್ಷೇತ್ರ ತಂಡಕ್ಕೆ ತಕ್ಷಣ ಮಾಹಿತಿ ಹೋಗುತ್ತದೆ.",
];

export default function NammaMascot({
  latestMessage,
  isDark,
  userName,
  redZoneCount = 0,
  gridContext = "",
}: NammaMascotProps) {
  const [speaking, setSpeaking] = useState(false);
  const [openBubble, setOpenBubble] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [blinking, setBlinking] = useState(false);
  const [kannadaMode, setKannadaMode] = useState(false);
  const [knIdx, setKnIdx] = useState(0);
  const [voiceGender, setVoiceGender] = useState<VoiceGender>(() =>
    inferVoiceGender(userName)
  );
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<ChatTurn[]>([
    {
      role: "assistant",
      text: "Namaskara! I am Agnes AI. Ask me about Bengaluru civic reports, Red Zones, or repair ETAs.",
    },
  ]);

  useEffect(() => {
    if (userName) {
      setVoiceGender(inferVoiceGender(userName));
    }
  }, [userName]);

  useEffect(() => {
    const blink = setInterval(() => {
      setBlinking(true);
      setTimeout(() => setBlinking(false), 140);
    }, 3200);
    return () => clearInterval(blink);
  }, []);

  function speakLine(text: string, useKannada: boolean, gender: VoiceGender) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();

    if (useKannada) {
      const knVoice = voices.find((v) => /kn/i.test(v.lang));
      if (knVoice) {
        utter.voice = knVoice;
        utter.lang = "kn-IN";
      } else {
        const inVoice = voices.find((v) => /en-IN|hi-IN/i.test(v.lang));
        if (inVoice) utter.voice = inVoice;
        utter.lang = "kn-IN";
      }
      utter.rate = 0.92;
      utter.pitch = gender === "girl" ? 1.12 : 0.98;
    } else if (gender === "girl") {
      const girlVoice =
        voices.find((v) =>
          /female|samantha|aria|jenny|victoria|google.*female/i.test(v.name)
        ) ||
        voices.find((v) => /en/i.test(v.lang)) ||
        voices[0];
      if (girlVoice) utter.voice = girlVoice;
      utter.rate = 0.98;
      utter.pitch = 1.14;
    } else {
      const boyVoice =
        voices.find((v) =>
          /male|daniel|rishi|alex|google.*male/i.test(v.name)
        ) ||
        voices.find((v) => /en/i.test(v.lang)) ||
        voices[0];
      if (boyVoice) utter.voice = boyVoice;
      utter.rate = 0.96;
      utter.pitch = 0.96;
    }

    setSpeaking(true);
    setOpenBubble(true);
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utter);
  }

  async function handleSendChat(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || sending) return;

    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setInput("");
    setSending(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          context: gridContext,
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text:
            data.reply ||
            "Agnes AI is ready to help with Bengaluru ward reports and ETAs.",
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Could not reach Agnes AI right now. Please try again.",
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  const surfaceBg = isDark ? "#070e1d" : "#ffffff";
  const primaryText = isDark ? "#f8fafc" : "#0f172a";
  const secondaryText = isDark ? "#cbd5e1" : "#334155";
  const lineBorder = isDark ? "rgba(255,255,255,0.16)" : "#cbd5e1";
  const activeText = kannadaMode
    ? KANNADA_PHRASES[knIdx % KANNADA_PHRASES.length]
    : latestMessage;

  return (
    <div className="fixed bottom-12 right-5 z-[9980] flex items-end gap-3">
      {/* Chat with Agnes AI Window (Mascot Icon Top-Left, Adapts to Light & Dark Mode) */}
      <AnimatePresence>
        {chatOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            style={{
              backgroundColor: surfaceBg,
              color: primaryText,
              borderColor: lineBorder,
            }}
            className="w-[320px] sm:w-[340px] rounded-2xl border shadow-2xl overflow-hidden flex flex-col"
          >
            <div
              style={{ borderColor: lineBorder }}
              className="px-3.5 py-2.5 border-b flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600 p-[1.5px] shrink-0">
                  <div
                    style={{
                      backgroundColor: isDark ? "#050c1a" : "#eff6ff",
                    }}
                    className="h-full w-full rounded-[10px] flex flex-col items-center justify-center"
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        style={{
                          backgroundColor: isDark ? "#7dd3fc" : "#1d4ed8",
                        }}
                        className="h-1.5 w-1.5 rounded-full block"
                      />
                      <span
                        style={{
                          backgroundColor: isDark ? "#7dd3fc" : "#1d4ed8",
                        }}
                        className="h-1.5 w-1.5 rounded-full block"
                      />
                    </div>
                    <div
                      style={{
                        borderColor: isDark ? "#7dd3fc" : "#1d4ed8",
                      }}
                      className="mt-1 w-2.5 h-1 border-b-2 rounded-b-full"
                    />
                  </div>
                </div>
                <div className="leading-tight min-w-0">
                  <div
                    style={{ color: primaryText }}
                    className="text-xs font-extrabold truncate"
                  >
                    Chat with Agnes AI
                  </div>
                  <div
                    style={{ color: secondaryText }}
                    className="text-[10px] font-medium truncate"
                  >
                    gpt-5-nano Assistant
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setChatOpen(false)}
                aria-label="Close Agnes AI chat"
                style={{ color: secondaryText }}
                className="p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 space-y-2 max-h-60 overflow-y-auto text-xs">
              {messages.map((m, i) => (
                <div
                  key={i}
                  style={{
                    backgroundColor:
                      m.role === "user"
                        ? "#2563eb"
                        : isDark
                        ? "#0f172a"
                        : "#f1f5f9",
                    color: m.role === "user" ? "#ffffff" : primaryText,
                  }}
                  className={`rounded-xl px-3 py-2 leading-relaxed ${
                    m.role === "user" ? "ml-7 font-medium" : "mr-5"
                  }`}
                >
                  {m.text}
                </div>
              ))}
              {sending && (
                <div
                  style={{ color: secondaryText }}
                  className="text-[11px] px-1"
                >
                  Agnes AI is responding...
                </div>
              )}
            </div>

            <form
              onSubmit={handleSendChat}
              style={{ borderColor: lineBorder }}
              className="p-2.5 border-t flex items-center gap-1.5"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Agnes AI..."
                style={{
                  backgroundColor: isDark ? "#040812" : "#f8fafc",
                  color: primaryText,
                  borderColor: lineBorder,
                }}
                className="flex-1 rounded-xl px-3 py-1.5 text-xs border outline-none"
              />
              <button
                type="submit"
                disabled={sending}
                aria-label="Send message"
                className="h-8 w-8 rounded-xl bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mascot Status Bubble */}
      <AnimatePresence>
        {openBubble && !chatOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            style={{
              backgroundColor: surfaceBg,
              color: primaryText,
              borderColor: lineBorder,
            }}
            className="w-[285px] rounded-2xl p-3.5 border shadow-2xl text-xs space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span
                style={{ color: isDark ? "#38bdf8" : "#1d4ed8" }}
                className="font-bold flex items-center gap-1"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Namma Bot ({voiceGender === "girl" ? "Girl" : "Boy"})
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    const nextKn = !kannadaMode;
                    setKannadaMode(nextKn);
                    if (nextKn) {
                      speakLine(
                        KANNADA_PHRASES[knIdx % KANNADA_PHRASES.length],
                        true,
                        voiceGender
                      );
                    }
                  }}
                  style={{
                    backgroundColor: kannadaMode
                      ? "#2563eb"
                      : isDark
                      ? "#0f172a"
                      : "#e2e8f0",
                    color: kannadaMode ? "#ffffff" : primaryText,
                  }}
                  className="px-2 py-0.5 rounded-md text-[10px] font-bold inline-flex items-center gap-1"
                >
                  <Languages className="w-3 h-3" />
                  Kannada
                </button>
                <button
                  type="button"
                  onClick={() => setOpenBubble(false)}
                  style={{ color: secondaryText }}
                  className="text-xs font-bold px-1"
                >
                  ✕
                </button>
              </div>
            </div>

            <p
              style={{ color: primaryText }}
              className="leading-relaxed font-medium"
            >
              {activeText}
            </p>

            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => speakLine(activeText, kannadaMode, voiceGender)}
                className="flex-1 py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold flex items-center justify-center gap-1.5 transition"
              >
                {speaking ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5 animate-pulse" />
                    Stop
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5" />
                    Speak
                  </>
                )}
              </button>
              {kannadaMode && (
                <button
                  type="button"
                  onClick={() => {
                    const next = knIdx + 1;
                    setKnIdx(next);
                    speakLine(
                      KANNADA_PHRASES[next % KANNADA_PHRASES.length],
                      true,
                      voiceGender
                    );
                  }}
                  style={{
                    backgroundColor: isDark ? "#0f172a" : "#e2e8f0",
                    color: primaryText,
                  }}
                  className="py-2 px-2.5 rounded-xl text-[11px] font-bold"
                >
                  Next
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cute Little Rounded Bot (Adapts to Light & Dark Theme) */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.06, y: -2 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => {
          setChatOpen(false);
          setOpenBubble((v) => !v);
          speakLine(activeText, kannadaMode, voiceGender);
        }}
        title="Tap Namma Bot for voice updates"
        style={{
          borderColor: isDark
            ? "rgba(56, 189, 248, 0.55)"
            : "#2563eb",
        }}
        className="relative h-16 w-16 rounded-[22px] bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600 p-[2px] shadow-xl shadow-blue-500/25 flex items-center justify-center shrink-0"
      >
        <div
          style={{
            backgroundColor: isDark ? "#050c1a" : "#ffffff",
          }}
          className="h-full w-full rounded-[20px] flex flex-col items-center justify-center relative overflow-hidden"
        >
          <span
            style={{
              backgroundColor: isDark ? "#38bdf8" : "#2563eb",
            }}
            className="h-1.5 w-1.5 rounded-full animate-pulse mb-1"
          />
          <div className="flex items-center gap-2.5">
            <motion.span
              animate={{ scaleY: blinking ? 0.12 : 1 }}
              transition={{ duration: 0.12 }}
              style={{
                backgroundColor: isDark ? "#7dd3fc" : "#1d4ed8",
              }}
              className="h-2.5 w-2.5 rounded-full block"
            />
            <motion.span
              animate={{ scaleY: blinking ? 0.12 : 1 }}
              transition={{ duration: 0.12 }}
              style={{
                backgroundColor: isDark ? "#7dd3fc" : "#1d4ed8",
              }}
              className="h-2.5 w-2.5 rounded-full block"
            />
          </div>
          <div className="mt-1.5 h-2 flex items-center justify-center">
            {speaking ? (
              <motion.div
                animate={{
                  height: [3, 8, 3, 7, 3],
                  width: [10, 13, 9, 12, 10],
                }}
                transition={{ repeat: Infinity, duration: 0.28 }}
                className="rounded-full bg-emerald-500"
              />
            ) : redZoneCount > 0 ? (
              <div className="w-3.5 h-1 rounded-full bg-rose-500" />
            ) : (
              <div
                style={{
                  borderColor: isDark ? "#7dd3fc" : "#1d4ed8",
                }}
                className="w-3.5 h-1.5 border-b-2 rounded-b-full"
              />
            )}
          </div>
        </div>
      </motion.button>

      {/* Small Chat Button Next to Mascot -> Opens Chat with Agnes AI */}
      <button
        type="button"
        onClick={() => {
          setOpenBubble(false);
          setChatOpen((v) => !v);
        }}
        aria-label="Chat with Agnes AI"
        title="Chat with Agnes AI (gpt-5-nano)"
        className="h-8 w-8 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center shadow-md shrink-0 transition"
      >
        <MessageCircle className="w-4 h-4" />
      </button>
    </div>
  );
}
