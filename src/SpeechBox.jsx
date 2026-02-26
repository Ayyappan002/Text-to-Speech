import { useEffect, useState } from "react";
import VoiceAnimation from "./VoiceAnimation";
import "./App.css";

export default function SpeechBox() {
  const [text, setText] = useState("");
  const [voices, setVoices] = useState([]);
  const [filteredVoices, setFilteredVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [speaking, setSpeaking] = useState(false);
  const [language, setLanguage] = useState("en");
  const [darkMode, setDarkMode] = useState(true);

  useEffect(() => {
    const loadVoices = () => {
      const allVoices = window.speechSynthesis.getVoices();
      setVoices(allVoices);
      filterVoices(language, allVoices);
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }, []);

  const filterVoices = (lang, voiceList = voices) => {
    const filtered = voiceList.filter(v => v.lang.toLowerCase().startsWith(lang));
    setFilteredVoices(filtered);
    setSelectedVoice(filtered[0]);
  };

  const handleLanguageChange = (e) => {
    const lang = e.target.value;
    setLanguage(lang);
    filterVoices(lang);
  };

  const speak = () => {
    if (!text) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = selectedVoice;

    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const stop = () => {
    window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  /* Download Speech as WAV using SpeechSynthesis + MediaRecorder */
  const downloadAudio = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream);
    const chunks = [];

    recorder.ondataavailable = e => chunks.push(e.data);
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: "audio/wav" });
      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = "speech.wav";
      a.click();
    };

    recorder.start();
    speak();

    setTimeout(() => recorder.stop(), 3000);
  };

  return (
    <div className={`container ${darkMode ? "dark" : "light"}`}>
      <h1>Text → Speech</h1>

      <button className="toggle" onClick={() => setDarkMode(!darkMode)}>
        {darkMode ? "☀ Light" : "🌙 Dark"}
      </button>

      <VoiceAnimation speaking={speaking} />

      <textarea
        placeholder="Type text here..."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      <select onChange={handleLanguageChange}>
        <option value="en">English</option>
        <option value="ta">Tamil</option>
      </select>

      <select onChange={(e) => setSelectedVoice(filteredVoices[e.target.value])}>
        {filteredVoices.map((voice, index) => (
          <option key={index} value={index}>{voice.name}</option>
        ))}
      </select>

      <div className="buttons">
        <button onClick={speak}>Speak</button>
        <button onClick={stop}>Stop</button>
        <button onClick={downloadAudio}>Download</button>
      </div>
    </div>
  );
}