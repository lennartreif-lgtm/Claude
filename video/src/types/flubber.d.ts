// flubber 0.4.2 bringt keine Typen mit; nur was wir nutzen
declare module 'flubber' {
  export function interpolate(from: string, to: string, opts?: {maxSegmentLength?: number; string?: boolean}): (t: number) => string;
}
