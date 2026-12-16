import type { Asset } from './asset';

export interface Article {
  readonly id: number;
  readonly title: string;
  readonly body: string;
  readonly publisher: string | null;
  readonly originalUrl: string | null;
  readonly thumbnail: string | null;
  readonly publishedAt: string;
  readonly ratings: readonly Asset[];
}
