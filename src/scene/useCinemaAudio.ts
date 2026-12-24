import { useCallback, useEffect, useRef } from 'react';

/** Synthesizes gentle rain, muffled radio chords, phone ring, blowout thump, wet skid & arrival chord via Web Audio. */
export function useCinemaAudio(enabled: boolean) {
  const ctxRef = useRef<AudioContext | null>(null);
  const rainGainRef = useRef<GainNode | null>(null);

  const ensureContext = useCallback(() => {
    if (ctxRef.current) return ctxRef.current;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    const ctx = new AudioCtx();
    ctxRef.current = ctx;

    // Continuous filtered rain bed
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.04 * white) / 1.04;
      lastOut = data[i];
      data[i] *= 2.8;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1100;
    filter.Q.value = 0.6;

    const gain = ctx.createGain();
    gain.gain.value = 0;
    rainGainRef.current = gain;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();

    return ctx;
  }, []);

  useEffect(() => {
    if (!enabled) {
      if (rainGainRef.current && ctxRef.current) {
        rainGainRef.current.gain.setTargetAtTime(0, ctxRef.current.currentTime, 0.15);
      }
      return;
    }
    const ctx = ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    rainGainRef.current?.gain.setTargetAtTime(0.16, ctx.currentTime, 0.35);
  }, [enabled, ensureContext]);

  const playCue = useCallback(
    (chapterId: string) => {
      if (!enabled) return;
      const ctx = ensureContext();
      if (!ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime;

      if (rainGainRef.current) {
        const level =
          chapterId === 'tire-blowout' || chapterId === 'wet-slide'
            ? 0.28
            : chapterId === 'arrive-shop'
              ? 0.08
              : 0.16;
        rainGainRef.current.gain.setTargetAtTime(level, now, 0.3);
      }

      if (chapterId === 'rain-drive') {
        [196, 246.94, 293.66, 369.99].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const filter = ctx.createBiquadFilter();
          const g = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.value = freq;
          filter.type = 'lowpass';
          filter.frequency.value = 480;
          g.gain.setValueAtTime(0.0001, now + i * 0.05);
          g.gain.linearRampToValueAtTime(0.025, now + 0.45 + i * 0.05);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 3.5);
          osc.connect(filter);
          filter.connect(g);
          g.connect(ctx.destination);
          osc.start(now + i * 0.05);
          osc.stop(now + 3.6);
        });
      }

      if (chapterId === 'handsfree-call') {
        [0, 0.42].forEach((offset) => {
          [440, 480].forEach((freq) => {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = freq;
            g.gain.setValueAtTime(0.0001, now + offset);
            g.gain.linearRampToValueAtTime(0.038, now + offset + 0.03);
            g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.28);
            osc.connect(g);
            g.connect(ctx.destination);
            osc.start(now + offset);
            osc.stop(now + offset + 0.3);
          });
        });
        const chime = ctx.createOscillator();
        const cg = ctx.createGain();
        chime.type = 'sine';
        chime.frequency.setValueAtTime(660, now + 1.05);
        chime.frequency.exponentialRampToValueAtTime(880, now + 1.25);
        cg.gain.setValueAtTime(0.0001, now + 1.05);
        cg.gain.linearRampToValueAtTime(0.055, now + 1.08);
        cg.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);
        chime.connect(cg);
        cg.connect(ctx.destination);
        chime.start(now + 1.05);
        chime.stop(now + 1.5);
      }

      if (chapterId === 'tire-blowout') {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(145, now);
        osc.frequency.exponentialRampToValueAtTime(34, now + 0.5);
        g.gain.setValueAtTime(0.32, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.62);
      }

      if (chapterId === 'wet-slide') {
        const osc = ctx.createOscillator();
        const f = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.linearRampToValueAtTime(340, now + 1.4);
        f.type = 'bandpass';
        f.frequency.value = 1400;
        f.Q.value = 4;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.032, now + 0.15);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 1.55);
        osc.connect(f);
        f.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 1.6);
      }

      if (chapterId === 'arrive-shop') {
        [146.83, 220, 293.66, 369.99, 440].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const f = ctx.createBiquadFilter();
          const g = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.value = freq;
          f.type = 'lowpass';
          f.frequency.value = 720;
          g.gain.setValueAtTime(0.0001, now + i * 0.08);
          g.gain.linearRampToValueAtTime(0.04, now + 0.45 + i * 0.08);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 3.8);
          osc.connect(f);
          f.connect(g);
          g.connect(ctx.destination);
          osc.start(now + i * 0.08);
          osc.stop(now + 3.9);
        });
      }
    },
    [enabled, ensureContext],
  );

  useEffect(() => {
    return () => {
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
      }
    };
  }, []);

  return { playCue };
}
