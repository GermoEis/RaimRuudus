import {
  PuckAboutSection,
  PuckContactSection,
  PuckEventsSection,
  PuckHeroSection,
  PuckImageTextSection,
  PuckLostFoundSection,
  PuckMenuSection,
  PuckPageRoot,
  PuckPracticalSection,
  PuckRouteSection,
  PuckSpacerSection,
  PuckTextSection,
} from '../../components/puck/PuckCoreSections.jsx';
import {
  PuckFacebookPostSection,
  PuckGallerySection,
  PuckLatestPostsSection,
} from '../../components/puck/PuckDynamicSections.jsx';

const text = (label) => ({ type: 'text', label });
const textarea = (label) => ({ type: 'textarea', label });

function localizedFields(label, key, multiline = false, contentEditable = false) {
  const field = multiline ? textarea : text;
  return {
    [`${key}Et`]: field(`${label} (eesti)`, contentEditable),
    [`${key}En`]: field(`${label} (inglise)`, contentEditable),
  };
}

const navigationFields = () => localizedFields('Vasaku menüü nimi', 'navLabel');

const yesNo = (label) => ({
  type: 'radio',
  label,
  options: [
    { label: 'Jah', value: true },
    { label: 'Ei', value: false },
  ],
});

const layoutOptions = [
  { label: 'Kaardid', value: 'cards' },
  { label: 'Nimekiri', value: 'list' },
];

