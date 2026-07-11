import { getPostHref } from '../../services/postsService.js';

const copy = {
  et: { label: 'Postitused', title: 'Värske info saarelt', read: 'Loe edasi' },
  en: { label: 'Updates', title: 'Latest from the island', read: 'Read more' },
};

function formatDate(value, lang) {
  if (!value) return '';
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'et-EE', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(value));
}

export default function PostsSection({
  posts = [],
  lang = 'et',
  title = '',
  limit = 3,
  showDate = true,
  showImage = true,
  layout = 'cards',
  sectionId = 'map-posts',
}) {
  const visiblePosts = posts.slice(0, Math.max(1, Number(limit) || 3));
  if (!visiblePosts.length) return null;
  const activeCopy = copy[lang] || copy.et;

  return (
    <section className={`map-posts is-${layout}`} id={sectionId}>
      <div className="map-heading">
        <span>{activeCopy.label}</span>
        <h2>{title || activeCopy.title}</h2>
      </div>
      <div className={`posts-grid is-${layout}`}>
        {visiblePosts.map((post) => (
          <article className="post-card" key={post.id}>
            {showImage && post.cover_image_url ? <a href={getPostHref(post.slug)} tabIndex="-1"><img src={post.cover_image_url} alt="" loading="lazy" decoding="async" /></a> : null}
            <div>
              {showDate ? <time dateTime={post.published_at}>{formatDate(post.published_at, lang)}</time> : null}
              <h3><a href={getPostHref(post.slug)}>{post.title}</a></h3>
              {post.excerpt ? <p>{post.excerpt}</p> : null}
              <a className="post-card-link" href={getPostHref(post.slug)}>{activeCopy.read}</a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
