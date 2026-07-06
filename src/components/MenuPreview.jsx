import { getMenuAssets } from '../data/menu.js';

const copy = {
  et: {
    aria: 'Räim Ruudus menüü ja hinnakiri',
    eyebrow: 'Menüü / hinnakiri',
    pdfButton: 'Men\u00fc\u00fc',
    pdfAria: 'Ava Räim Ruudus menüü PDF uues aknas',
    cocktailButton: 'Kokteilikaart',
    cocktailAria: 'Ava Räim Ruudus kokteilikaart uues aknas',
    pdfTitle: 'Räim Ruudus menüü PDF',
    pageTitle: 'Räim Ruudus menüü PDF, leht',
    pageImageAlt: 'Räim Ruudus menüü leht',
  },
  en: {
    aria: 'Räim Ruudus menu and price list',
    eyebrow: 'Menu / price list',
    pdfButton: 'Menu',
    pdfAria: 'Open the Räim Ruudus menu PDF in a new window',
    cocktailButton: 'Cocktail card',
    cocktailAria: 'Open the Räim Ruudus cocktail card in a new window',
    pdfTitle: 'Räim Ruudus menu PDF',
    pageTitle: 'Räim Ruudus menu PDF, page',
    pageImageAlt: 'Räim Ruudus menu page',
  },
};

function MenuPreview({ assets, compact = false, lang = 'et' }) {
  const activeCopy = copy[lang] || copy.et;
  const activeAssets = assets || getMenuAssets(lang);

  return (
    <section className={compact ? 'menu-preview menu-preview-compact' : 'menu-preview'} aria-label={activeCopy.aria}>
      <div className="menu-preview-heading">
        <div>
          <p className="eyebrow">{activeCopy.eyebrow}</p>
        </div>
        <div className="menu-preview-actions">
          <a className="button button-secondary" href={activeAssets.pdf} target="_blank" rel="noreferrer" aria-label={activeCopy.pdfAria}>
            {activeCopy.pdfButton}
          </a>
          {activeAssets.cocktailPdf && (
            <a className="button button-secondary" href={activeAssets.cocktailPdf} target="_blank" rel="noreferrer" aria-label={activeCopy.cocktailAria}>
              {activeCopy.cocktailButton}
            </a>
          )}
        </div>
      </div>
      <div className="menu-preview-documents" aria-label={activeCopy.pdfTitle}>
        {activeAssets.pages.map((pagePdf, index) => {
          const page = index + 1;

          return (
            <div className="menu-preview-document" key={page}>
              <iframe
                title={`${activeCopy.pageTitle} ${page}`}
                src={`${pagePdf}#zoom=page-fit&view=Fit&toolbar=0&navpanes=0&scrollbar=0`}
                loading="lazy"
                scrolling="no"
                tabIndex="-1"
              />
            </div>
          );
        })}
      </div>
      {activeAssets.pageImages?.length > 0 && (
        <div className="menu-preview-images" aria-label={activeCopy.pdfTitle}>
          {activeAssets.pageImages.map((pageImage, index) => {
            const page = index + 1;
            const pagePdf = activeAssets.pages[index] || activeAssets.pdf;

            return (
              <a className="menu-preview-image-link" href={pagePdf} target="_blank" rel="noreferrer" key={page}>
                <img src={pageImage} alt={`${activeCopy.pageImageAlt} ${page}`} loading="lazy" />
              </a>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default MenuPreview;
