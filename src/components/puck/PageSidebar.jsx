import LanguageToggle from '../LanguageToggle.jsx';
import logo from '../../assets/raim-ruudus-logo-transparent.png';

export default function PageSidebar({ lang = 'et', onLanguageChange, runtime }) {
  const homeHref = import.meta.env.BASE_URL || '/';
  return (
    <aside className="map-sidebar">
      <a className="alt-logo" href={homeHref} aria-label="Räim Ruudus avaleht"><img src={logo} alt="Räim Ruudus" /></a>
      <p>{runtime.copy.sidebarText}</p>
      <LanguageToggle lang={lang} onLanguageChange={onLanguageChange} className="language-toggle-sidebar" />
      <nav aria-label={runtime.copy.navAria}>
        {runtime.navItems.map((item) => <a href={`#${item.anchor}`} key={item.id}><span>{item.label}</span></a>)}
      </nav>
    </aside>
  );
}
