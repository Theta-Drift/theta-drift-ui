export interface Asset {
  readonly ticker: string;
  readonly name: string | null;
  readonly score: number;
  readonly confidence: number;
  readonly explanation: string;
}