export function createPuckConfig({ imageField } = {}) {
  const controlledImageField = imageField || { type: 'text', label: 'Pilt' };

  return {
    root: {
      label: 'Leht',
      fields: {
        title: text('Lehe nimi'),
      },
      defaultProps: { title: 'Räim Ruudus' },
      render: PuckPageRoot,
    },
    categories: {
      core: {
        title: 'Räim Ruudus',
        components: ['HeroSection', 'AboutSection', 'RouteSection', 'MenuSection', 'EventsSection', 'LostFoundSection', 'ContactSection'],
      },
      dynamic: {
        title: 'Dünaamiline sisu',
        components: ['LatestPostsSection', 'GallerySection', 'FacebookPostSection'],
      },
      extra: {
        title: 'Lisaplokid',
        components: ['TextSection', 'ImageTextSection', 'SpacerSection'],
      },
    },
    components: {
      HeroSection: {
        label: 'Avalehe päis',
        fields: {
          ...localizedFields('Väike ülatekst', 'eyebrow', false, true),
          ...localizedFields('Pealkiri', 'title', false, true),
          ...localizedFields('Kirjeldus', 'text', true, true),
          ...localizedFields('Menüünupu tekst', 'primaryLabel'),
          ...localizedFields('Teise nupu tekst', 'secondaryLabel'),
          primaryLink: text('Menüünupu link (soovi korral)'),
          secondaryLink: text('Teise nupu link (soovi korral)'),
          image: controlledImageField,
          alignment: { type: 'radio', label: 'Teksti joondus', options: [{ label: 'Vasakul', value: 'left' }, { label: 'Keskel', value: 'center' }] },
          variant: { type: 'select', label: 'Taust', options: [{ label: 'Hele paber', value: 'paper' }, { label: 'Roheline', value: 'green' }] },
        },
        defaultProps: { eyebrowEt: '', eyebrowEn: '', titleEt: '', titleEn: '', textEt: '', textEn: '', primaryLabelEt: 'Vaata menüüd', primaryLabelEn: 'View menu', secondaryLabelEt: 'Kuidas tulla', secondaryLabelEn: 'Getting here', primaryLink: '', secondaryLink: '', image: null, alignment: 'left', variant: 'paper' },
        render: PuckHeroSection,
      },
      AboutSection: {
        label: 'Meist',
        fields: { ...navigationFields(), ...localizedFields('Väike ülatekst', 'label', false, true), ...localizedFields('Pealkiri', 'title', false, true), ...localizedFields('Tekst', 'text', true, true) },
        defaultProps: { navLabelEt: 'Meist', navLabelEn: 'About', labelEt: '', labelEn: '', titleEt: '', titleEn: '', textEt: '', textEn: '' },
        render: PuckAboutSection,
      },
      RouteSection: {
        label: 'Transport ja lahtiolek',
        fields: {
          ...navigationFields(),
          ...localizedFields('Transpordi pealkiri', 'transportTitle', false, true),
          ...localizedFields('Lahtioleku pealkiri', 'openingTitle', false, true),
          ...localizedFields('Lahtioleku tekst', 'openingText', true, true),
          openingTextSizePx: { type: 'number', label: 'Lahtioleku teksti suurus (px)', min: 12, max: 24 },
          ...localizedFields('Näituse pealkiri', 'exhibitionTitle', false, true),
          ...localizedFields('Näituse tekst', 'exhibitionText', true, true),
        },
        defaultProps: { navLabelEt: 'Kuidas tulla', navLabelEn: 'Getting here', transportTitleEt: '', transportTitleEn: '', openingTitleEt: '', openingTitleEn: '', openingTextEt: '', openingTextEn: '', openingTextSizePx: 14, exhibitionTitleEt: '', exhibitionTitleEn: '', exhibitionTextEt: '', exhibitionTextEn: '' },
        render: PuckRouteSection,
      },
      MenuSection: {
        label: 'Menüü ja kokteilikaart',
        fields: { ...navigationFields(), ...localizedFields('Väike ülatekst', 'label', false, true), ...localizedFields('Pealkiri', 'title', false, true) },
        defaultProps: { navLabelEt: 'Baar', navLabelEn: 'Bar', labelEt: 'Baar', labelEn: 'Bar', titleEt: 'Menüü ja kokteilikaart', titleEn: 'Menu and cocktail card' },
        render: PuckMenuSection,
      },
      EventsSection: {
        label: 'Üritused',
        fields: {
          ...navigationFields(),
          ...localizedFields('Väike ülatekst', 'label', false, true),
          ...localizedFields('Pealkiri', 'title', false, true),
          ...localizedFields('Esimese kaardi märksõna', 'firstTag'),
          ...localizedFields('Esimese kaardi pealkiri', 'firstTitle', false, true),
          ...localizedFields('Esimese kaardi tekst', 'firstText', true, true),
          ...localizedFields('Teise kaardi märksõna', 'secondTag'),
          ...localizedFields('Teise kaardi pealkiri', 'secondTitle', false, true),
          ...localizedFields('Teise kaardi tekst', 'secondText', true, true),
        },
        defaultProps: { navLabelEt: 'Üritused', navLabelEn: 'Events', labelEt: '', labelEn: '', titleEt: '', titleEn: '', firstTagEt: '', firstTagEn: '', firstTitleEt: '', firstTitleEn: '', firstTextEt: '', firstTextEn: '', secondTagEt: '', secondTagEn: '', secondTitleEt: '', secondTitleEn: '', secondTextEt: '', secondTextEn: '' },
        render: PuckEventsSection,
      },
      LatestPostsSection: {
        label: 'Viimased postitused',
        fields: {
          ...navigationFields(),
          ...localizedFields('Pealkiri', 'title', false, true),
          limit: { type: 'number', label: 'Postituste arv', min: 1, max: 12 },
          showDate: yesNo('Näita kuupäeva'),
          showImage: yesNo('Näita kaanepilti'),
          layout: { type: 'select', label: 'Paigutus', options: layoutOptions },
        },
        defaultProps: { navLabelEt: 'Postitused', navLabelEn: 'Updates', titleEt: 'Värske info saarelt', titleEn: 'Latest from the island', limit: 3, showDate: true, showImage: true, layout: 'cards' },
        render: PuckLatestPostsSection,
      },
      GallerySection: {
        label: 'Galerii',
        fields: {
          ...navigationFields(),
          ...localizedFields('Pealkiri', 'title', false, true),
          limit: { type: 'number', label: 'Piltide arv', min: 1, max: 24 },
          layout: { type: 'select', label: 'Paigutus', options: [{ label: 'Ruudustik', value: 'grid' }, { label: 'Mosaiik', value: 'mosaic' }] },
          showDescriptions: yesNo('Näita kirjeldusi'),
        },
        defaultProps: { navLabelEt: 'Galerii', navLabelEn: 'Gallery', titleEt: 'Galerii', titleEn: 'Gallery', limit: 8, layout: 'grid', showDescriptions: true },
        render: PuckGallerySection,
      },
      PracticalSection: {
        label: 'Hea teada / küsimused',
        fields: {
          ...navigationFields(),
          ...localizedFields('Soovi korral pealkiri', 'title', false, true),
          layout: { type: 'radio', label: 'Küsimuste paigutus', options: [{ label: 'Üks veerg', value: 'one' }, { label: 'Kaks veergu', value: 'two' }, { label: 'Kolm veergu', value: 'three' }] },
        },
        defaultProps: { navLabelEt: 'Hea teada', navLabelEn: 'Good to know', titleEt: '', titleEn: '', layout: 'two' },
        render: PuckPracticalSection,
      },
      LostFoundSection: {
        label: 'Kaotatud ja leitud asjad',
        fields: { ...navigationFields(), ...localizedFields('Väike ülatekst', 'label', false, true), ...localizedFields('Pealkiri', 'title', false, true), ...localizedFields('Tekst', 'text', true, true) },
        defaultProps: { navLabelEt: 'Kaotatud/leitud asjad', navLabelEn: 'Lost/found items', labelEt: '', labelEn: '', titleEt: '', titleEn: '', textEt: '', textEn: '' },
        render: PuckLostFoundSection,
      },
      ContactSection: {
        label: 'Kontakt ja asukoht',
        fields: { ...navigationFields(), ...localizedFields('Väike ülatekst', 'label', false, true), ...localizedFields('Pealkiri', 'title', false, true) },
        defaultProps: { navLabelEt: 'Kontakt', navLabelEn: 'Contact', labelEt: 'Kontakt', labelEn: 'Contact', titleEt: '', titleEn: '' },
        render: PuckContactSection,
      },
      TextSection: {
        label: 'Tekstiplokk',
        fields: {
          ...navigationFields(),
          ...localizedFields('Väike ülatekst', 'label', false, true),
          ...localizedFields('Pealkiri', 'title', false, true),
          ...localizedFields('Tekst', 'text', true, true),
          variant: { type: 'select', label: 'Taust', options: [{ label: 'Hele', value: 'paper' }, { label: 'Liivakarva', value: 'sand' }, { label: 'Roheline', value: 'green' }] },
        },
        defaultProps: { navLabelEt: 'Info', navLabelEn: 'Info', labelEt: '', labelEn: '', titleEt: '', titleEn: '', textEt: '', textEn: '', variant: 'paper' },
        render: PuckTextSection,
      },
      ImageTextSection: {
        label: 'Pilt ja tekst',
        fields: {
          ...navigationFields(),
          image: controlledImageField,
          imagePosition: { type: 'radio', label: 'Pildi asukoht', options: [{ label: 'Vasakul', value: 'left' }, { label: 'Paremal', value: 'right' }] },
          ...localizedFields('Väike ülatekst', 'label'),
          ...localizedFields('Pealkiri', 'title', false, true),
          ...localizedFields('Tekst', 'text', true, true),
          ...localizedFields('Nupu tekst', 'buttonLabel'),
          buttonLink: text('Nupu link'),
        },
        defaultProps: { navLabelEt: 'Info', navLabelEn: 'Info', image: null, imagePosition: 'left', labelEt: '', labelEn: '', titleEt: '', titleEn: '', textEt: '', textEn: '', buttonLabelEt: '', buttonLabelEn: '', buttonLink: '' },
        render: PuckImageTextSection,
      },
      FacebookPostSection: {
        label: 'Facebooki postitus',
        fields: { ...navigationFields(), ...localizedFields('Pealkiri', 'title', false, true), facebookUrl: text('Facebooki postituse URL'), showEmbed: yesNo('Näita postitust lehel') },
        defaultProps: { navLabelEt: 'Facebook', navLabelEn: 'Facebook', titleEt: '', titleEn: '', facebookUrl: '', showEmbed: true },
        render: PuckFacebookPostSection,
      },
      SpacerSection: {
        label: 'Tühi vahe',
        fields: { size: { type: 'radio', label: 'Vahe suurus', options: [{ label: 'Väike', value: 'small' }, { label: 'Keskmine', value: 'medium' }, { label: 'Suur', value: 'large' }] } },
        defaultProps: { size: 'medium' },
        render: PuckSpacerSection,
      },
    },
  };
}

export const publicPuckConfig = createPuckConfig();
