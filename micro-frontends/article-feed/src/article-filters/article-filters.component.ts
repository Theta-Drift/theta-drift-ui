import {
  Component,
  ElementRef,
  computed,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import type { SentimentDirection } from '@theta-drift-ui/models';

const DIRECTIONS: readonly { value: SentimentDirection; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'positive', label: 'Positive' },
  { value: 'negative', label: 'Negative' },
];

const CONFIDENCES: readonly { value: number; label: string }[] = [
  { value: 0, label: 'Any' },
  { value: 50, label: '50%' },
  { value: 70, label: '70%' },
];

@Component({
  selector: 'app-article-filters',
  templateUrl: './article-filters.component.html',
  styleUrl: './article-filters.component.scss',
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'tickerMenuOpen.set(false)',
  },
})
export class ArticleFilters {
  private readonly tickerDropdown =
    viewChild<ElementRef<HTMLElement>>('tickerDropdown');

  readonly searchQuery = input.required<string>();
  readonly direction = input.required<SentimentDirection>();
  readonly minConfidence = input.required<number>();
  readonly selectedTickers = input.required<readonly string[]>();
  readonly availableTickers = input.required<readonly string[]>();
  readonly resultCount = input.required<number>();

  readonly searchQueryChange = output<string>();
  readonly directionChange = output<SentimentDirection>();
  readonly minConfidenceChange = output<number>();
  readonly tickerToggle = output<string>();

  protected readonly directions = DIRECTIONS;
  protected readonly confidences = CONFIDENCES;
  protected readonly tickerMenuOpen = signal(false);

  protected readonly tickerButtonLabel = computed(
    () => this.selectedTickers().join(', ') || 'All tickers',
  );

  protected onSearchInput(event: Event): void {
    this.searchQueryChange.emit((event.target as HTMLInputElement).value);
  }

  protected toggleTickerMenu(): void {
    this.tickerMenuOpen.update((open) => !open);
  }

  protected onDocumentClick(event: MouseEvent): void {
    if (!this.tickerMenuOpen()) return;

    const container = this.tickerDropdown()?.nativeElement;
    if (
      container &&
      event.target instanceof Node &&
      !container.contains(event.target)
    ) {
      this.tickerMenuOpen.set(false);
    }
  }
}
