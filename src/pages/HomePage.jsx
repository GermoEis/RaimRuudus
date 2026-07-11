import { Render } from '@puckeditor/core/rsc';
import PageSidebar from '../components/puck/PageSidebar.jsx';
import usePublishedPage from '../hooks/usePublishedPage.js';
import { publicPuckConfig } from '../admin/editor/puckConfig.jsx';
import { buildPageRuntime } from '../puck/pageRuntime.js';

export default function HomePage({ content, galleryImages = [], posts = [], lang = 'et', onLanguageChange }) {
  const { data } = usePublishedPage('home');
  const runtime = buildPageRuntime(data, content, galleryImages, posts, lang);

  return (
    <div className="map-design puck-home-page">
      <PageSidebar lang={lang} onLanguageChange={onLanguageChange} runtime={runtime} />
      <Render config={publicPuckConfig} data={data} metadata={runtime} />
    </div>
  );
}
