import { languageLabels, supportedLanguages } from '../data/language.js';

function getLanguageHref(language = 'et') {
  if (typeof window === 'undefined') return language === 'en' ? '?lang=en' : '.';

  const url = new URL(window.location.href);
  if (language === 'en') {
    url.searchParams.set('lang', 'en');
  } else {
    url.searchParams.delete('lang');
  }

  return `${url.pathname}${url.search}${url.hash}`;
}

function LanguageToggle({ lang = 'et', onLanguageChange, className = '' }) {
  const aria = lang === 'en' ? 'Language selection' : 'Keele valik';
  const prefix = lang === 'en' ? 'Change language: ' : 'Vaheta keel: ';

  function handleLanguageClick(event, language) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    onLanguageChange?.(language);
  }

  return (
    <div className={`language-toggle ${className}`} role="group" aria-label={aria}>
      {supportedLanguages.map((language) => (
        <a
          href={getLanguageHref(language)}
          className={language === lang ? 'active' : undefined}
          aria-current={language === lang ? 'true' : undefined}
          aria-label={`${prefix}${languageLabels[language]}`}
          onClick={(event) => handleLanguageClick(event, language)}
          key={language}
        >
          {languageLabels[language]}
        </a>
      ))}
    </div>
  );
}

export default LanguageToggle;
