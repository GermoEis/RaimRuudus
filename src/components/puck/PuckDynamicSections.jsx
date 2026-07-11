import GalleryGrid from '../gallery/GalleryGrid.jsx';
import FacebookPost from '../posts/FacebookPost.jsx';
import PostsSection from '../posts/PostsSection.jsx';

function metadataFrom(puck) {
  return puck?.metadata || {};
}

function localized(props, lang, key, fallback = '') {
  return props[`${key}${lang === 'en' ? 'En' : 'Et'}`]
    || props[`${key}Et`]
    || fallback;
}

function sectionAnchor(props, fallback) {
  return metadataFrom(props.puck).anchorById?.[props.id] || fallback;
}

export function PuckLatestPostsSection(props) {
  const metadata = metadataFrom(props.puck);
  const lang = metadata.lang || 'et';
  return (
    <div ref={props.puck?.dragRef}>
      <PostsSection
        posts={metadata.posts || []}
        lang={lang}
        title={localized(props, lang, 'title')}
        limit={props.limit}
        showDate={props.showDate}
        showImage={props.showImage}
        layout={props.layout}
        sectionId={sectionAnchor(props, 'map-posts')}
      />
      {props.puck?.isEditing && !(metadata.posts || []).length ? <div className="puck-empty-section">Postitusi pole veel avaldatud. Plokk hakkab neid automaatselt kuvama.</div> : null}
    </div>
  );
}

export function PuckGallerySection(props) {
  const metadata = metadataFrom(props.puck);
  const lang = metadata.lang || 'et';
  return (
    <div ref={props.puck?.dragRef}>
      <GalleryGrid
        images={metadata.galleryImages || []}
        lang={lang}
        title={localized(props, lang, 'title')}
        limit={props.limit}
        layout={props.layout}
        showDescriptions={props.showDescriptions}
        sectionId={sectionAnchor(props, 'map-gallery')}
      />
      {props.puck?.isEditing && !(metadata.galleryImages || []).length ? <div className="puck-empty-section">Galerii on tühi. Pilte saab lisada admini Galerii vaates.</div> : null}
    </div>
  );
}

export function PuckFacebookPostSection(props) {
  const metadata = metadataFrom(props.puck);
  const lang = metadata.lang || 'et';
  return (
    <section className="puck-facebook-section" id={sectionAnchor(props, `map-facebook-${props.id}`)} ref={props.puck?.dragRef}>
      {localized(props, lang, 'title') ? <h2>{localized(props, lang, 'title')}</h2> : null}
      <FacebookPost url={props.facebookUrl} showEmbed={props.showEmbed} lang={lang} />
      {props.puck?.isEditing && !props.facebookUrl ? <div className="puck-empty-section">Lisa Facebooki postituse URL parempoolsest seadete paneelist.</div> : null}
    </section>
  );
}
