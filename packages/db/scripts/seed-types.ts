import type { TagKind } from "@turf-notes/domain";

export interface TagSeed {
  readonly kind: TagKind;
  readonly name: string;
}

export interface RaceSeed {
  readonly date: string;
  readonly name?: string;
  readonly number: number;
  readonly venue: string;
}

export interface MemoSeed {
  readonly body: string;
  readonly key: string;
  readonly linkTo?: readonly string[];
  readonly race?: RaceSeed;
  readonly tagNames?: readonly string[];
  readonly title?: string;
}
