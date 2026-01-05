"use client";

import { useState, useRef } from "react";

export function useSpeechToText(lang: string = "en-US") {
  const [isRecording, setIsRecording] = useState(false);
  const [latestTranscript, setLatestTranscript] = useState("");
  const [fullTranscript, setFullTranscript] = useState("");
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const startRecording = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = lang;
    recognition.interimResults = false;
    recognition.continuous = true;

    recognition.onstart = () => {
      console.log("Voice recognition started");
      setIsRecording(true);
    };
    recognition.onend = () => {
      console.log("Voice recognition ended");
      setIsRecording(false);
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      console.log("Voice recognition result:", event);

      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      setLatestTranscript(transcript);
      setFullTranscript((prev) => (prev + " " + transcript).trim());
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const stopRecording = () => {
    recognitionRef.current?.stop();
  };

  const resetTranscript = () => {
    setLatestTranscript("");
    setFullTranscript("");
  };

  return {
    latestTranscript,
    fullTranscript,
    isRecording,
    startRecording,
    stopRecording,
    resetTranscript,
  };
}
