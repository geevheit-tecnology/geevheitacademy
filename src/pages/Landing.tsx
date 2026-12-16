import { Brand } from "../components/Brand";
import { useEffect } from "react";
import { currency, useBilling } from "../services/billing";
import { FooterCredit } from "../components/FooterCredit";
import {
  ArrowRight,
  ChartNoAxesCombined,
  Check,
  MoveUpRight,
  Route,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { Link } from "react-router-dom";
import { TrainingCarousel, TrainingTicker } from "../components/LandingTraining";
import "./Landing.css";
import { AnimatedRoutePreview } from "../components/AnimatedRoutePreview";

export function Landing() {
  const { config, loading, error, admin } = useBilling();

  useEffect(() => {
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) return;
    const elements = document.querySelectorAll(".reveal-on-scroll");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -20px 0px" },
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <header className="public-header">
        <Brand />
        <nav>
          <a href="#metodo">Como funciona</a>
          <a href="#aprendizado">O que você aprende</a>
          <a href="#assinatura">Planos</a>
          <Link to="/manual">Manual de treinamento</Link>
          <a
            href="https://geevheith-site.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Contato
          </a>
        </nav>
        <Link className="small-button" to={admin ? "/admin" : "/login"}>
          {admin ? "Painel do Administrador" : "Acessar plataforma"}{" "}
          <ArrowRight size={16} />
        </Link>
      </header>
      <main className="marketing-main">
        <section className="hero">
          <div className="hero-copy">
            <span className="pill">
              Simulador de logística
            </span>
            <h1>
              Treine uma operação de <em>transporte completa.</em>
            </h1>
            <p>
              Negocie o frete, planeje a rota e acompanhe a entrega. Ao final,
              veja como suas decisões afetaram prazo, custo e margem.
            </p>
            <div className="actions">
              <Link className="primary" to="/cadastro">
                Testar grátis por 3 dias <ArrowRight size={18} />
              </Link>
              <a className="text-link" href="#metodo">
                Conhecer o simulador <MoveUpRight size={17} />
              </a>
            </div>
            <div className="hero-proof">
              <span>
                <ShieldCheck size={18} /> Ambiente seguro para aprender
              </span>
              <span>
                <Check size={18} /> Sem cartão e sem cobrança automática
              </span>
            </div>
          </div>
          <div className="hero-visual">
            <div className="visual-top">
              <span>
                <i /> CENTRAL DE OPERAÇÕES
              </span>
              <span className="tag">Treinamento</span>
            </div>
            <div className="visual-title">
              <div>
                <small>MISSÃO EM DESTAQUE</small>
                <h3>Expresso Sudeste</h3>
                <p>
                  São Paulo <ArrowRight size={14} /> Rio de Janeiro
                </p>
              </div>
              <span className="round-icon">
                <Truck />
              </span>
            </div>
            <AnimatedRoutePreview />
            <div className="visual-metrics">
              <div>
                <small>Distância planejada</small>
                <strong>
                  485 <span>km</span>
                </strong>
              </div>
              <div>
                <small>Etapas da operação</small>
                <strong>
                  40 <span>etapas</span>
                </strong>
              </div>
              <div>
                <small>Seu próximo passo</small>
                <strong className="metric-small">
                  Planejar a rota <ArrowRight size={18} />
                </strong>
              </div>
            </div>
            <div className="floating-note">
              <ShieldCheck />
              <div>
                <b>Simulação de treinamento</b>
                <small>Dados e documentos de treinamento.</small>
              </div>
            </div>
          </div>
        </section>
        <TrainingTicker />
        <section className="section reveal-on-scroll" id="metodo">
          <div className="section-title">
            <div>
              <span className="eyebrow">APRENDIZADO QUE SAI DO PAPEL</span>
              <h2>
                Entenda o processo.
                <br />
                Assuma o controle.
              </h2>
            </div>
            <p>
              Mais do que acompanhar um caminhão no mapa, entenda o impacto de
              cada escolha sobre prazo, segurança e rentabilidade.
            </p>
          </div>
          <div className="feature-grid">
            {[
              {
                icon: Route,
                title: "Planeje com critério",
                text: "Negocie o frete, escolha a rota e confira o orçamento antes da partida.",
              },
              {
                icon: Truck,
                title: "Opere com confiança",
                text: "Confira documentos, libere o veículo e resolva ocorrências durante a viagem.",
              },
              {
                icon: ChartNoAxesCombined,
                title: "Aprenda com o resultado",
                text: "Feche a operação e descubra como suas decisões impactaram custos e desempenho.",
              },
            ].map((f) => (
              <article className="feature-card" key={f.title}>
                <div>
                  <f.icon />
                </div>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="learning section reveal-on-scroll" id="aprendizado">
          <div>
            <span className="eyebrow">DA TEORIA À DECISÃO</span>
            <h2>
              O caminho completo
              <br />
              para uma boa operação.
            </h2>
            <p>
              Cenários com três níveis de dificuldade e parâmetros editáveis
              para diferentes treinamentos.
            </p>
            <Link className="primary" to="/cadastro">
              Criar minha primeira missão <ArrowRight size={18} />
            </Link>
          </div>
          <TrainingCarousel />
        </section>
        <section className="section training-benefits reveal-on-scroll" id="treine-sua-equipe">
          <span className="eyebrow">
            TREINAMENTO PARA A ROTINA DA SUA EMPRESA
          </span>
          <h2>Pratique antes de colocar a operação em risco.</h2>
          <p>
            Treine decisões comerciais e operacionais em um cenário seguro. A
            equipe entende como uma negociação influencia a margem, como um
            atraso afeta a entrega e como registrar a solução.
          </p>
          <div className="feature-grid">
            {[
              [
                "Escolha o foco",
                "12 processos comerciais, 10 de transporte ou o ciclo completo com 40.",
              ],
              [
                "Aumente a dificuldade",
                "Comece pelo fluxo guiado e evolua para desafios de documentos, custos, pane e comprovante.",
              ],
              [
                "Transforme o resultado em ação",
                "Use os registros e o relatório para discutir decisões, alinhar procedimentos e repetir o treino.",
              ],
            ].map(([title, text]) => (
              <article className="feature-card" key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
          <Link className="text-link" to="/manual">
            Ler o manual e preparar minha equipe <ArrowRight size={17} />
          </Link>
        </section>
        <section className="section commercial-offer reveal-on-scroll" id="assinatura">
          <div>
            <span className="eyebrow">COMECE COM 3 DIAS GRÁTIS</span>
            <h2>
              {!loading && !error && config.enabled
                ? config.name
                : "Sua equipe pronta para a próxima operação."}
            </h2>
            <p>
              Explore os três modos de treinamento. Se quiser continuar depois do teste,
              você pode contratar por Pix manual.
            </p>
            <ul>
              <li>Comercial, transporte ou operação completa</li>
              <li>Três níveis com desafios progressivos</li>
              <li>Negociação simulada, mapa, registros e relatório</li>
            </ul>
            <Link className="primary" to="/cadastro">
              Criar conta e testar por 3 dias <ArrowRight size={18} />
            </Link>
          </div>
          <div className="commercial-price">
            <span>Após o período gratuito</span>
            {!loading && !error && config.enabled ? (
              <>
                <strong>{currency(config.priceCents)}</strong>
                <span>por {config.days} dias de acesso</span>
                <p>
                  Pagamento por Pix, liberado após conferência. Renove somente
                  quando quiser continuar.
                </p>
                <Link className="secondary" to="/app/assinatura">
                  Ver minha assinatura
                </Link>
              </>
            ) : (
              <>
                <strong>Valores em definição</strong>
                <p>
                  Os valores serão disponibilizados pelo administrador antes de
                  qualquer contratação. Você não será cobrado ao criar a conta.
                </p>
              </>
            )}
            <small>
              Cancele pelo seu perfil de assinatura. O acesso vigente permanece
              até o vencimento.
            </small>
          </div>
        </section>
        <section className="section platform-evolution reveal-on-scroll">
          <span className="eyebrow">UMA PLATAFORMA EM EVOLUÇÃO</span>
          <h2>Cada vez mais perto da rotina de uma transportadora.</h2>
          <p>
            Hoje você treina o ciclo de uma ordem de transporte. A visão de
            evolução inclui cenários mais detalhados, operações simultâneas e
            novos exercícios para aproximar a aprendizagem da rotina da sua
            empresa. Recursos futuros serão apresentados conforme forem
            disponibilizados.
          </p>
        </section>
      </main>
      <footer className="site-footer">
        <div className="site-footer-top">
          <div className="site-footer-brand">
            <Brand />
            <p>
              Preparando pessoas. Movendo conhecimento em operações logísticas
              reais, do comercial ao fechamento financeiro.
            </p>
          </div>
          <nav className="site-footer-links" aria-label="Links do rodapé">
            <Link to="/manual">Manual de treinamento</Link>
            <Link to="/ajuda">Central de ajuda</Link>
            <Link to="/app/assinatura">Assinatura e Pix</Link>
            <a
              href="https://geevheith-site.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-external-link"
            >
              Fale Conosco <MoveUpRight size={14} />
            </a>
            {admin && <Link to="/admin">Administração</Link>}
            <a href="#">Voltar ao topo ↑</a>
          </nav>
        </div>
        <div className="site-footer-bottom">
          <small className="site-footer-disclaimer">
            Simulação educacional. Não representa rastreamento, emissão fiscal
            ou conformidade legal.
          </small>
          <FooterCredit />
        </div>
      </footer>
    </>
  );
}
