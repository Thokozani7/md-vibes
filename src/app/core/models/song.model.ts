export type SectionType =
  | 'Intro'
  | 'Verse'
  | 'Pre-Chorus'
  | 'Chorus'
  | 'Bridge'
  | 'Instrumental'
  | 'Tag'
  | 'Outro';

export interface Section {
  id: string;
  type: SectionType;
  label: string;
  prog: Array<string | number>;
  lyrics: string;
  repeat: number;
  bars: string;
  note: string;
  trans: Array<string | number>;
  key: string;
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  key: string;
  tempo: number;
  sections: Section[];
}
