const etMenuPdf = new URL('../../raim_ruudus_menüü.pdf', import.meta.url).href;
const enMenuPdf = new URL('../../raim_ruudus_menu_en.pdf', import.meta.url).href;
const etMenuPage1Pdf = new URL('../../raim_ruudus_menu_et_page_1.pdf', import.meta.url).href;
const etMenuPage2Pdf = new URL('../../raim_ruudus_menu_et_page_2.pdf', import.meta.url).href;
const enMenuPage1Pdf = new URL('../../raim_ruudus_menu_en_page_1.pdf', import.meta.url).href;
const enMenuPage2Pdf = new URL('../../raim_ruudus_menu_en_page_2.pdf', import.meta.url).href;
const cocktailMenuPdf = new URL('../../Raim_Ruudus_Kokteilikaart_A4(1).pdf', import.meta.url).href;
const publicAsset = (path) => `${import.meta.env.BASE_URL}${path}`;

const menuAssetSets = {
  et: {
    pdf: etMenuPdf,
    cocktailPdf: cocktailMenuPdf,
    pages: [etMenuPage1Pdf, etMenuPage2Pdf],
    pageImages: [publicAsset('menu-et-page-1.png'), publicAsset('menu-et-page-2.png')],
  },
  en: {
    pdf: enMenuPdf,
    cocktailPdf: cocktailMenuPdf,
    pages: [enMenuPage1Pdf, enMenuPage2Pdf],
    pageImages: [publicAsset('menu-en-page-1.png'), publicAsset('menu-en-page-2.png')],
  },
};

export const menuAssets = menuAssetSets.et;

export function getMenuAssets(lang = 'et') {
  return menuAssetSets[lang] || menuAssetSets.et;
}
