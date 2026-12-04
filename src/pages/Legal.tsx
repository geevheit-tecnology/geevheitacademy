import { Link } from "react-router-dom";
import { FooterCredit } from "../components/FooterCredit";

import { legalLinks, supportEmail, termsVersion } from "../domain/legal";

const paragraphs = {
  termos: [
    "O GeevAcademyLog é um simulador educacional de logística. Use dados fictícios nas missões e mantenha suas credenciais protegidas.",
    "O plano informa preço e duração antes do Pix. O acesso pago começa após a confirmação e a renovação exige novo pagamento manual. Cancele em Minha assinatura para interromper novos pedidos e manter o período vigente.",
  ],
  privacidade: [
    "Usamos nome, e-mail e identificador da conta para autenticação e atendimento. Missões, configurações e resultados permitem salvar e retomar o treinamento. Os dados do Pix são usados para conferir o pagamento e liberar o acesso.",
    "O Firebase hospeda a identidade e os registros. A Vercel entrega o site. Recursos de mapa podem enviar buscas de localidades e coordenadas aos serviços de geocodificação e rota. Use localidades e informações fictícias quando possível.",
    "Em Minha conta, você pode exportar os registros disponíveis ao aluno ou solicitar correção e exclusão pelo canal abaixo. Alguns registros podem ser mantidos quando houver obrigação legal ou necessidade legítima, conforme avaliação do pedido.",
  ],
  cookies: [
    "O navegador armazena a sessão, preferências e rascunhos pendentes para autenticação e continuidade do treinamento. Limpar os dados do site pode encerrar a sessão e remover rascunhos ainda não sincronizados.",
    "O aplicativo usa armazenamento essencial. As categorias de desempenho e publicidade estão desativadas no aplicativo. Fontes e mapas recorrem a serviços externos quando usados.",
  ],
  reembolso: [
    "Em contratação pela internet, o consumidor pode exercer o direito de arrependimento em até sete dias, nos termos do art. 49 do Código de Defesa do Consumidor.",
    "Para solicitar reembolso, escreva ao contato abaixo com o e-mail da conta e a identificação do pedido. A equipe confere a solicitação e o pagamento antes de processar a devolução. Cancelar em Minha assinatura interrompe novos pedidos. Para devolver um Pix já pago, use o canal de reembolso.",
  ],
};

export function Legal({ page }: { page: keyof typeof paragraphs }) {
  return (
    <main className="panel legal-page">
      <Link to="/">Voltar ao início</Link>
      <h1>{legalLinks.find(([slug]) => slug === page)?.[1]}</h1>
      <p>Minuta para revisão. Versão {termsVersion}.</p>
      {paragraphs[page].map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      <p>
        Contato <a href={`mailto:${supportEmail}`}>{supportEmail}</a>
      </p>
      <FooterCredit />
    </main>
  );
}
