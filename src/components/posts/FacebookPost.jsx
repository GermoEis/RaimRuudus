export default function FacebookPost({ url, showEmbed = false, lang = 'et' }) {
  let safeUrl = '';
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();
    if (['http:', 'https:'].includes(parsed.protocol) && (host === 'fb.watch' || host === 'facebook.com' || host.endsWith('.facebook.com'))) {
      safeUrl = parsed.toString();
    }
  } catch {
    safeUrl = '';
  }
  if (!safeUrl) return null;
  const label = lang === 'en' ? 'View the original post on Facebook' : 'Vaata algset postitust Facebookis';
  const embedUrl = `https://www.facebook.com/plugins/post.php?href=${encodeURIComponent(safeUrl)}&show_text=true&width=500`;

  return (
    <div className="facebook-post-block">
      {showEmbed ? (
        <iframe
          title={label}
          src={embedUrl}
          width="500"
          height="640"
          loading="lazy"
          allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
        />
      ) : null}
      <a href={safeUrl} target="_blank" rel="noreferrer">{label}</a>
    </div>
  );
}
