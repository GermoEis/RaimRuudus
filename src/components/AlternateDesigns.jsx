import ContactForm from './ContactForm.jsx';
import logo from '../assets/raim-ruudus-logo-transparent.png';
import { defaultContent } from '../data/contentStore.js';
import { menuAssets } from '../data/menu.js';

const homeHref = import.meta.env.BASE_URL || '/';

function LogoBlock() {
  return <a className="alt-logo" href={homeHref} aria-label="Räim Ruudus avaleht"><img src={logo} alt="Räim Ruudus" /></a>;
}

export function PosterDesign({ content = defaultContent, lang = 'et' }) {
  const { siteConfig, drinkCategories } = content;

  return (
    <div className="poster-design">
      <header className="poster-hero" id="top">
        <div className="poster-brand"><LogoBlock /><p>Naissaar · baar · näitus · üritused</p></div>
        <div className="poster-title"><span>Väike baar suure mere ääres</span><h1>Väike baar suure mere ääres.</h1></div>
        <aside className="poster-info-card"><strong>{siteConfig.openingInfo.title}</strong><p>{siteConfig.openingInfo.exhibition}</p><a href="#poster-contact">Võta ühendust</a></aside>
      </header>
      <main>
        <section className="poster-intro">
          <p>Räim Ruudus on rahulik saarepeatus külma joogi, meretuule ja lihtsa olemise jaoks. Siia sobivad saarekülalised, pered, sõbrad ja neljajalgsed kaaslased.</p>
          <div className="poster-actions"><a href="#poster-events">Korralda üritus</a><a href={menuAssets.pdf} target="_blank" rel="noreferrer">Ava menüü</a><a href={siteConfig.travel.url} target="_blank" rel="noreferrer">Laeva info</a></div>
        </section>
        <section className="poster-menu" id="poster-menu">
          <div className="poster-section-title"><span>Baar</span><h2>Joogitahvel</h2></div>
          <div className="poster-menu-list">{drinkCategories.map((category) => <article key={category.title}><div><h3>{category.title}</h3><p>{category.description}</p></div><strong>{category.price}</strong></article>)}</div>
        </section>
        <section className="poster-exhibition"><div><span>Meri tõi</span><h2>Leitud esemed ja nende lood.</h2><p>Väike näitus mere poolt Naissaarele kantud esemetest. Pilet 2 €, külastus baari lahtioleku aegadel või kokkuleppel.</p></div><div className="poster-object-grid"><span>Klaas</span><span>Köis</span><span>Puit</span></div></section>
        <section className="poster-events" id="poster-events">
          <div className="poster-section-title"><span>Üritused</span><h2>Korralda oma sündmus Naissaarel</h2></div>
          <div className="poster-timeline">
            <article><time>Sinu kuupäev</time><div><h3>Sünnipäev, suvepäev või oma pidu</h3><p>Kirjuta meile, räägi oma plaanist ja leiame koos sobiva lahenduse Naissaare rahulikus saareõhkkonnas.</p></div><a href="#poster-contact">Küsi pakkumist</a></article>
            <article><time>Võimalused</time><div><h3>Baar, grill ja näitus</h3><p>Meie juures saab pidada väiksemaid eraüritusi, grilliõhtuid, sõprade kokkutulekuid ja firma suvepäevi.</p></div><a href="#poster-contact">Võta ühendust</a></article>
          </div>
        </section>
        <section className="poster-forms" id="poster-contact"><div><h2>Kirjuta meile</h2><p>Küsi lahtioleku, külastuse või eraürituse korraldamise kohta. Vastame esimesel võimalusel.</p></div><ContactForm lang={lang} /></section>
      </main>
    </div>
  );
}
