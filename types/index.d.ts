export type Mood =
  | 'idle'
  | 'working'
  | 'done'
  | 'sleepy'
  | 'poked'
  | 'dizzy'
  | 'love'
  | 'laugh'
  | 'sad'
  | 'shocked'
  | 'proud'
  | 'dance'
  | 'bored'
  | 'scared'
  | 'celebrate'
  | 'excited'
  | 'angry'
  | 'curious'
export type Gaze = 'none' | 'left' | 'right' | 'up'
export type Pos = { from: number; to: number }

declare module 'claude-code' {
  interface PluginState {
    'pixel-buddy': { quip: string; mood: Mood; gaze: Gaze; pos: Pos; live: boolean }
  }
}
