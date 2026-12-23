// Text-to-speech helper. Uses the browser speech engine when the device has one.
// On devices without it, canSpeak() is false and buttons stay hidden.

function speechSynth(): SpeechSynthesis | null {
  if (typeof globalThis === 'undefined') return null;
  return (globalThis as { speechSynthesis?: SpeechSynthesis }).speechSynthesis ?? null;
}

/** True when this device has a text-to-speech engine (web browsers on web). */
export function canSpeak(): boolean {
  return Boolean(speechSynth()) && typeof SpeechSynthesisUtterance !== 'undefined';
}

function voiceLanguage(language: string): string {
  return language === 'bn' ? 'bn-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
}

/** Starts reading text aloud. Returns false when no engine is available. */
export function speakText(text: string, language: string, onDone?: () => void): boolean {
  const synth = speechSynth();
  if (!synth || typeof SpeechSynthesisUtterance === 'undefined' || !text.trim()) return false;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = voiceLanguage(language);
  if (onDone) {
    utterance.onend = () => onDone();
    utterance.onerror = () => onDone();
  }
  synth.speak(utterance);
  return true;
}

export function stopSpeaking(): void {
  const synth = speechSynth();
  if (synth) synth.cancel();
}
