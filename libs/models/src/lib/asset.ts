export interface Asset {
  readonly identifier: string;
  readonly ticker: string | null;
  readonly name: string | null;
  readonly score: number;
  readonly confidence: number;
  readonly explanation: string;
}
