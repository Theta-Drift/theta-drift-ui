import type { Asset } from './asset';

export interface Article {
  readonly id: number;
  readonly title: string;
  readonly description: string;
  readonly link: string | null;
  readonly category: string | null;
  readonly pubDate: string;
  readonly ratings: readonly Asset[];
}
