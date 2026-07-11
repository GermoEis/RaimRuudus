import { islandCopy } from '../data/islandCopy.js';

const et = islandCopy.et;
const en = islandCopy.en;

export const defaultHomePageData = {
  root: {
    props: {
      title: 'Räim Ruudus',
    },
  },
  content: [
    {
      type: 'HeroSection',
      props: {
        id: 'hero-initial',
        eyebrowEt: et.label,
        eyebrowEn: en.label,
        titleEt: et.h1,
        titleEn: en.h1,
        textEt: et.lead,
        textEn: en.lead,
        primaryLabelEt: et.menuCta,
        primaryLabelEn: en.menuCta,
        secondaryLabelEt: et.travelCta,
        secondaryLabelEn: en.travelCta,
        primaryLink: '',
        secondaryLink: '',
        alignment: 'left',
        variant: 'paper',
        image: null,
      },
    },
    {
      type: 'AboutSection',
      props: {
        id: 'about-initial',
        navLabelEt: 'Meist',
        navLabelEn: 'About',
        labelEt: et.label,
        labelEn: en.label,
        titleEt: et.aboutTitle,
        titleEn: en.aboutTitle,
        textEt: et.aboutText,
        textEn: en.aboutText,
      },
    },
    {
      type: 'RouteSection',
      props: {
        id: 'route-initial',
        navLabelEt: 'Kuidas tulla',
        navLabelEn: 'Getting here',
        transportTitleEt: et.route1,
        transportTitleEn: en.route1,
        openingTitleEt: et.route2,
        openingTitleEn: en.route2,
        openingTextEt: et.route2Text,
        openingTextEn: en.route2Text,
        openingTextSizePx: 14,
        exhibitionTitleEt: et.route3,
        exhibitionTitleEn: en.route3,
        exhibitionTextEt: et.route3Text,
        exhibitionTextEn: en.route3Text,
      },
    },
    {
      type: 'MenuSection',
      props: {
        id: 'menu-initial',
        navLabelEt: 'Baar',
        navLabelEn: 'Bar',
        labelEt: et.barLabel,
        labelEn: en.barLabel,
        titleEt: et.menuTitle,
        titleEn: en.menuTitle,
      },
    },
    {
      type: 'EventsSection',
      props: {
        id: 'events-initial',
        navLabelEt: 'Üritused',
        navLabelEn: 'Events',
        labelEt: et.eventsLabel,
        labelEn: en.eventsLabel,
        titleEt: et.eventsTitle,
        titleEn: en.eventsTitle,
        firstTagEt: et.eventTag1,
        firstTagEn: en.eventTag1,
        firstTitleEt: et.eventTitle1,
        firstTitleEn: en.eventTitle1,
        firstTextEt: et.eventText1,
        firstTextEn: en.eventText1,
        secondTagEt: et.eventTag2,
        secondTagEn: en.eventTag2,
        secondTitleEt: et.eventTitle2,
        secondTitleEn: en.eventTitle2,
        secondTextEt: et.eventText2,
        secondTextEn: en.eventText2,
      },
    },
    {
      type: 'LatestPostsSection',
      props: {
        id: 'posts-initial',
        navLabelEt: 'Postitused',
        navLabelEn: 'Updates',
        titleEt: 'Värske info saarelt',
        titleEn: 'Latest from the island',
        limit: 3,
        showDate: true,
        showImage: true,
        layout: 'cards',
      },
    },
    {
      type: 'GallerySection',
      props: {
        id: 'gallery-initial',
        navLabelEt: 'Galerii',
        navLabelEn: 'Gallery',
        titleEt: 'Hetked Räim Ruudusest ja Naissaarelt',
        titleEn: 'Moments from Räim Ruudus and Naissaar',
        limit: 8,
        layout: 'grid',
        showDescriptions: true,
      },
    },
    {
      type: 'LostFoundSection',
      props: {
        id: 'lost-found-initial',
        navLabelEt: 'Kaotatud/leitud asjad',
        navLabelEn: 'Lost/found items',
        labelEt: et.lostFoundLabel,
        labelEn: en.lostFoundLabel,
        titleEt: et.lostFoundTitle,
        titleEn: en.lostFoundTitle,
        textEt: et.lostFoundText,
        textEn: en.lostFoundText,
      },
    },
    {
      type: 'ContactSection',
      props: {
        id: 'contact-initial',
        navLabelEt: 'Kontakt',
        navLabelEn: 'Contact',
        labelEt: et.contactLabel,
        labelEn: en.contactLabel,
        titleEt: et.contactTitle,
        titleEn: en.contactTitle,
      },
    },
  ],
  zones: {},
};

export function cloneHomePageData(data = defaultHomePageData) {
  return JSON.parse(JSON.stringify(data));
}
