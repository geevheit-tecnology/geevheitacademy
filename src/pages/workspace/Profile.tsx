import { useState } from "react";
import { supportEmail } from "../../domain/legal";
import { exportAccountData } from "../../services/accountData";
import { useOutletContext } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthContext";
import {
  errorMessage,
  logout,
  resetPassword,
} from "../../features/auth/authService";
import { type WorkspaceContext } from "./shared";

export function Profile() {
  const { user } = useAuth();
  const { setMessage } = useOutletContext<WorkspaceContext>();
  const [exporting, setExporting] = useState(false);
  async function download() {
    if (!user || exporting) return;
    setExporting(true);
    try {
      await exportAccountData(user);
      setMessage("Exportação gerada.");
    } catch {
      setMessage(
        "Não foi possível exportar seus dados. Verifique a conexão e tente novamente.",
      );
    } finally {
      setExporting(false);
    }
  }
  return (
    <section className="panel">
      <span className="eyebrow">MINHA CONTA</span>
      <h1>{user?.displayName}</h1>
      <p>{user?.email}</p>
      <p>Gerencie seu acesso e mantenha sua conta segura.</p>
      <button
        className="secondary"
        onClick={() => {
          if (user?.email)
            void resetPassword(user.email)
              .then(() => setMessage("E-mail de recuperação enviado."))
              .catch((e) => setMessage(errorMessage(e)));
        }}
      >
        Enviar recuperação de senha
      </button>
      <button className="secondary" onClick={() => void logout()}>
        Sair
      </button>
      <h2>Meus dados pessoais</h2>
      <p>
        Baixe os dados sincronizados de conta, treinamento e pagamentos em JSON.
      </p>
      <button
        className="secondary"
        type="button"
        disabled={!user || exporting}
        onClick={() => void download()}
      >
        {exporting ? "Preparando arquivo…" : "Exportar meus dados"}
      </button>
      <p>
        Para corrigir dados ou excluir sua conta, envie uma solicitação pelo
        e-mail cadastrado. A equipe confirma a identidade antes de atender ao
        pedido.
      </p>
      <a
        href={`mailto:${supportEmail}?subject=${encodeURIComponent("Solicitação de exclusão de conta GeevAcademyLog")}`}
      >
        Solicitar exclusão da minha conta
      </a>
    </section>
  );
}
