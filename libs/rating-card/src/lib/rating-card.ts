import { Component, computed, input } from '@angular/core';
import type { Asset } from '@theta-drift-ui/models';

const BAR_HEIGHTS = [4, 7, 10, 13, 16] as const;
const TIERS = [
  [80, 'Extremely'],
  [60, 'Strongly'],
  [40, 'Moderately'],
  [20, 'Slightly'],
] as const;

@Component({
  selector: 'lib-rating-card',
  templateUrl: './rating-card.html',
  styleUrl: './rating-card.scss',
})
export class RatingCard {
  readonly rating = input.required<Asset>();

  protected readonly barHeights = BAR_HEIGHTS;
  protected readonly ticks = [1, 2, 3, 4] as const;

  protected readonly isNegative = computed(() => this.rating().score < 0);

  protected readonly highlighted = computed(() => {
    const { score, confidence } = this.rating();
    return Math.abs(score) >= 60 && confidence > 75;
  });

  protected readonly activeBars = computed(() =>
    Math.min(5, Math.max(1, Math.ceil(Math.abs(this.rating().score) / 20))),
  );

  protected readonly activeTicks = computed(() =>
    Math.min(4, Math.max(1, Math.round(this.rating().confidence / 25))),
  );

  protected readonly sentimentLabel = computed(() => {
    const { score } = this.rating();
    const tier =
      TIERS.find(([min]) => Math.abs(score) >= min)?.[1] ?? 'Marginally';
    return `${tier} ${score >= 0 ? 'positive' : 'negative'}`;
  });
}
