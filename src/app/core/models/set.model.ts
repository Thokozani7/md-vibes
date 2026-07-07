export type SetType = 'Service' | 'Gig' | 'Concert' | 'Rehearsal';

export interface SetItem {
  songId: string;
  key: string;
}

export interface SetList {
  id: string;
  name: string;
  type: SetType;
  date: string;
  items: SetItem[];
}
