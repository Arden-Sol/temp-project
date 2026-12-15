import { ContentDetailPage } from '../../../components/content-detail-page';

type PageProps = {
  params: Promise<{ id: string }>;
};

export default function Page({ params }: PageProps) {
  return <ContentDetailPage params={params} />;
}
