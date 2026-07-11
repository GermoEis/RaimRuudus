import { useEffect, useState } from 'react';
import Footer from '../Footer.jsx';
import LanguageToggle from '../LanguageToggle.jsx';
import GalleryGrid from '../gallery/GalleryGrid.jsx';
import FacebookPost from './FacebookPost.jsx';
import logo from '../../assets/raim-ruudus-logo-transparent.png';
import { fetchPostBySlug } from '../../services/postsService.js';

const copy = {
  et: { back: 'Tagasi pealehele', loading: 'Laen postitust...', missing: 'Postitust ei leitud või see pole avalik.' },
  en: { back: 'Back to home', loading: 'Loading post...', missing: 'The post was not found or is not public.' },
};

function formatDate(value, lang) {
  if (!value) return '';
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'et-EE', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(value));
}

function paragraphs(value = '') {
  return String(value).split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter(Boolean);
}

export default function PostDetail({ slug, lang = 'et', onLanguageChange, siteConfig }) {
  const [post, setPost] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const activeCopy = copy[lang] || copy.et;
  const homeHref = import.meta.env.BASE_URL || '/';

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    fetchPostBySlug(slug)
      .then((result) => { if (active) setPost(result); })
      .catch((loadError) => { if (active) setError(loadError.message); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [slug]);

  useEffect(() => {
    if (!post) return;
    document.title = `${post.title} | Räim Ruudus`;
    const description = post.excerpt || paragraphs(post.content)[0] || '';
    const meta = document.querySelector('meta[name="description"]');
    if (meta && description) meta.setAttribute('content', description.slice(0, 160));
    const canonicalBase = String(siteConfig?.canonicalUrl || 'https://www.raimruudus.ee/').replace(/\/$/, '');
    const pageUrl = `${canonicalBase}/postitus/${encodeURIComponent(post.slug)}`;
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute('href', pageUrl);
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute('content', pageUrl);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', post.title);
    const ogDescription = document.querySelector('meta[property="og:description"]');
    if (ogDescription && description) ogDescription.setAttribute('content', description.slice(0, 160));
    const ogImage = document.querySelector('meta[property="og:image"]');
    if (ogImage && post.cover_image_url) ogImage.setAttribute('content', post.cover_image_url);
    document.documentElement.lang = lang === 'en' ? 'en' : 'et';
  }, [lang, post, siteConfig?.canonicalUrl]);

  return (
    <div className="post-detail-design">
      <aside className="map-sidebar">
        <a className="alt-logo" href={homeHref}><img src={logo} alt="Räim Ruudus" /></a>
        <LanguageToggle lang={lang} onLanguageChange={onLanguageChange} className="language-toggle-sidebar" />
        <a className="post-back-link" href={homeHref}>{activeCopy.back}</a>
      </aside>
      <main className="map-content">
        {isLoading ? <div className="post-detail-state">{activeCopy.loading}</div> : null}
        {!isLoading && (error || !post) ? <div className="post-detail-state"><h1>{activeCopy.missing}</h1>{error ? <p>{error}</p> : null}<a className="button button-primary" href={homeHref}>{activeCopy.back}</a></div> : null}
        {post ? (
          <article className="post-detail">
            <header>
              <time dateTime={post.published_at}>{formatDate(post.published_at, lang)}</time>
              <h1>{post.title}</h1>
              {post.excerpt ? <p>{post.excerpt}</p> : null}
            </header>
            {post.cover_image_url ? <img className="post-detail-cover" src={post.cover_image_url} alt="" /> : null}
            <div className="post-detail-content">{paragraphs(post.content).map((paragraph, index) => <p key={`${paragraph}-${index}`}>{paragraph}</p>)}</div>
            <GalleryGrid images={post.post_images} lang={lang} compact />
            <FacebookPost url={post.facebook_post_url} showEmbed={post.show_facebook_embed} lang={lang} />
          </article>
        ) : null}
        <Footer siteConfig={siteConfig} contactHref={`${homeHref}#map-contact`} lang={lang} />
      </main>
    </div>
  );
}
