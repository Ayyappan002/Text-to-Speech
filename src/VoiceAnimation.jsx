import "./App.css";

export default function VoiceAnimation({ speaking }) {
  return (
    <div className={`mic ${speaking ? "active" : ""}`}>
      <div className="wave"></div>
      <div className="wave"></div>
      <div className="wave"></div>
    </div>
  );
}