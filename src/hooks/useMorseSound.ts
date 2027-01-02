import { useCallback, useEffect, useRef, useState } from 'react';
import { toneTimeline } from '../utils/morse';

const PITCH_HZ = 600;
const VOLUME = 0.25;
/** 音量漸變的秒數；直接開關會有爆音 */
const RAMP = 0.005;

interface Sound {
  context: AudioContext;
  gain: GainNode;
}

function createSound(): Sound | null {
  if (typeof AudioContext === 'undefined') return null;
  try {
    const context = new AudioContext();
    const gain = context.createGain();
    gain.gain.value = 0;
    const oscillator = context.createOscillator();
    oscillator.frequency.value = PITCH_HZ;
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    return { context, gain };
  } catch {
    return null;
  }
}

/** 摩斯電碼的聲音與燈號；瀏覽器不能發聲時，燈號照常運作 */
export function useMorseSound() {
  const sound = useRef<Sound | null>(null);
  const timers = useRef<number[]>([]);
  const [lit, setLit] = useState(false);
  const [playing, setPlaying] = useState(false);

  /** 瀏覽器只允許在使用者操作之後發聲，所以第一次按下時才建立 */
  const ready = useCallback(() => {
    sound.current ??= createSound();
    const current = sound.current;
    if (current?.context.state === 'suspended') void current.context.resume().catch(() => {});
    return current;
  }, []);

  const clear = useCallback(() => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    const current = sound.current;
    if (!current) return;
    const now = current.context.currentTime;
    current.gain.gain.cancelScheduledValues(now);
    current.gain.gain.setTargetAtTime(0, now, RAMP);
  }, []);

  const stop = useCallback(() => {
    clear();
    setLit(false);
    setPlaying(false);
  }, [clear]);

  const play = useCallback(
    (text: string, wpm: number) => {
      const current = ready();
      stop();
      setPlaying(true);
      const { tones, total } = toneTimeline(text, wpm);
      const lead = 80;
      for (const { start, duration } of tones) {
        if (current) {
          const from = current.context.currentTime + (lead + start) / 1000;
          const to = from + duration / 1000;
          current.gain.gain.setTargetAtTime(VOLUME, from, RAMP);
          current.gain.gain.setTargetAtTime(0, to, RAMP);
        }
        timers.current.push(
          window.setTimeout(() => setLit(true), lead + start),
          window.setTimeout(() => setLit(false), lead + start + duration),
        );
      }
      timers.current.push(window.setTimeout(() => setPlaying(false), lead + total));
    },
    [ready, stop],
  );

  /** 按住電鍵時持續發聲 */
  const hold = useCallback(
    (on: boolean) => {
      const current = ready();
      if (on) stop();
      setLit(on);
      if (!current) return;
      current.gain.gain.setTargetAtTime(on ? VOLUME : 0, current.context.currentTime, RAMP);
    },
    [ready, stop],
  );

  useEffect(
    () => () => {
      clear();
      void sound.current?.context.close().catch(() => {});
      sound.current = null;
    },
    [clear],
  );

  return { lit, playing, play, stop, hold };
}
