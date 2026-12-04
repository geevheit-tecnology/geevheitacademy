import { Link } from "react-router-dom";
import { legalLinks, supportEmail } from "../domain/legal";

export function FooterCredit() {
  return (
    <div className="developer-credit">
      <p>
        © 2026 — Desenvolvido por{" "}
        <a
          href="https://geevheith-site.vercel.app/"
          target="_blank"
          rel="noopener noreferrer"
          className="credit-link"
        >
          Geevheit Software Tecnology
        </a>
        {" · "}
        <a
          href="https://geevheith-site.vercel.app/"
          target="_blank"
          rel="noopener noreferrer"
          className="credit-link"
        >
          Contato & Suporte
        </a>
      </p>
      <p>
        [Geevheit Software Solutions] · [CNPJ] · [Endereço] ·{" "}
        <a href={`mailto:${supportEmail}`}>[{supportEmail}]</a>
      </p>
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
