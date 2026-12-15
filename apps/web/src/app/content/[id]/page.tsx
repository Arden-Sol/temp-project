'use client';

import { use, useCallback, useState } from 'react';
import { ContentDetailPanel } from '../../../components/content/content-detail-panel';
import { SiteShell } from '../../../components/site-shell';
import type { ContentDetail } from '../../../lib/content-api';

type ContentPageProps = {
  params: Promise<{ id: string }>;
};

export default function ContentPage({ params }: ContentPageProps) {
  const { id } = use(params);
  const [active, setActive] = useState<'events' | 'places'>('events');

  const onCategory = useCallback((category: ContentDetail['category']) => {
    setActive(category === 'Place' ? 'places' : 'events');
  }, []);

  return (
    <SiteShell active={active}>
      <ContentDetailPanel id={id} onCategory={onCategory} />
    </SiteShell>
  );
}
