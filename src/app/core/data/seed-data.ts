import { Section, SectionType, Song } from '../models/song.model';
import { SetList } from '../models/set.model';

type SeedSection = Omit<Section, 'id'>;

function mk(
  id: string,
  title: string,
  artist: string,
  key: string,
  tempo: number,
  sections: Array<Partial<SeedSection> & Pick<SeedSection, 'type' | 'label' | 'prog' | 'lyrics'>>
): Song {
  return {
    id,
    title,
    artist,
    key,
    tempo,
    sections: sections.map((s, i) => ({
      id: `${id}-${i}`,
      repeat: 0,
      bars: '',
      note: '',
      trans: [],
      key: '',
      ...s
    }))
  };
}

const sec = (type: SectionType, label: string, prog: Array<string | number>, lyrics: string) =>
  ({ type, label, prog, lyrics });

export function createSeedSongs(): Song[] {
  return [
    mk('hos', 'Hosanna', 'Kirk Franklin', 'Ab', 132, [
      { ...sec('Intro', 'Intro', ['1', '5/7', '6m', '4'], ''), bars: '4 bars', note: 'Band hits on the top — Kirk ad-libs the count-in. The 1–5/7–6m–4 loop runs under most of the song.' },
      { ...sec('Verse', 'Verse 1', ['1', '5/7', '6m', '4'], 'The angels bow down at the thought of You\nThe darkness gives way to the light for You\nThe price that You paid gives us life brand new\nHosanna forever we worship You\nHosanna forever we worship You'), note: 'Leader out front, rhythm section pulls back — builds on the repeat.', repeat: 2 },
      { ...sec('Verse', 'Verse 2', ['1', '5/7', '6m', '4'], 'For You are the joy that my soul longs for\nThe Lamb that was slain for my sins\nAnd the One I adore\nKing of kings, ruler of everything\nHosanna forever we worship You\nHosanna forever we worship You'), note: 'Same feel — add bass movement, organ underneath.', repeat: 2 },
      { ...sec('Bridge', 'Bridge', ['4', '5', '6m', '5/7'], 'For Your patience and kindness\nAnd favor and mercy\nAnd honor and glory\nBecause You are worthy\nWe can’t live without You\nWe can’t breathe without You\nWe can’t sing without You\nHosanna, hosanna'), note: 'Build — harmonies stack, drums drive into it.', trans: ['2m7', '5'] },
      { ...sec('Verse', 'Verse 3', ['1', '5/7', '6m', '4'], 'No greater love in this world but You\nNo one can compare to the things You do\nWherever You go I will follow You\nHosanna forever we worship You\nHosanna forever we worship You'), note: 'Back to the loop — full band, congregation in.' },
      { ...sec('Verse', 'Verse 4', ['1', '5/7', '6m', '4'], 'Someday every tongue shall confess Your name\nThis house made of clay soon shall pass away\nWhatever the test You will bring us through\nHosanna forever we worship You'), note: 'Tag the final line and repeat it, lifting each pass.', repeat: 4 },
      { ...sec('Chorus', 'Vamp', ['1', '5/7', '6m', '4'], 'Hosanna forever\nHosanna forever and ever and ever\nHosanna\nWe praise You'), note: 'As led by the worship leader — build dynamically, congregation carries it.', repeat: 4 },
      { ...sec('Chorus', 'Vamp (lift)', ['1', '5/7', '6m', '4'], 'Hosanna forever\nHosanna forever and ever and ever\nHosanna forever'), note: 'Half-step lift for the final push — everyone in.', repeat: 4, key: 'A' },
      { ...sec('Outro', 'Outro (ad-lib)', ['1', '5/7', '6m', '4'], 'Hosanna, we love You\nHosanna, we praise You\nYou’re worthy\nWe need You · gotta have You'), bars: 'as led', note: 'Call-and-response ad-libs, then ritard on the MD’s cue and land on the 1.' }
    ]),
    mk('myw', 'My Worship', 'Nathaniel Bassey', 'Ab', 72, [
      { ...sec('Intro', 'Intro', ['1', '5/7', '6m', '4'], ''), bars: '4 bars', note: 'Pads and piano — gentle swell, no drums yet.' },
      { ...sec('Verse', 'Verse 1', ['1', '5/7', '6m', '4'], 'You Lord, You are worthy\nAnd no one can worship You for me\nFor all the things You’ve done for me\nAnd no one can worship You for me'), note: 'Soft — leader and pads only.' },
      { ...sec('Chorus', 'Chorus', ['1', '4', '5', '6m'], 'Here’s my worship\nAll of my worship\nReceive my worship\nAll of my worship'), note: 'Congregation in — open and steady.', repeat: 2 },
      { ...sec('Verse', 'Verse 2', ['1', '5/7', '6m', '4'], 'You Lord, You are worthy\nAnd no one can worship You for me\nFor all the things You’ve done for me\nAnd no one can worship You for me'), note: 'Add rhythm section, light groove.' },
      { ...sec('Chorus', 'Chorus', ['1', '4', '5', '6m'], 'Here’s my worship\nAll of my worship\nReceive my worship\nAll of my worship'), repeat: 4, trans: ['2m7', '5'] },
      { ...sec('Bridge', 'Bridge', ['6m', '4', '1', '5/7'], 'And I will not be silent\nI will always worship You\nAs long as I am breathing\nI will always worship You'), note: 'Build — congregation drives it, dynamics rise each pass.', repeat: 3 },
      { ...sec('Chorus', 'Chorus', ['1', '4', '5', '6m'], 'Here’s my worship\nAll of my worship\nReceive my worship\nAll of my worship'), note: 'Full and free — as led.', repeat: 2 },
      { ...sec('Outro', 'Outro', ['4', '5', '1'], 'You Lord, You are worthy'), note: 'Ritard on the MD’s cue — land softly on the 1.' }
    ]),
    mk('s0', 'Ewe, Getsemane', 'Traditional · isiZulu', 'Bb', 68, [
      { ...sec('Intro', 'Intro', [1, 5, 6, 4], ''), bars: '4–8 bars', note: 'Pads swell — MD counts the band in' },
      { ...sec('Chorus', 'Chorus', [1, 4, 5, 1], 'Ewe, Ewe (Yes, yes)\nEwe, Getsemane (Yes, Getsemane)'), repeat: 2, trans: [5, 4] },
      { ...sec('Verse', 'Verse 1', [1, 4, 1, 5], 'Ngikhumbula (I remember)\nYen’ uJesu (The Lord Jesus)\nEngihluphekela (As He suffered for me)'), repeat: 2 },
      { ...sec('Chorus', 'Chorus', [1, 4, 5, 1], 'Ewe, Ewe (Yes, yes)\nEwe, Getsemane (Yes, Getsemane)'), repeat: 2, trans: [5, 4] },
      { ...sec('Verse', 'Verse 2', [1, 4, 1, 5], 'Wang’thwalela (He carried)\nWon’ umqhele (The crown for me)\nEngihluphekela (As He suffered for me)'), repeat: 2 },
      { ...sec('Chorus', 'Chorus / Vamp', [1, 4, 5, 1], 'Ewe, Ewe\nEwe, Getsemane'), note: 'Repeat as led by the worship leader — build dynamically with harmonies & instrumentation' },
      { ...sec('Outro', 'Outro', [4, 5, 1], ''), note: 'Repeat “Ewe, Getsemane” softly. End on the final sustained chord.' }
    ]),
    mk('s1', 'Amazing Grace', 'John Newton · Traditional', 'G', 72, [
      { ...sec('Intro', 'Intro', [1, 4, 1, 5], ''), bars: '4 bars', note: 'Solo piano, rubato' },
      { ...sec('Verse', 'Verse 1', [1, 4, 1, 5], 'Amazing grace, how sweet the sound\nThat saved a wretch like me\nI once was lost, but now am found\nWas blind, but now I see'), trans: [5, 4] },
      { ...sec('Verse', 'Verse 2', [1, 4, 1, 5], '’Twas grace that taught my heart to fear\nAnd grace my fears relieved\nHow precious did that grace appear\nThe hour I first believed'), note: 'Full band enters' },
      { ...sec('Tag', 'Tag', [4, 1, 5, 1], 'Was blind, but now I see'), repeat: 2, note: 'Ritard on the final line' }
    ]),
    mk('s2', 'It Is Well With My Soul', 'Horatio Spafford', 'D', 76, [
      { ...sec('Verse', 'Verse 1', [1, 5, 1, 5], 'When peace like a river attendeth my way\nWhen sorrows like sea billows roll\nWhatever my lot, thou hast taught me to say\nIt is well, it is well with my soul') },
      { ...sec('Chorus', 'Chorus', [1, 4, 1, 5, 1], 'It is well (it is well)\nWith my soul (with my soul)\nIt is well, it is well with my soul') }
    ]),
    mk('s3', 'Come Thou Fount', 'Robert Robinson', 'E', 84, [
      { ...sec('Verse', 'Verse 1', [1, 5, 6, 4], 'Come thou fount of every blessing\nTune my heart to sing thy grace\nStreams of mercy, never ceasing\nCall for songs of loudest praise') },
      { ...sec('Chorus', 'Refrain', [1, 4, 1, 5, 1], 'Teach me some melodious sonnet\nSung by flaming tongues above\nPraise the mount! I’m fixed upon it\nMount of thy redeeming love') }
    ]),
    mk('s4', 'Holy, Holy, Holy', 'Reginald Heber', 'Eb', 96, [
      { ...sec('Verse', 'Verse 1', [1, 4, 1, 5], 'Holy, holy, holy! Lord God Almighty!\nEarly in the morning our song shall rise to thee\nHoly, holy, holy! Merciful and mighty!\nGod in three persons, blessèd Trinity!') }
    ])
  ];
}

export function createSeedSets(): SetList[] {
  return [
    {
      id: 'set1', name: 'Sunday Morning', type: 'Service', date: 'Sun · Jul 6',
      items: [
        { songId: 's0', key: 'Bb' }, { songId: 'hos', key: 'Ab' }, { songId: 's2', key: 'D' },
        { songId: 's3', key: 'E' }, { songId: 's1', key: 'G' }, { songId: 's4', key: 'Eb' }
      ]
    },
    {
      id: 'set2', name: 'Youth Night', type: 'Gig', date: 'Fri · Jul 11',
      items: [{ songId: 's1', key: 'A' }, { songId: 's2', key: 'E' }]
    }
  ];
}
