# Räim Ruudus koduleht

React + Vite projekt Naissaarel asuvale baarile Räim Ruudus.

## Käivitamine

Kõige lihtsam Windowsis:

```text
kaivita.bat
```

Käsitsi:

```bash
pnpm install
pnpm run dev
```

Tootmisversiooni kontroll:

```bash
pnpm run build
pnpm run preview
```

## Deploy

Leht on seadistatud GitHub Pagesi ja custom domeeni `https://www.raimruudus.ee` jaoks. Deploy workflow asub failis `.github/workflows/deploy.yml` ning `public/CNAME` säilitab custom domeeni iga deploy järel.

GitHubi repo seadetes lisa:

- Actions variable `VITE_SUPABASE_URL`;
- Actions secret `VITE_SUPABASE_PUBLISHABLE_KEY`.

Seejärel käivitub deploy iga `main` harusse push'i järel. Supabase publishable key on brauseris kasutamiseks mõeldud võti; tegeliku ligipääsu piiravad SQL-failis olevad RLS-poliitikad. `service_role` võtit ei kasutata.

## Vaikimisi kujundus

Vaikimisi avaleht renderdatakse Pucki avaldatud leheandmetest. Kui Supabase'is ei ole veel avaldatud versiooni, kasutatakse failis `src/puck/defaultHomePageData.js` olevat senise avalehega samaväärset algseisu.

Lisavaated arenduseks:

- `/?design=poster`
- `/?design=classic`
- `/?design=tavaline`

## Kontakt ja vormid

Kontaktandmed ning vormi seadistus asuvad failis `src/data/siteConfig.js`.

Praegu on kontaktvorm seadistatud Formspree kaudu:

```js
forms: {
  provider: 'formspree',
  formspreeEndpoint: 'https://formspree.io/f/mzdlgjbq',
  debugLocalStorage: false,
  contactFormName: 'contact',
}
```

Formspree linked email peab olema Formspree keskkonnas kinnitatud ja notification/recipient seadetes aktiivne. Koodis olev endpoint ei ole salasõna.

Tootmisversioon ei salvesta kasutajate päringuid `localStorage`-isse. Arenduses salvestatakse debug-kirjeid ainult siis, kui `debugLocalStorage: true`.

## Sisu muutmine

Peamised sisufailid:

- `src/data/siteConfig.js` - kontakt, domeen, lahtioleku info, laevainfo, analytics;
- `src/data/islandCopy.js` - avalehe algsed tekstid eesti ja inglise keeles;
- `src/data/faq.js` - praktilise info küsimused ja vastused;
- `src/data/drinks.js` - joogikategooriad;
- `src/data/menu.js` - PDF-menüü failide viited.

## Supabase CMS

Olemasolev `supabase-setup.sql` loob admini ja üldise `site_content` tabeli. Uute funktsioonide jaoks käivita Supabase SQL Editoris lisaks kogu fail `supabase-cms-migration.sql`.

Migratsioon loob:

- `pages` - visuaalse redaktori eraldi mustand ja avaldatud leheversioon;
- `page_sections` - varasema paigutushalduse tabel, mida uus avaleht enam ei kasuta;
- `gallery_images` - galerii metaandmed;
- `posts` - mustandid, avaldatud ja peidetud postitused;
- `post_images` - postituste lisapildid;
- avaliku Storage bucket'i `gallery`;
- indeksid, triggerid ja RLS-poliitikad.

Admini kirjutamisõigus antakse ainult kasutajale, kelle e-post on `admin_users` tabelis. Avalik leht saab lugeda ainult `pages.published_data` veergu, nähtavaid galeriipilte ja avaldatud postitusi. `draft_data` jääb administraatorile.

Pärast migratsiooni käivitamist ava `/admin` ja kasuta vaateid:

