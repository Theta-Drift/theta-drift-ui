import {
  Component,
  ElementRef,
  computed,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import type { SentimentDirection, Ticker } from '@theta-drift-ui/models';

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

const MAX_TICKER_OPTIONS = 100;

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
  readonly availableTickers = input.required<readonly Ticker[]>();
  readonly resultCount = input.required<number>();

  readonly searchQueryChange = output<string>();
  readonly directionChange = output<SentimentDirection>();
  readonly minConfidenceChange = output<number>();
  readonly tickerToggle = output<string>();

  protected readonly directions = DIRECTIONS;
  protected readonly confidences = CONFIDENCES;
  protected readonly tickerMenuOpen = signal(false);
  protected readonly tickerSearch = signal('');

  protected readonly tickerOptions = computed(() => {
    const query = this.tickerSearch().trim().toLowerCase();

    return this.availableTickers()
      .filter(({ ticker, name }) =>
        `${ticker} ${name ?? ''}`.toLowerCase().includes(query),
      )
      .slice(0, MAX_TICKER_OPTIONS);
  });

  protected readonly tickerButtonLabel = computed(() => {
    const selected = this.selectedTickers();

    return (
      this.availableTickers()
        .filter(({ ticker }) => selected.includes(ticker))
        .map(({ ticker, name }) => name ?? ticker)
        .join(', ') || 'All tickers'
    );
  });

  protected onSearchInput(event: Event): void {
    this.searchQueryChange.emit((event.target as HTMLInputElement).value);
  }

  protected onTickerSearchInput(event: Event): void {
    this.tickerSearch.set((event.target as HTMLInputElement).value);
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
