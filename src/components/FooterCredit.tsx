import { Link } from "react-router-dom";
import { legalLinks, supportEmail } from "../domain/legal";

export function FooterCredit() {
  return (
    <div className="developer-credit">
      <div className="developer-credit-main">
        <span>
          © 2026 <strong>AcademyLog</strong> · Desenvolvido por{" "}
          <a
            href="https://geevheith-site.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="credit-link"
          >
            Geevheit
          </a>
        </span>
        <span className="credit-sep" aria-hidden="true">
          ·
        </span>
        <a
          href={`mailto:${supportEmail}`}
          className="credit-link"
        >
          Suporte: {supportEmail}
        </a>
      </div>
      <nav aria-label="Informações legais" className="legal-links">
        {legalLinks.map(([slug, name]) => (
          <Link key={slug} to={`/${slug}`}>
            {name}
          </Link>
        ))}
      </nav>
    </div>
  );
}
