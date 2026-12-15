'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  buildNaverMapUrl,
  fetchContent,
  publicNuriLabel,
  type ContentDetail,
} from '../../lib/content-api';
import { formatEventPeriod } from '../../lib/format-date';
import * as detail from '../../styles/detail.css';
import * as events from '../../styles/events.css';

type ContentDetailPanelProps = {
  id: string;
  onCategory?: (category: ContentDetail['category']) => void;
};

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'missing' }
  | { status: 'ready'; content: ContentDetail };

export function ContentDetailPanel({ id, onCategory }: ContentDetailPanelProps) {
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [imageIndex, setImageIndex] = useState(0);
  const [showOriginalOverview, setShowOriginalOverview] = useState(false);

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
        onCategory?.(content.category);
        setState({ status: 'ready', content });
      } catch {
        if (!cancelled) {
          setState({
            status: 'error',
            message: 'Something went wrong while loading this page.',
          });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id, onCategory]);

  if (state.status === 'loading') {
    return (
      <div className={`${events.status} ${events.loading}`} role="status">
        Loading details…
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div className={`${events.status} ${events.statusError}`} role="alert">
        {state.message}
      </div>
    );
  }

  if (state.status === 'missing') {
    return (
      <section>
        <div className={events.pageIntro}>
          <h1 className={events.pageTitle}>Page not found</h1>
          <p className={events.pageLead}>
            The page you requested does not exist.
          </p>
        </div>
        <Link href="/" className={detail.backLink}>
          Back to events
        </Link>
      </section>
    );
  }

  return (
    <ContentDetailView
      content={state.content}
      imageIndex={imageIndex}
      onImageIndexChange={setImageIndex}
      showOriginalOverview={showOriginalOverview}
      onToggleOriginal={() => setShowOriginalOverview((prev) => !prev)}
    />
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
  const images = content.images;
  const currentImage = images[imageIndex] ?? null;
  const mapUrl = useMemo(() => buildNaverMapUrl(content), [content]);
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
  if (content.usageHoursEn?.trim()) {
    infoRows.push({ label: 'Hours', value: content.usageHoursEn });
  }
  if (content.feeEn?.trim()) {
    infoRows.push({ label: 'Fees', value: content.feeEn });
  }
  if (content.closedDaysEn?.trim()) {
    infoRows.push({ label: 'Closed', value: content.closedDaysEn });
  }
  if (content.address?.trim()) {
    infoRows.push({ label: 'Address', value: content.address });
  }

  return (
    <article>
      <Link href={backHref} className={detail.backLink}>
        {backLabel}
      </Link>

      {content.isPrivate ? (
        <div className={detail.privateBanner} role="status">
          This information is no longer available.
        </div>
      ) : null}

      <header className={detail.headerBlock}>
        <div className={detail.metaRow}>
          <span className={detail.region}>{content.regionEn}</span>
          {content.isOngoing ? (
            <span className={detail.badge}>Ongoing</span>
          ) : null}
          {content.isEnded ? (
            <span className={detail.badgeMuted}>Ended</span>
          ) : null}
        </div>
        <h1 className={detail.title}>{title}</h1>
        {content.startDate ? (
          <p className={detail.period}>
            {formatEventPeriod(content.startDate, content.endDate)}
          </p>
        ) : null}
      </header>

      <section className={detail.gallery} aria-label="Photos">
        <div className={detail.galleryStage}>
          {currentImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              className={
                currentImage.publicNuriType === 'Type3'
                  ? detail.galleryImageContain
                  : detail.galleryImage
              }
              src={currentImage.imageUrl}
              alt=""
            />
          ) : (
            <div className={detail.galleryFallback}>No image</div>
          )}
        </div>
        {images.length > 0 ? (
          <div className={detail.galleryControls}>
            <div className={detail.galleryNav}>
              <button
                type="button"
                className={detail.galleryButton}
                disabled={imageIndex <= 0}
                onClick={() => onImageIndexChange(imageIndex - 1)}
              >
                Previous
              </button>
              <button
                type="button"
                className={detail.galleryButton}
                disabled={imageIndex >= images.length - 1}
                onClick={() => onImageIndexChange(imageIndex + 1)}
              >
                Next
              </button>
            </div>
            <p className={detail.galleryCredit}>
              {imageIndex + 1} / {images.length}
              {' · '}
              Korea Tourism Organization
              {currentImage
                ? ` · ${publicNuriLabel(currentImage.publicNuriType)}`
                : null}
            </p>
          </div>
        ) : (
          <p className={detail.galleryCredit}>Korea Tourism Organization</p>
        )}
      </section>

      {hasOverview ? (
        <section className={detail.section}>
          <h2 className={detail.sectionTitle}>Overview</h2>
          <p className={detail.prose}>{overviewText}</p>
          {!showOriginalOverview && content.overviewEn?.trim() ? (
            <div className={detail.translationMeta}>
              <p className={detail.translationNote}>
                Machine translated from Korean
              </p>
              {hasOriginalOverview ? (
                <button
                  type="button"
                  className={detail.textButton}
                  onClick={onToggleOriginal}
                >
                  View original
                </button>
              ) : null}
            </div>
          ) : null}
          {showOriginalOverview ? (
            <div className={detail.translationMeta}>
              <button
                type="button"
                className={detail.textButton}
                onClick={onToggleOriginal}
              >
                View translation
              </button>
            </div>
          ) : null}
        </section>
      ) : null}

      {infoRows.length > 0 ? (
        <section className={detail.section}>
          <h2 className={detail.sectionTitle}>Information</h2>
          <ul className={detail.infoList}>
            {infoRows.map((row) => (
              <li key={row.label} className={detail.infoItem}>
                <span className={detail.infoLabel}>{row.label}</span>
                <p className={detail.infoValue}>{row.value}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {(content.homepageUrl?.trim() || mapUrl) && (
        <section className={detail.section}>
          <h2 className={detail.sectionTitle}>Links</h2>
          <div className={detail.linkRow}>
            {content.homepageUrl?.trim() ? (
              <a
                className={detail.externalLink}
                href={content.homepageUrl}
                target="_blank"
                rel="noreferrer"
              >
                Official website
              </a>
            ) : null}
            {mapUrl ? (
              <a
                className={detail.externalLink}
                href={mapUrl}
                target="_blank"
                rel="noreferrer"
              >
                Open in Naver Map
              </a>
            ) : null}
          </div>
        </section>
      )}
    </article>
  );
}
