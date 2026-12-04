# Auditoria de produção do TransportSim 360

Diagnóstico inicial do código, regras Firestore, configuração Vercel e evidências locais. Configurações do console e operações reais exigem validação no ambiente de destino.

| Nº | Controle | Estado inicial | Evidência e risco |
|---|---|---|---|
| 1 | Autenticação | ⚠️ Parcial | `authService.ts` usa Firebase Auth e redefinição por e-mail. Política de senha, MFA e revogação dependem do projeto Firebase. |
| 2 | Controle de acesso | ⚠️ Parcial | `firestore.rules` separa UID e acesso administrativo. O administrador tem acesso amplo aos alunos e a implantação das regras precisa ser verificada. |
| 3 | Criptografia em repouso | ⚠️ Parcial | Firebase gerenciado e rascunhos em localStorage em `useMissionSync.ts`. É necessário verificar configuração dos serviços e o tratamento em dispositivos compartilhados. |
| 4 | HTTPS e cabeçalhos | ⚠️ Parcial | `vercel.json` define HSTS, nosniff e proteção de frames. TLS e cabeçalhos precisam ser confirmados no domínio publicado. Sessão usa SDK Firebase. |
| 5 | Hash de senha | ⚠️ Parcial | Firebase Auth recebe senhas. Hash e política ficam sob gestão do fornecedor e precisam de evidência. |
| 6 | SQL injection | ✅ Ok | `FirestoreMissionRepository.ts` usa SDK Firestore, sem SQL no fluxo. |
| 7 | XSS e CSRF | ⚠️ Parcial | JSX e SDK com token. `vercel.json` não define CSP. |
| 8 | Rate limiting | ⚠️ Parcial | Firebase retorna erro de excesso de tentativas. Limites do projeto e proteção contra automação precisam ser verificados. |
| 9 | Proteção de APIs | ⚠️ Parcial | `firestore.rules` valida campos e identidade. Billing/config e platform/config são públicos por desenho. O SDK prevê App Check opcional. A imposição pelo Firebase e a redução dos metadados públicos precisam ser avaliados. |
| 10 | Dependências | ⚠️ Parcial | `package-lock.json` e override gRPC. Auditoria atual e rotina de atualização necessárias. |
| 11 | Política de privacidade | ❌ Ausente | Sem rota dedicada. |
| 12 | Bases legais | ❌ Ausente | Sem inventário aprovado por finalidade e base. |
| 13 | Minimização | ⚠️ Parcial | `AuthPage.tsx` coleta nome e e-mail. Formulários de missão e Pix aceitam texto livre. |
| 14 | Finalidades | ⚠️ Parcial | README descreve treinamento. Falta documentação do tratamento por categoria. |
| 15 | Consentimento | ❌ Ausente | Sem gestão de escolhas opcionais. |
| 16 | Cookies | ❌ Ausente | SDK Firebase e armazenamento local sem aviso dedicado. |
| 17 | Direitos dos titulares | ⚠️ Parcial | `Profile.tsx` exibe perfil e recuperação. Sem exportação ou canal explícito para correção. |
| 18 | Exclusão | ⚠️ Parcial | `adminControl.ts` permite exclusão administrativa do perfil e revogação de acesso. Sem remoção coordenada de subcoleções e identidade Auth. |
| 19 | Retenção | ❌ Ausente | Sem tabela de prazos aprovada ou rotina de limpeza. |
| 20 | Contratos com operadores | ❌ Ausente | Firebase, Vercel e serviços externos identificáveis no código. Contratos e transferências requerem evidências. |
| 21 | Termos e aceite | ❌ Ausente | `AuthPage.tsx` sem aceite registrado. |
| 22 | Preço | ✅ Ok | `Landing.tsx` e `Subscription.tsx` mostram plano, preço e período quando ativo. |
| 23 | Cobrança e recibos | ⚠️ Parcial | `docs/BILLING.md` descreve Pix manual. Sem histórico individual de confirmação ou avisos por e-mail. |
| 24 | Cancelamento | ✅ Ok | `Subscription.tsx` e `subscriptionActions.ts` oferecem cancelamento com acesso até o fim da vigência. |
| 25 | Reembolso | ❌ Ausente | Sem rota ou fluxo documentado. |
| 26 | Identificação do fornecedor | ⚠️ Parcial | `FooterCredit.tsx` tem marca e contato. Faltam razão social, CNPJ e endereço. |
| 27 | Publicidade | ✅ Ok | `Landing.tsx` identifica a simulação educacional e descreve recursos futuros como previsão. |
| 28 | Depoimentos | ✅ Ok | Sem depoimentos no fluxo auditado. |
| 29 | Licenças | ⚠️ Parcial | `RouteMap.tsx` atribui OpenStreetMap. Falta inventário de fontes, imagens e dependências. |
| 30 | Transparência de IA | ✅ Ok | Nenhuma chamada de modelo identificada nos fluxos do produto auditados. |
| 31 | Backups e restauração | ❌ Ausente | Sem rotina ou evidência de restauração do Firestore. |
| 32 | Logs seguros | ⚠️ Parcial | `authService.ts` repassa mensagens desconhecidas. Necessário verificar logs operacionais e restringir dados pessoais. |
| 33 | Monitoramento | ❌ Ausente | Sem alertas e responsáveis comprovados. |
| 34 | Resposta a incidentes | ❌ Ausente | Sem procedimento operacional formal. |
| 35 | Notificação de incidentes | ❌ Ausente | Sem fluxo de triagem e notificação documentado. |
| 36 | Testes de segurança | ⚠️ Parcial | `tests/firestore.rules.test.ts` e QA de cobrança em emulador. Sem evidência atual do ambiente publicado. |
| 37 | Revisão de código | ⚠️ Parcial | Git e testes existentes. Sem evidência de revisão obrigatória configurada. |
| 38 | Privilégios administrativos | ⚠️ Parcial | `firestore.rules` exige conta exclusiva e concessão. MFA e separação de papéis precisam de implantação coordenada. |
| 39 | Gestão de vulnerabilidades | ⚠️ Parcial | Lockfile e documentação de segurança. Falta ciclo com responsáveis, prazos e evidência. |
| 40 | Auditoria periódica | ❌ Ausente | Sem calendário ou execução registrada. |

