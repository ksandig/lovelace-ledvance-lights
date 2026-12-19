// Analysis-only branch. Audio is routed separately, at the user's volume.
const N = 2048;
class MusicAnalysis extends AudioWorkletProcessor {
  constructor() {
    super();
    this.pcm = new Float64Array(N);
    this.real = new Float64Array(N);
    this.imag = new Float64Array(N);
    this.previous = new Float64Array(N / 2 + 1);
    this.window = Float64Array.from({ length: N }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / (N - 1)));
    this.norm = N * this.window.reduce((s, v) => s + v * v, 0);
    this.size = this.sequence = this.start = 0;
  }
  process(inputs) {
    const channels = inputs[0];
    if (!channels.length) return true;
    for (let i = 0; i < channels[0].length; i++) {
      let x = 0;
      for (const channel of channels) x += channel[i];
      this.pcm[this.size++] = Math.max(-1, Math.min(1, x / channels.length));
      if (this.size === N) {
        this.analyze();
        const next = Math.round(this.sequence * sampleRate / 20);
        this.pcm.copyWithin(0, next - this.start);
        this.size -= next - this.start;
        this.start = next;
      }
    }
    return true;
  }
  analyze() {
    const {real: re, imag: im, pcm} = this;
    let mean = 0, power = 0, peak = 0;
    for (let i = 0; i < N; i++) {
      mean += pcm[i]; power += pcm[i] ** 2; peak = Math.max(peak, Math.abs(pcm[i]));
    }
    im.fill(0);
    for (let i = 0, j = 0; i < N; i++) {
      re[j] = (pcm[i] - mean / N) * this.window[i];
      let bit = N >> 1;
      while (bit && (j & bit)) { j ^= bit; bit >>= 1; }
      j ^= bit;
    }
    for (let span = 2; span <= N; span *= 2) {
      for (let k = 0; k < span / 2; k++) {
        const a = -2 * Math.PI * k / span, c = Math.cos(a), s = Math.sin(a);
        for (let i = k; i < N; i += span) {
          const j = i + span / 2;
          const r = re[j] * c - im[j] * s, v = re[j] * s + im[j] * c;
          re[j] = re[i] - r; im[j] = im[i] - v; re[i] += r; im[i] += v;
        }
      }
    }
    const bands = [0,0,0,0,0,0], edges = [60,250,500,2000,6000,11026];
    let flux = 0, band = 0;
    for (let i = 0; i <= N / 2; i++) {
      const f = i * sampleRate / N, p = re[i] ** 2 + im[i] ** 2, mag = Math.sqrt(p);
      if (this.sequence) flux += Math.max(0, mag - this.previous[i]);
      this.previous[i] = mag;
      while (band < 6 && f >= edges[band]) band++;
      if (f >= 20 && band < 6) bands[band] += p * (i === N / 2 ? 1 : 2) / this.norm;
    }
    this.port.postMessage({sequence: ++this.sequence, audio_time: (this.start + N) / sampleRate,
      rms: Math.sqrt(power / N), peak, flux: flux * 2 / (N - 1), bands, clock: currentTime});
  }
}
registerProcessor("ledvance-analysis", MusicAnalysis);
