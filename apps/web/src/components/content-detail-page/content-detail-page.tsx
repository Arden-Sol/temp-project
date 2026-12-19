'use client';

import Link from 'next/link';
import { use, useCallback, useEffect, useMemo, useState } from 'react';
import {
  buildGoogleMapUrl,
  displayInfoText,
  fetchContent,
  formatViewCount,
  publicNuriLabel,
  recordContentView,
  type ContentDetail,
} from '../../lib/content-api';
import { formatEventPeriod } from '../../lib/format-date';
import { ContentComments } from '../content-comments';
import { SiteShell } from '../site-shell';
import { StatusMessage } from '../status-message';
import * as styles from './content-detail-page.css';

type ContentDetailPageProps = {
  params: Promise<{ id: string }>;
};

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'missing' }
  | { status: 'ready'; content: ContentDetail };

export function ContentDetailPage({ params }: ContentDetailPageProps) {
  const { id } = use(params);
  const [active, setActive] = useState<'events' | 'places'>('events');
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [imageIndex, setImageIndex] = useState(0);
  const [showOriginalOverview, setShowOriginalOverview] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const onCategory = useCallback((category: ContentDetail['category']) => {
    setActive(category === 'Place' ? 'places' : 'events');
  }, []);

  useEffect(() => {
    let cancelled = false;
    setState({ status: 'loading' });
    setImageIndex(0);
    setShowOriginalOverview(false);

    void (async () => {
      try {
        const content = await fetchContent(id);
        if (cancelled) {
          return;
        }
        if (!content) {
          setState({ status: 'missing' });
          return;
        }
        onCategory(content.category);
        setState({ status: 'ready', content });

        const viewCount = await recordContentView(id).catch(() => null);
        if (!cancelled && viewCount != null) {
          setState({ status: 'ready', content: { ...content, viewCount } });
        }
      } catch {
        if (!cancelled) {
          setState({
            status: 'error',
            message: "Couldn't load this page. Please try again.",
          });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id, onCategory, reloadKey]);

  return (
    <SiteShell active={active}>
      {state.status === 'loading' ? (
        <StatusMessage kind="loading">Loading details…</StatusMessage>
      ) : null}

      {state.status === 'error' ? (
        <StatusMessage
          kind="error"
          onRetry={() => setReloadKey((key) => key + 1)}
        >
          {state.message}
        </StatusMessage>
      ) : null}

      {state.status === 'missing' ? (
        <section>
          <div className={styles.pageIntro}>
            <h1 className={styles.pageTitle}>Page not found</h1>
            <p className={styles.pageLead}>
              The page you requested does not exist.
            </p>
          </div>
          <Link href="/" className={styles.backLink}>
            Back to events
          </Link>
        </section>
      ) : null}

      {state.status === 'ready' ? (
        <ContentDetailView
          content={state.content}
          imageIndex={imageIndex}
          onImageIndexChange={setImageIndex}
          showOriginalOverview={showOriginalOverview}
          onToggleOriginal={() => setShowOriginalOverview((prev) => !prev)}
        />
      ) : null}
    </SiteShell>
  );
}

function ContentDetailView({
  content,
  imageIndex,
  onImageIndexChange,
  showOriginalOverview,
  onToggleOriginal,
}: {
  content: ContentDetail;
  imageIndex: number;
  onImageIndexChange: (index: number) => void;
  showOriginalOverview: boolean;
  onToggleOriginal: () => void;
}) {
  const images = content.images.slice(0, 10);
  const currentImage = images[imageIndex] ?? null;
  const showOriginalSize = currentImage?.publicNuriType === 'Type3';
  const mapUrl = useMemo(() => buildGoogleMapUrl(content), [content]);
  const backHref = content.category === 'Place' ? '/places' : '/';
  const backLabel =
    content.category === 'Place' ? 'Back to places' : 'Back to events';

  const title = content.titleEn?.trim() || content.titleKo;
  const overviewText = showOriginalOverview
    ? content.overviewKo
    : content.overviewEn;
  const hasOverview = Boolean(overviewText?.trim());
  const hasOriginalOverview = Boolean(content.overviewKo?.trim());

  const infoRows: { label: string; value: string }[] = [];
  const hours = displayInfoText(content.usageHoursEn, content.usageHoursKo);
  const fees = displayInfoText(content.feeEn, content.feeKo);
  const closedDays = displayInfoText(
    content.closedDaysEn,
    content.closedDaysKo,
  );
  if (hours) {
    infoRows.push({ label: 'Hours', value: hours });
  }
  if (fees) {
    infoRows.push({ label: 'Fees', value: fees });
  }
  if (closedDays) {
    infoRows.push({ label: 'Closed', value: closedDays });
  }
  if (content.address?.trim()) {
    infoRows.push({ label: 'Address', value: content.address });
  }

  return (
    <article>
      <Link href={backHref} className={styles.backLink}>
        {backLabel}
      </Link>

      {content.isPrivate ? (
        <div className={styles.privateBanner} role="status">
          This information is no longer available.
        </div>
      ) : null}

      <header className={styles.headerBlock}>
        <div className={styles.metaRow}>
          <span className={styles.region}>{content.regionEn}</span>
          {content.isOngoing ? (
            <span className={styles.badge}>Ongoing</span>
          ) : null}
          {content.isEnded ? (
            <span className={styles.badgeMuted}>Ended</span>
          ) : null}
        </div>
        <h1 className={styles.title}>{title}</h1>
        {content.startDate ? (
          <p className={styles.period}>
            {formatEventPeriod(content.startDate, content.endDate)}
          </p>
        ) : null}
        <p className={styles.period}>{formatViewCount(content.viewCount)}</p>
      </header>

      <section className={styles.gallery} aria-label="Photos">
        <div
          className={
            showOriginalSize
              ? `${styles.galleryStage} ${styles.galleryStageOriginal}`
              : styles.galleryStage
          }
        >
          {currentImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              className={
                showOriginalSize
                  ? styles.galleryImageOriginal
                  : styles.galleryImage
              }
              src={currentImage.imageUrl}
              alt=""
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              className={styles.galleryFallback}
              src="/content-fallback.svg"
              alt=""
            />
          )}
        </div>
        {images.length > 0 ? (
          <div className={styles.galleryControls}>
            <div className={styles.galleryNav}>
              <button
                type="button"
                className={styles.galleryButton}
                disabled={imageIndex <= 0}
                onClick={() => onImageIndexChange(imageIndex - 1)}
              >
                Previous
              </button>
              <button
                type="button"
                className={styles.galleryButton}
                disabled={imageIndex >= images.length - 1}
                onClick={() => onImageIndexChange(imageIndex + 1)}
              >
                Next
              </button>
            </div>
            <p className={styles.galleryCredit}>
              {imageIndex + 1} / {images.length}
              {' · '}
              Korea Tourism Organization
              {currentImage
                ? ` · ${publicNuriLabel(currentImage.publicNuriType)}`
                : null}
            </p>
          </div>
        ) : (
          <p className={styles.galleryCredit}>Korea Tourism Organization</p>
        )}
      </section>

      {hasOverview ? (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Overview</h2>
          <p className={styles.prose}>{overviewText}</p>
          {!showOriginalOverview && content.overviewEn?.trim() ? (
            <div className={styles.translationMeta}>
              <p className={styles.translationNote}>
                Machine translated from Korean
              </p>
              {hasOriginalOverview ? (
                <button
                  type="button"
                  className={styles.textButton}
                  onClick={onToggleOriginal}
                >
                  View original
                </button>
              ) : null}
            </div>
          ) : null}
          {showOriginalOverview ? (
            <div className={styles.translationMeta}>
              <button
                type="button"
                className={styles.textButton}
                onClick={onToggleOriginal}
              >
                View translation
              </button>
            </div>
          ) : null}
        </section>
      ) : null}

      {infoRows.length > 0 ? (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Information</h2>
          <ul className={styles.infoList}>
            {infoRows.map((row) => (
              <li key={row.label} className={styles.infoItem}>
                <span className={styles.infoLabel}>{row.label}</span>
                <p className={styles.infoValue}>{row.value}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {(content.homepageUrl?.trim() || mapUrl) && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Links</h2>
          <div className={styles.linkRow}>
            {content.homepageUrl?.trim() ? (
              <a
                className={styles.externalLink}
                href={content.homepageUrl}
                target="_blank"
                rel="noreferrer"
              >
                Official website
              </a>
            ) : null}
            {mapUrl ? (
              <a
                className={styles.externalLink}
                href={mapUrl}
                target="_blank"
                rel="noreferrer"
              >
                Open in Google Maps
              </a>
            ) : null}
          </div>
        </section>
      )}

      <ContentComments contentId={content.id} isPrivate={content.isPrivate} />
    </article>
  );
}