## Alterações locais

- Atualização das dependências dentro das faixas compatíveis e migração do Zod para a versão 4. O npm reportou zero vulnerabilidades após a instalação. O resultado se refere às dependências e à base de avisos consultadas nesta rodada.
- Recuperação de senha com resposta uniforme para e-mail inexistente. CSP inicial com restrições para objetos, URL base, frames e destino de formulários. App Check já tem suporte opcional no SDK.
- Quatro rotas legais, identificação provisória do fornecedor, aviso de armazenamento essencial e aceite versionado no cadastro. O Firestore protege a integridade do aceite registrado e aceita o formato legado durante a transição.
- Exportação JSON de dados sincronizados com leitura autenticada, canal explícito para correção e exclusão e link de reembolso.
- Histórico de Pix para o aluno com preço, status e identificador do pedido. A confirmação existente depende de conferência bancária e preserva a deduplicação por identificador Pix. O histórico serve de confirmação na plataforma, sem emissão fiscal ou envio automático.
- Teste de regras do perfil e do aceite, atualização dos roteiros de navegador e procedimento operacional abaixo.

## Cobrança e direitos dos titulares

O plano atual tem duração fixa e renovação iniciada pelo aluno. Pedidos podem ficar pendentes, ser rejeitados na conferência ou cancelados pelo próprio aluno. A devolução exige conferência do pedido e do extrato no banco, autorização do operador e registro do resultado. Um e-mail de lembrete de vencimento, comprovante formal e automação bancária dependem de serviços e escopo ainda a definir. Se a cobrança mudar para recorrente, selecionar o provedor, implementar a verificação do webhook no servidor e validar reentrega, idempotência, falhas, estornos e cancelamento em ambiente de teste antes de habilitar cobranças.

