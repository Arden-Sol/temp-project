'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { AREA_OPTIONS } from '../../lib/area-codes';
import {
  fetchEvents,
  sortEventItems,
  type EventListItem,
  type EventSort,
} from '../../lib/events-api';
import { formatEventPeriod } from '../../lib/format-date';
import { SiteShell } from '../site-shell';
import * as styles from './events-page.css';

const PAGE_SIZE = 10;

type Filters = {
  search: string;
  areaCode: string;
  periodFrom: string;
  periodTo: string;
};

const emptyFilters: Filters = {
  search: '',
  areaCode: '',
  periodFrom: '',
  periodTo: '',
};

export function EventsPage() {
  const [draft, setDraft] = useState<Filters>(emptyFilters);
  const [applied, setApplied] = useState<Filters>(emptyFilters);
  const [sort, setSort] = useState<EventSort>('ongoingFirst');
  const [items, setItems] = useState<EventListItem[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const loadFirstPage = useCallback(
    async (filters: Filters, nextSort: EventSort) => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await fetchEvents({
          search: filters.search,
          areaCode: filters.areaCode,
          periodFrom: filters.periodFrom,
          periodTo: filters.periodTo,
          limit: PAGE_SIZE,
        });
        setItems(sortEventItems(result.items, nextSort));
        setNextCursor(result.nextCursor);
      } catch {
        setError('Something went wrong while loading events.');
        setItems([]);
        setNextCursor(null);
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    void loadFirstPage(applied, sort);
    // Sort changes are handled locally; refetch only when filters change.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional
  }, [applied, loadFirstPage]);

  function applyFilters() {
    setApplied({ ...draft });
  }

  function resetFilters() {
    setDraft(emptyFilters);
    setSort('ongoingFirst');
    setApplied(emptyFilters);
  }

  function onSortChange(nextSort: EventSort) {
    setSort(nextSort);
    setItems((prev) => sortEventItems(prev, nextSort));
  }

  async function loadMore() {
    if (!nextCursor || isLoadingMore) {
      return;
    }
    setIsLoadingMore(true);
    setError(null);
    try {
      const result = await fetchEvents({
        search: applied.search,
        areaCode: applied.areaCode,
        periodFrom: applied.periodFrom,
        periodTo: applied.periodTo,
        limit: PAGE_SIZE,
        cursor: nextCursor,
      });
      setItems((prev) => sortEventItems([...prev, ...result.items], sort));
      setNextCursor(result.nextCursor);
    } catch {
      setError('Could not load more events.');
    } finally {
      setIsLoadingMore(false);
    }
  }

  return (
    <SiteShell active="events">
      <section>
        <div className={styles.pageIntro}>
          <h1 className={styles.pageTitle}>Events</h1>
          <p className={styles.pageLead}>
            Find festivals and performances across Korea. Ongoing events appear
            first, then the nearest start dates.
          </p>
        </div>

        <form
          className={styles.toolbar}
          onSubmit={(event) => {
            event.preventDefault();
            applyFilters();
          }}
        >
          <div className={styles.toolbarRow}>
            <label className={styles.field}>
              <span className={styles.label}>Search</span>
              <input
                className={styles.control}
                type="search"
                placeholder="Title in English or Korean"
                value={draft.search}
                onChange={(event) =>
                  setDraft((prev) => ({ ...prev, search: event.target.value }))
                }
              />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>Region</span>
              <select
                className={styles.control}
                value={draft.areaCode}
                onChange={(event) =>
                  setDraft((prev) => ({
                    ...prev,
                    areaCode: event.target.value,
                  }))
                }
              >
                <option value="">All regions</option>
                {AREA_OPTIONS.map((area) => (
                  <option key={area.code} value={area.code}>
                    {area.name}
                  </option>
                ))}
              </select>
            </label>
            <label className={styles.field}>
              <span className={styles.label}>Sort</span>
              <select
                className={styles.control}
                value={sort}
                onChange={(event) =>
                  onSortChange(event.target.value as EventSort)
                }
              >
                <option value="ongoingFirst">
                  Ongoing first, then start date
                </option>
                <option value="startDate">Start date (nearest first)</option>
              </select>
            </label>
          </div>

          <div className={styles.toolbarRowSecondary}>
            <label className={styles.field}>
              <span className={styles.label}>From</span>
              <input
                className={styles.control}
                type="date"
                value={draft.periodFrom}
                onChange={(event) =>
                  setDraft((prev) => ({
                    ...prev,
                    periodFrom: event.target.value,
                  }))
                }
              />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>To</span>
              <input
                className={styles.control}
                type="date"
                value={draft.periodTo}
                onChange={(event) =>
                  setDraft((prev) => ({
                    ...prev,
                    periodTo: event.target.value,
                  }))
                }
              />
            </label>
            <div className={styles.actions}>
              <button type="submit" className={styles.primaryButton}>
                Apply
              </button>
              <button
                type="button"
                className={styles.ghostButton}
                onClick={resetFilters}
              >
                Reset
              </button>
            </div>
          </div>
          <p className={styles.sortHint}>
            Period filter includes events that overlap the selected dates by at
            least one day.
          </p>
        </form>

        {isLoading ? (
          <div className={`${styles.status} ${styles.loading}`} role="status">
            Loading events…
          </div>
        ) : error && items.length === 0 ? (
          <div
            className={`${styles.status} ${styles.statusError}`}
            role="alert"
          >
            {error}
          </div>
        ) : items.length === 0 ? (
          <div className={styles.status} role="status">
            No events match your search.
          </div>
        ) : (
          <>
            {error ? (
              <div
                className={`${styles.status} ${styles.statusError}`}
                role="alert"
                style={{ marginBottom: '1rem' }}
              >
                {error}
              </div>
            ) : null}
            <ul className={styles.list}>
              {items.map((event) => (
                <li key={event.id} className={styles.item}>
                  <Link
                    href={`/content/${event.id}`}
                    className={styles.itemLink}
                  >
                    <div className={styles.media}>
                      {event.representativeImageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          className={styles.mediaImage}
                          src={event.representativeImageUrl}
                          alt=""
                        />
                      ) : (
                        <div className={styles.mediaFallback}>No image</div>
                      )}
                    </div>
                    <div className={styles.body}>
                      <div className={styles.metaRow}>
                        <span className={styles.region}>{event.regionEn}</span>
                        {event.isOngoing ? (
                          <span className={styles.badge}>Ongoing</span>
                        ) : null}
                      </div>
                      <h2 className={styles.title}>{event.titleEn}</h2>
                      <p className={styles.period}>
                        {formatEventPeriod(event.startDate, event.endDate)}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
            {nextCursor ? (
              <div className={styles.loadMoreWrap}>
                <button
                  type="button"
                  className={styles.primaryButton}
                  onClick={() => void loadMore()}
                  disabled={isLoadingMore}
                >
                  {isLoadingMore ? 'Loading…' : 'Load more'}
                </button>
              </div>
            ) : null}
          </>
        )}
      </section>
    </SiteShell>
  );
}
