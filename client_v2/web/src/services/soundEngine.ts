const MAX_ACTIVE_VOICES = 8;
const SFX_COOLDOWN_MS = 80;

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private activeVoices = 0;
  private readonly lastPlayedAt = new Map<string, number>();

  private canPlay(tag: string): boolean {
    if (this.activeVoices >= MAX_ACTIVE_VOICES) return false;
    const now = performance.now();
    const prev = this.lastPlayedAt.get(tag) ?? 0;
    if (now - prev < SFX_COOLDOWN_MS) return false;
    this.lastPlayedAt.set(tag, now);
    return true;
  }

  private trackVoice(osc: OscillatorNode): void {
    this.activeVoices++;
    osc.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
    };
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public playRoar(callType = 1, growth = 0.8, volume = 1.0): void {
    if (volume <= 0.02 || !this.canPlay("roar")) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const sizePitch = Math.max(0.65, 1.45 - growth * 0.55);
    const peakGain = Math.max(0.01, Math.min(0.2, 0.18 * volume));

    if (callType === 2) {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(210 * sizePitch, now);
      osc.frequency.exponentialRampToValueAtTime(320 * sizePitch, now + 0.25);
      osc.frequency.exponentialRampToValueAtTime(190 * sizePitch, now + 0.55);
    } else if (callType === 3) {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(115 * sizePitch, now);
      osc.frequency.exponentialRampToValueAtTime(48 * sizePitch, now + 0.75);
    } else if (callType === 4) {
      osc.type = "sine";
      osc.frequency.setValueAtTime(420 * sizePitch, now);
      osc.frequency.exponentialRampToValueAtTime(260 * sizePitch, now + 0.45);
    } else {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(155 * sizePitch, now);
      osc.frequency.exponentialRampToValueAtTime(62 * sizePitch, now + 0.9);
    }

    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
    osc.connect(gain);
    gain.connect(ctx.destination);
    this.trackVoice(osc);
    osc.start(now);
    osc.stop(now + 1.05);
  }

  public playBite(): void {
    if (!this.canPlay("bite")) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.14);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    this.trackVoice(osc);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  public playSpecial(): void {
    if (!this.canPlay("special")) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.34);
    gain.gain.setValueAtTime(0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(gain);
    gain.connect(ctx.destination);
    this.trackVoice(osc);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  public playScent(): void {
    if (!this.canPlay("scent")) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.35);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    osc.connect(gain);
    gain.connect(ctx.destination);
    this.trackVoice(osc);
    osc.start(now);
    osc.stop(now + 0.42);
  }

  public playRest(entering: boolean): void {
    if (!this.canPlay("rest")) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(entering ? 240 : 180, now);
    osc.frequency.exponentialRampToValueAtTime(
      entering ? 120 : 300,
      now + 0.25,
    );
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    this.trackVoice(osc);
    osc.start(now);
    osc.stop(now + 0.3);
  }
}

export const soundEngine = new SoundEngine();
