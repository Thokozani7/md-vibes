import { SectionType } from '../models/song.model';

export interface AiHymnResult {
  title: string;
  artist: string;
  meta: string;
  key: string;
}

export interface AiGeneratedSection {
  type: SectionType;
  label: string;
  prog: Array<string | number>;
  lyrics: string;
  repeat?: number;
  bars?: string;
  note?: string;
  trans?: Array<string | number>;
  key?: string;
}

const HYMNS: AiHymnResult[] = [
  { title: 'Be Thou My Vision', artist: 'Traditional Irish · Eleanor Hull', meta: 'hymn · 6/8', key: 'D' },
  { title: 'Great Is Thy Faithfulness', artist: 'Thomas Chisholm', meta: 'hymn · 3/4', key: 'Bb' },
  { title: 'Crown Him With Many Crowns', artist: 'Matthew Bridges', meta: 'hymn · 4/4', key: 'D' }
];

const TEMPLATES: Record<string, AiGeneratedSection[]> = {
  'Be Thou My Vision': [
    { type: 'Verse', label: 'Verse 1', prog: [1, 4, 5, 1], lyrics: 'Be thou my vision, O Lord of my heart\nNaught be all else to me, save that thou art\nThou my best thought, by day or by night\nWaking or sleeping, thy presence my light' },
    { type: 'Verse', label: 'Verse 2', prog: [1, 4, 5, 1], lyrics: 'Be thou my wisdom, and thou my true word\nI ever with thee, and thou with me, Lord' }
  ],
  'Great Is Thy Faithfulness': [
    { type: 'Verse', label: 'Verse 1', prog: [1, 4, 1, 5], lyrics: 'Great is thy faithfulness, O God my Father\nThere is no shadow of turning with thee' },
    { type: 'Chorus', label: 'Chorus', prog: [1, 4, 1, 5, 1], lyrics: 'Great is thy faithfulness! Great is thy faithfulness!\nMorning by morning new mercies I see' }
  ],
  'Crown Him With Many Crowns': [
    { type: 'Verse', label: 'Verse 1', prog: [1, 5, 6, 4, 1], lyrics: 'Crown him with many crowns, the Lamb upon his throne\nHark! how the heavenly anthem drowns all music but its own' }
  ]
};

export function aiResults(query: string): AiHymnResult[] {
  const q = query.toLowerCase();
  return HYMNS.filter((r) => !q || r.title.toLowerCase().includes(q));
}

export function aiTemplateFor(title: string): AiGeneratedSection[] | undefined {
  return TEMPLATES[title];
}

/** Naive structure detection: splits pasted lyrics on blank lines, guesses verse vs. chorus. */
export function detectStructure(text: string): AiGeneratedSection[] {
  const blocks = text.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  if (!blocks.length) {
    return [{ type: 'Verse', label: 'Verse 1', prog: [1, 4, 1, 5], lyrics: text || '', repeat: 0, bars: '', note: '', trans: [], key: '' }];
  }
  let vc = 0;
  return blocks.map((b) => {
    const isChorus = blocks.filter((x) => x === b).length > 1 || /chorus|refrain/i.test(b);
    const type: SectionType = isChorus ? 'Chorus' : 'Verse';
    const label = isChorus ? 'Chorus' : `Verse ${++vc}`;
    const repeat = blocks.filter((x) => x === b).length >= 2 ? 2 : 0;
    return {
      type, label,
      prog: isChorus ? [1, 4, 1, 5, 1] : [1, 4, 1, 5],
      lyrics: b,
      repeat,
      bars: '',
      note: repeat ? 'Repeat with building dynamics.' : '',
      trans: [],
      key: ''
    };
  });
}