- `Muuda veebilehte` plokkide lisamiseks, muutmiseks, kopeerimiseks, kustutamiseks ja lohistamiseks;
- `Galerii` piltide üleslaadimiseks ja järjestamiseks;
- `Postitused` uudiste, kaanepildi, lisapiltide ja Facebooki lingi haldamiseks;
- `Seaded` kontaktide, sotsiaalmeedia, transpordilinkide ja KKK haldamiseks.

Visuaalses redaktoris `Salvesta mustand` ei muuda avalikku lehte. `Eelvaade` näitab mustandit eraldi ning alles `Avalda` kirjutab sama versiooni avalikule lehele. Pucki väljad lubavad ainult kontrollitud sisutüüpe; suvalist HTML-i ega CSS-i sisestada ei saa.

Kui vana `page_sections` tabelit enam kindlasti vaja ei ole, võib hiljem eraldi käivitada faili `supabase-optional-remove-page-sections.sql`. Seda ei tehta põhimigratsioonis automaatselt.

Galerii lubab JPEG-, PNG- ja WebP-faile suurusega kuni 10 MB. Failid saavad alati unikaalse nime ja neid ei salvestata andmebaasi base64 kujul.

## Postituste URL-id

Avaldatud postituse detailvaade kasutab aadressi `/postitus/postituse-slug`. GitHub Pagesi `public/404.html` suunab otselingi SPA-le, seega detailvaade töötab ka brauseris otse avades.

Facebooki MVP võimaldab lisada postitusele Facebooki URL-i ning soovi korral embed'i. Tavaline link jääb alati nähtavaks. Täieliku Meta Graph API integratsiooni nõuded on failis `docs/facebook-integration.md`.

## Keskkonnamuutujad

Kopeeri `.env.example` fail nimega `.env.local` ja täida:

```text
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key
```

`.env.local` on gitist välja jäetud. Frontendis ei tohi kasutada Supabase `service_role` võtit ega Meta access token'it.

## Menüüd

Menüü kuvatakse PDF-failidena komponendis `src/components/MenuPreview.jsx`.
Telefonis kasutatakse iOS-i PDF-embed lõikumise vältimiseks samadest PDF-idest renderdatud PNG eelvaateid.

Kasutusel olevad PDF-id:

- `raim_ruudus_menu_et_page_1.pdf`
- `raim_ruudus_menu_et_page_2.pdf`
- `raim_ruudus_menu_en_page_1.pdf`
- `raim_ruudus_menu_en_page_2.pdf`
- `raim_ruudus_menüü.pdf`
- `raim_ruudus_menu_en.pdf`

Telefonivaate eelvaatepildid:

- `public/menu-et-page-1.png`
- `public/menu-et-page-2.png`
- `public/menu-en-page-1.png`
- `public/menu-en-page-2.png`

## SEO ja jagamine

Olulised failid:

- `index.html` - meta title, description, Open Graph, Twitter card, structured data;
- `public/sitemap.xml` - sitemap ja hreflang URL-id;
- `public/robots.txt` - sitemap viide;
- `public/og-image.jpg` - jagamispilt;
- `public/favicon.svg` ja `public/apple-touch-icon.png` - lehe ikoonid.

## Analytics

Privaatsõbralik analytics on vaikimisi välja lülitatud.

Seadistus asub `src/data/siteConfig.js` väljal `analytics`.

Toetatud variandid:

- `provider: 'none'`
- `provider: 'plausible'`
- `provider: 'goatcounter'`

Plausible näide:

```js
analytics: {
  provider: 'plausible',
  domain: 'www.raimruudus.ee',
  scriptUrl: '',
}
```

## Enne avaldamist kontrolli käsitsi

- Formspree päris saatmine ja linked email teavitus.
- GitHub Pages custom domain ja DNS.
- PDF-menüü iPhone/Safari brauseris.
- Facebook/Messenger/LinkedIn jagamise eelvaade.
- Adminis mustandi salvestamine, eelvaade, avaldamine ja avaldatud versiooni taastamine.
- Avalehe arvuti- ja telefonivaade pärast Pucki avaldamist.
- `pnpm run build`.