Para exclusão, validar a identidade pelo canal de atendimento e registrar o pedido. Mapear identidade Auth, perfil, subcoleções, trilha, permissões e cobranças antes da remoção. Aplicar a política de retenção aprovada aos registros financeiros, antifraude e auditoria. Revogar o acesso, remover os dados autorizados nos serviços aplicáveis e verificar o resultado no Firebase antes de comunicar a conclusão. A exclusão disponível no painel é uma revogação de acesso com remoção parcial de perfil e assinatura.

Bases legais a validar no inventário de tratamento incluem execução contratual para conta e treinamento, obrigação legal para retenção aplicável e análise de legítimo interesse para segurança. Documentar categoria, finalidade, destinatários, transferência, prazo, método de eliminação e titular do processo. As minutas do site dependem de aprovação jurídica. [LGPD no Planalto](https://planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm) · [Código de Defesa do Consumidor](https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm) · [Decreto de comércio eletrônico](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2013/decreto/d7962.htm)

## Resposta a incidentes

1. Registrar hora da ciência, pessoa responsável, ambiente e sistemas afetados. Preservar evidências com acesso restrito. Conter a exposição e revogar credenciais comprometidas, quando aplicável.
2. Avaliar categorias e volume de dados, titulares afetados, extensão e risco ou dano relevante. Acionar o responsável por privacidade para decidir e documentar a comunicação.
3. Nos incidentes sujeitos à comunicação, acionar ANPD e titulares no prazo aplicável. A regra geral é de três dias úteis a partir da ciência pelo controlador. Registrar protocolos e atualizações. [Procedimento da ANPD](https://www.gov.br/anpd/pt-br/canais_atendimento/agente-de-tratamento/comunicado-de-incidente-de-seguranca-cis)
4. Restaurar o serviço, validar integridade, documentar causa e acompanhar as ações até o fechamento.

## Checklist para ir ao ar

- [ ] Preencher a razão social, o CNPJ, o endereço e os canais oficiais. Aprovar as minutas, o aceite e a política de reembolso com assessoria jurídica.
- [ ] Aprovar o inventário de tratamento, prazos de retenção, contratos com operadores e transferências internacionais. Conferir licenças dos mapas, fontes, imagens e dependências.
- [ ] Designar responsável e aprovar a rotina de correção, exportação completa, exclusão e devolução. Testar a remoção coordenada em ambiente isolado.
- [ ] Confirmar criptografia, política de senha, proteção contra enumeração, domínios autorizados, limites e MFA administrativo. Testar App Check antes de impor o bloqueio e minimizar dados públicos e auditáveis.
- [ ] Configurar backups, testar restauração, habilitar alertas, designar responsáveis e testar resposta a incidentes.
- [ ] Configurar revisão obrigatória e auditoria recorrente de dependências, permissões e conformidade. Guardar evidências e prazos de correção.
- [ ] Validar ambiente e variáveis sem publicar segredos, incluindo Firebase Auth e Firestore. Aplicar primeiro as regras cumulativas e validar cadastro, recuperação, exportação, Pix, cancelamento e administração com contas de homologação.
- [ ] Decidir se o Pix manual atende à oferta. Se necessário, habilitar provedor, conta de e-mail transacional, recibos formais e lembretes com autorização e testes.
- [ ] Autorizar a publicação e verificar domínio, cabeçalhos HTTPS, regras implantadas e uma transação real controlada.

## Validação local

- `npm run build` concluiu TypeScript e Vite.
- `npm test` passou com 44 testes.
- `npm run test:rules` passou com 17 testes no Firestore Emulator, projeto sintético `demo-transportsim360`.
- Chrome headless com Firebase Auth e Firestore Emulator validou cadastro e aceite, aviso de armazenamento, rota de reembolso, pedido Pix, confirmação no histórico, download JSON autenticado, cancelamento, reativação e administração com contas sintéticas.
- Nenhuma alteração foi publicada. As verificações locais não incluem pagamento bancário, configuração do Firebase de produção ou validação jurídica.
