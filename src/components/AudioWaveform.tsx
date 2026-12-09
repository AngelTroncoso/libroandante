import { useEffect, useRef } from "react";

interface AudioWaveformProps {
  listening: boolean;
  audio: HTMLAudioElement | null;
}

// Display actual microphone/output energy; an idle source remains flat.
export const AudioWaveform = ({ listening, audio }: AudioWaveformProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const drawing = canvas.getContext("2d");
    if (!drawing) return;
    let context: AudioContext | undefined;
    let stream: MediaStream | undefined;
    let analyser: AnalyserNode | undefined;
    let frame = 0;
    let cancelled = false;
    const setup = async () => {
      try {
        if (listening) {
          stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          if (cancelled) { stream.getTracks().forEach((track) => track.stop()); return; }
          context = new AudioContext();
          analyser = context.createAnalyser();
          context.createMediaStreamSource(stream).connect(analyser);
        } else if (audio) {
          context = new AudioContext();
          analyser = context.createAnalyser();
          const source = context.createMediaElementSource(audio);
          source.connect(analyser);
          analyser.connect(context.destination);
        }
        if (analyser) analyser.fftSize = 128;
        await context?.resume();
      } catch { /* Audio remains usable if visualization is unavailable. */ }
    };
    const color = `hsl(${getComputedStyle(canvas).getPropertyValue("--accent").trim()})`;
    const samples = new Uint8Array(64);
    const draw = () => {
      if (cancelled) return;
      canvas.width = Math.max(1, canvas.clientWidth) * 2;
      canvas.height = 96;
      drawing.clearRect(0, 0, canvas.width, canvas.height);
      analyser?.getByteFrequencyData(samples);
      drawing.fillStyle = color;
      const count = 40;
      const step = canvas.width / count;
      for (let i = 0; i < count; i++) {
        const height = Math.max(3, samples[i] / 255 * 76);
        drawing.fillRect(i * step, (canvas.height - height) / 2, Math.max(2, step - 5), height);
      }
      frame = requestAnimationFrame(draw);
    };
    void setup();
    draw();
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach((track) => track.stop());
      void context?.close();
    };
  }, [listening, audio]);
  return <canvas ref={canvasRef} className="audio-waveform" aria-hidden="true" />;
};
