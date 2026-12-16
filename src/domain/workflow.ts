export interface ProcessField {
  key: string;
  label: string;
  placeholder?: string;
  type?: "number" | "select";
  options?: string[];
  min?: number;
  max?: number;
  optional?: boolean;
  inputKey?:
    | "client"
    | "vehicle"
    | "driver"
    | "freight"
    | "diesel"
    | "toll"
    | "maintenance"
    | "shiftHours"
    | "deadline";
}
export interface ProcessStage {
  name: string;
  department: string;
  action: string;
  impact: string;
  checks: string[];
  fields: ProcessField[];
}
const text = (
  key: string,
  label: string,
  placeholder?: string,
  inputKey?: ProcessField["inputKey"],
): ProcessField => ({
  key,
  label,
  ...(placeholder ? { placeholder } : {}),
  ...(inputKey ? { inputKey } : {}),
});
const number = (
  key: string,
  label: string,
  min = 0,
  inputKey?: ProcessField["inputKey"],
  max = 1000000000,
  placeholder?: string,
): ProcessField => ({
  key,
  label,
  type: "number",
  min,
  max,
  ...(placeholder ? { placeholder } : {}),
  ...(inputKey ? { inputKey } : {}),
});
const select = (
  key: string,
  label: string,
  options: string[],
): ProcessField => ({ key, label, type: "select", options });
const stage = (
  name: string,
  department: string,
  action: string,
  impact: string,
  checks: string[],
  fields: ProcessField[],
): ProcessStage => ({ name, department, action, impact, checks, fields });
export const enterpriseWorkflow: ProcessStage[] = [
  stage(
    "Captação do cliente",
    "Comercial",
    "Informe qual empresa solicitou o frete, quem é o contato responsável e por onde o pedido chegou.",
    "Todo frete começa no comercial: registrar cliente e contato evita retrabalho na cotação.",
    ["Cliente e contato comercial registrados"],
    [
      text("company", "Empresa / embarcador", "Ex.: Distribuidora Horizonte", "client"),
      text("contact", "Nome do contato comercial", "Ex.: Ana Paula (Compras)"),
      select("channel", "Origem do pedido", [
        "Prospecção ativa",
        "Indicação",
        "Site",
        "Licitação privada",
      ]),
    ],
  ),
  stage(
    "Qualificação da oportunidade",
    "Comercial",
    "Descreva o ramo do cliente, quantas viagens faz por mês e qual operação de transporte precisa.",
    "Frequência e perfil da carga definem prioridade de atendimento e tipo de frota.",
    ["Perfil e demanda do cliente qualificados"],
    [
      text("segment", "Ramo de atividade do cliente", "Ex.: Alimentos secos / Varejo"),
      number("monthlyLoads", "Quantidade de viagens por mês", 1, undefined, 1000000000, "Ex.: 8"),
      text("need", "Tipo de operação solicitada", "Ex.: Carga fechada semanal SP → RJ"),
    ],
  ),
  stage(
    "Cadastro do cliente",
    "Cadastro",
    "Preencha os dados cadastrais do embarcador e o contato do setor financeiro para faturamento.",
    "Cadastro completo garante emissão correta do CT-e e cobrança sem atraso.",
    ["Cadastro e contato financeiro conferidos"],
    [
      text("registration", "Código ou CNPJ fictício do cliente", "Ex.: CLI-1042 ou 12.345.678/0001-90"),
      text("address", "Endereço do embarcador (cidade/UF)", "Ex.: Av. Industrial, 500 — Guarulhos/SP"),
      text("billingContact", "Responsável pelo faturamento", "Ex.: financeiro@horizonte.com.br"),
    ],
  ),
  stage(
    "Levantamento da carga",
    "Comercial e operações",
    "Informe peso, cubagem, valor da mercadoria e cuidados exigidos no manuseio e entrega.",
    "O peso informado aqui será validado com a capacidade do caminhão na etapa de alocação.",
    ["Peso, volume e cuidados da carga registrados"],
    [
      number("weight", "Peso bruto da carga (toneladas)", 0.01, undefined, 1000, "Ex.: 12"),
      number("volume", "Cubagem estimada (m³)", 0.01, undefined, 1000000000, "Ex.: 38"),
      number("cargoValue", "Valor da nota fiscal da carga (R$)", 0.01, undefined, 1000000000, "Ex.: 180000"),
      text("restrictions", "Cuidados de manuseio / restrições", "Ex.: Carga paletizada, não empilhar acima de 2 níveis"),
    ],
  ),
  stage(
    "Viabilidade operacional",
    "Planejamento",
    "Defina se a viagem será feita com frota própria, agregado ou parceiro e confirme disponibilidade.",
    "Só confirme a venda se houver veículo e prazo viáveis para atender a coleta.",
    ["Viabilidade operacional confirmada"],
    [
      select("model", "Tipo de frota para atendimento", [
        "Frota própria",
        "Agregado",
        "Parceiro contratado",
      ]),
      text("resources", "Veículo e equipe disponíveis", "Ex.: Carreta baú disponível na base SP"),
      text("feasibility", "Parecer de viabilidade", "Ex.: Prazo e frota compatíveis com a janela de coleta"),
    ],
  ),
  stage(
    "Planejamento da rota",
    "Roteirização",
    "Aplique a rota no planejador acima e anote os pontos de parada/apoio e cuidados no trecho.",
    "A distância e os trechos calculados alimentam o custo do diesel, o prazo e o mapa da viagem.",
    ["Rota aplicada e pontos de apoio definidos"],
    [
      text("support", "Pontos de apoio e parada na rodovia", "Ex.: Posto Graal Resende / Base Campinas"),
      text("routeRisk", "Restrições da rota e plano B", "Ex.: Evitar horário de pico na marginal; rota alternativa via Rodoanel"),
    ],
  ),
  stage(
    "Composição dos custos",
    "Custos",
    "Revise o preço do diesel, os pedágios do trecho e a reserva de manutenção. Esses valores atualizam o custo da viagem.",
    "Custos mal estimados comprometem a margem e podem gerar prejuízo na operação.",
    ["Custos operacionais revisados"],
    [
      number("diesel", "Preço do diesel (R$/litro)", 0.01, "diesel", 100, "Ex.: 6.10"),
      number("toll", "Total de pedágios no trecho (R$)", 0, "toll", 1000000000, "Ex.: 185"),
      number("maintenance", "Reserva de manutenção da viagem (R$)", 0, "maintenance", 1000000000, "Ex.: 120"),
    ],
  ),
  stage(
    "Formação do preço",
    "Precificação",
    "Calcule o valor do frete e defina a margem mínima aceita pela transportadora.",
    "O sistema impede salvar um frete abaixo da margem mínima definida.",
    ["Preço de frete e margem mínima definidos"],
    [
      {
        ...select("pricingMethod", "Como calcular o preço do frete", [
          "Preço definido",
          "Margem sobre a receita",
          "Acréscimo sobre o custo",
        ]),
        optional: true,
      },
      {
        ...number(
          "pricingRate",
          "Percentual desejado (%)",
          0,
          undefined,
          80,
          "Ex.: 18",
        ),
        optional: true,
      },
      number("freight", "Valor do frete proposto (R$)", 0.01, "freight", 1000000000, "Ex.: 4500"),
      number("targetMargin", "Margem mínima aceita (%)", 0, undefined, 80, "Ex.: 12"),
    ],
  ),
  stage(
    "Envio da proposta",
    "Comercial",
    "Registre o número da cotação enviada ao cliente, a validade em dias e a condição de pagamento.",
    "Formalizar a proposta evita divergências de valor e prazo após a coleta.",
    ["Proposta comercial formalizada"],
    [
      text("proposal", "Número da cotação / proposta", "Ex.: COT-2026-0148"),
      number("validityDays", "Validade da proposta (dias)", 1, undefined, 1000000000, "Ex.: 7"),
      text("paymentTerms", "Condição de pagamento", "Ex.: Boleto 28 dias após entrega com canhoto"),
    ],
  ),
  stage(
    "Negociação e aceite do preço",
    "Comercial",
    "Registre o valor final fechado com o cliente e eventuais descontos ou contrapartidas combinadas.",
    "O frete final fechado atualiza a receita e a margem real da operação.",
    ["Valor final e condições aceitos pelo cliente"],
    [
      number("freight", "Frete final fechado (R$)", 0.01, "freight", 1000000000, "Ex.: 4350"),
      text("concession", "Acordo / contrapartida negociada", "Ex.: Desconto de 3% mediante pagamento em 15 dias"),
    ],
  ),
  stage(
    "Análise de crédito",
    "Crédito e cobrança",
    "Informe se o frete será faturado a prazo ou antecipado e qual o limite aprovado para o cliente.",
    "Se for a prazo, o limite aprovado precisa ser igual ou maior que o valor do frete.",
    ["Crédito ou pagamento antecipado aprovado"],
    [
      select("paymentMode", "Forma de cobrança aprovada", ["A prazo", "Antecipado"]),
      number("creditLimit", "Limite de crédito liberado (R$)", 0, undefined, 1000000000, "Ex.: 20000"),
      text("creditAnalysis", "Parecer da análise de crédito", "Ex.: Cliente sem apontamentos, pagamento pontual"),
    ],
  ),
  stage(
    "Contrato e nível de serviço",
    "Contratos",
    "Formalize o contrato de transporte, o prazo total de entrega em horas e quem acionar em caso de desvio.",
    "O prazo contratado será comparado com o tempo real da viagem no fechamento.",
    ["Contrato e prazo de entrega (SLA) aprovados"],
    [
      text("contract", "Número do contrato / aceite", "Ex.: CTR-2026-089"),
      number("deadline", "Prazo máximo de entrega (horas)", 0.25, "deadline", 10000, "Ex.: 24"),
      text("sla", "Acordo de nível de serviço (SLA)", "Ex.: Entrega na janela comercial até 17h sem avarias"),
      text("escalation", "Contato para escalonamento", "Ex.: Coordenação de Operações — Carlos Silva"),
    ],
  ),
  stage(
    "Ordem de transporte",
    "Programação",
    "Emita a Ordem de Transporte (OT) com o número interno e as instruções para a operação.",
    "A Ordem de Transporte conecta o combinado no comercial com o pátio e o motorista.",
    ["Ordem de Transporte liberada"],
    [
      text("order", "Número da Ordem de Transporte (OT)", "Ex.: OT-2026-00412"),
      text("instructions", "Instruções operacionais", "Ex.: Conferir paletes na coleta e exigir canhoto assinado"),
    ],
  ),
  stage(
    "Dimensionamento da frota",
    "Frota",
    "Escolha o tipo de caminhão adequado ao peso, cubagem e restrições de acesso da carga.",
    "Escolher o veículo certo evita excesso de peso ou custo desnecessário com frota maior.",
    ["Tipo de veículo definido"],
    [
      select("equipment", "Tipo de veículo", [
        "VUC",
        "Toco",
        "Truck",
        "Carreta",
        "Bitrem",
      ]),
      text("adequacy", "Motivo da escolha do veículo", "Ex.: Truck comportando 14t com acesso livre à doca"),
    ],
  ),
  stage(
    "Alocação do veículo",
    "Frota",
    "Informe a placa/identificação do caminhão e a capacidade útil em toneladas (precisa comportar o peso da carga).",
    "O sistema bloqueia a alocação se a capacidade do veículo for menor que o peso da carga.",
    ["Veículo alocado para a Ordem de Transporte"],
    [
      text("vehicle", "Placa ou identificação do veículo", "Ex.: Truck Baú — ABC-1D23", "vehicle"),
      number("capacity", "Capacidade útil do veículo (toneladas)", 0.01, undefined, 1000, "Ex.: 14"),
      text("availability", "Situação e disponibilidade no pátio", "Ex.: Veículo vazio no pátio SP, pronto para coleta"),
    ],
  ),
  stage(
    "Manutenção preventiva",
    "Manutenção",
    "Realize o checklist de oficina (pneus, freios, luzes e fluidos) e registre o laudo antes da viagem.",
    "Inspeção preventiva reduz risco de pane na estrada e atraso na entrega.",
    ["Pneus e freios conferidos", "Iluminação e checklist aprovados"],
    [
      text("inspection", "Número do checklist de inspeção", "Ex.: CHK-OFICINA-884"),
      text("maintenanceReport", "Situação mecânica do veículo", "Ex.: Pneus, freios e luzes em conformidade; calibragem ok"),
    ],
  ),
  stage(
    "Motorista e jornada",
    "Gestão de motoristas",
    "Designe o motorista, defina as horas de direção por jornada e o plano de pausas e pernoite.",
    "A jornada de direção impacta diretamente o tempo total estimado e a segurança na rodovia.",
    ["Motorista escalado e jornada planejada"],
    [
      text("driver", "Nome do motorista escalado", "Ex.: Marcos Silva", "driver"),
      number(
        "shiftHours",
        "Limite de direção por jornada (horas)",
        0.25,
        "shiftHours",
        24,
        "Ex.: 8",
      ),
      text("driverPlan", "Plano de pausas e descanso", "Ex.: Pausa de 30 min a cada 4h e descanso de 11h entre jornadas"),
    ],
  ),
  stage(
    "Gerenciamento de risco e seguro",
    "Risco",
    "Registre a averbação/apólice simulada de seguro da carga e as regras de monitoramento de risco.",
    "Nenhuma carga deve sair sem seguro averbado e plano de gerenciamento de risco (PGR).",
    ["Seguro e plano de risco conferidos"],
    [
      text("coverage", "Número da averbação / seguro simulado", "Ex.: AVB-2026-99310"),
      text("riskPlan", "Regras do PGR e comunicação", "Ex.: Rastreador ativo, parada apenas em postos homologados"),
    ],
  ),
  stage(
    "Agendamento da coleta",
    "Agendamento",
    "Confirme o horário agendado na doca do embarcador e quem vai receber o motorista na coleta.",
    "Chegar dentro da janela agendada evita filas longas e cobrança de estadia.",
    ["Janela e contato de coleta confirmados"],
    [
      text("pickupWindow", "Data e horário da janela de coleta", "Ex.: 16/12 das 08h às 10h"),
      text("shipper", "Responsável pela expedição no embarcador", "Ex.: João Mendes — Portaria/Doca 2"),
    ],
  ),
  stage(
    "Documentação de transporte",
    "Fiscal e expedição",
    "Confira e registre os números dos documentos fiscais obrigatórios (CT-e, MDF-e e Nota Fiscal).",
    "Erro documental pode reter o caminhão em posto fiscal e atrasar a entrega.",
    [
      "CT-e conferido",
      "MDF-e conferido",
      "Nota Fiscal (NF-e) conferida",
    ],
    [
      text("cte", "Número do CT-e (simulado)", "Ex.: CT-e 000482"),
      text("mdfe", "Número do MDF-e (simulado)", "Ex.: MDF-e 000129"),
      text("invoice", "Número da Nota Fiscal / NF-e", "Ex.: NF-e 45892"),
    ],
  ),
  stage(
    "Apresentação para coleta",
    "Coleta",
    "Registre o horário de chegada do caminhão no embarcador e a situação da fila na portaria.",
    "Registrar chegada e espera permite medir produtividade e justificar eventuais estadias.",
    ["Chegada do veículo na coleta registrada"],
    [
      text("pickupArrival", "Data e hora de chegada na portaria", "Ex.: 16/12 às 08:15"),
      text("queue", "Situação da fila / liberação de doca", "Ex.: Sem fila, veículo liberado direto para Doca 2"),
    ],
  ),
  stage(
    "Conferência na origem",
    "Armazém de origem",
    "Conte os volumes recebidos e verifique se há embalagens avariadas antes de embarcar a carga.",
    "A quantidade conferida aqui será comparada com os volumes recebidos na descarga.",
    ["Volumes e integridade da carga conferidos"],
    [
      number("packages", "Quantidade de volumes conferidos", 1, undefined, 1000000000, "Ex.: 120"),
      text("cargoCondition", "Estado físico das embalagens", "Ex.: Volumes íntegros, paletes strechados sem avaria"),
    ],
  ),
  stage(
    "Carregamento e distribuição",
    "Armazém de origem",
    "Informe a equipe de carregamento e como a carga foi distribuída sobre os eixos do caminhão.",
    "Boa distribuição de peso evita excesso por eixo e danos à mercadoria na viagem.",
    ["Carregamento e distribuição de peso aprovados"],
    [
      text("loadingTeam", "Responsável / equipe de carregamento", "Ex.: Equipe Doca 2 — Operador Rafael"),
      text("distribution", "Distribuição de peso no baú/carroceria", "Ex.: Paletes mais pesados à frente, peso equilibrado entre eixos"),
    ],
  ),
  stage(
    "Amarração e lacração",
    "Expedição",
    "Anote o número do lacre colocado nas portas do baú e confirme a amarração da carga.",
    "O número do lacre garante que a carga chegou inviolada ao destinatário.",
    ["Amarração da carga e lacre conferidos"],
    [
      text("seal", "Número do lacre aplicado", "Ex.: LACRE-774821"),
      text("securing", "Conferência de cintas e travamento", "Ex.: 6 cintas catracadas e travas de porta conferidas"),
    ],
  ),
  stage(
    "Liberação operacional",
    "Torre de controle",
    "Faça a conferência final (documentos, lacre, rota e margem) e autorize a saída do caminhão.",
    "Após a saída, o planejamento fica travado e a viagem entra em acompanhamento em rota.",
    ["Saída do veículo autorizada pela torre"],
    [
      text("releaseBy", "Analista que autorizou a saída", "Ex.: Juliana Costa — Torre de Controle"),
      text("departure", "Data e hora da saída do pátio", "Ex.: 16/12 às 10:30"),
    ],
  ),
  stage(
    "Transporte e execução",
    "Operações",
    "Avance o caminhão no mapa até 40% da rota e registre o primeiro posicionamento e as pausas.",
    "Acompanhar o início da viagem ajuda a detectar atrasos cedo e manter a segurança.",
    ["Primeira parte da viagem (40%) concluída com pausas"],
    [
      text("position", "Localização atual na rodovia", "Ex.: KM 190 da rodovia, trânsito fluindo normal"),
      text("journeyLog", "Registro de direção e pausas", "Ex.: 3h30 de direção, pausa de 30 min realizada"),
    ],
  ),
  stage(
    "Monitoramento e comunicação",
    "Torre de controle",
    "Avance a viagem até 70% no mapa, atualize o horário previsto de chegada (ETA) e avise o cliente.",
    "Informar o cliente proativamente sobre a previsão de chegada reduz reclamações.",
    ["Previsão de chegada (ETA) comunicada ao cliente"],
    [
      text("eta", "Previsão atualizada de chegada (ETA)", "Ex.: 16/12 às 18:40 (dentro do prazo)"),
      text("communication", "Status enviado ao cliente", "Ex.: Posição e ETA enviados por e-mail/WhatsApp ao recebedor"),
    ],
  ),
  stage(
    "Contingências e liberação mecânica",
    "Manutenção e torre",
    "Resolva qualquer ocorrência pendente, confirme que o veículo está apto a seguir e avance até 90%.",
    "Se houve pane ou parada, a liberação mecânica garante a chegada segura ao destino.",
    ["Veículo verificado e liberado para o trecho final"],
    [
      text("contingency", "Resumo de ocorrências na rota", "Ex.: Sem anormalidades na viagem (ou reparo concluído)"),
      text("releaseReport", "Parecer de liberação mecânica", "Ex.: Veículo em condições normais para concluir entrega"),
    ],
  ),
  stage(
    "Chegada ao destino",
    "Entrega",
    "Complete os 100% do percurso no mapa e registre a apresentação do motorista no destinatário.",
    "O registro de chegada encerra o tempo de trânsito e inicia o controle de descarga.",
    ["Chegada no destinatário registrada"],
    [
      text("destinationArrival", "Data e hora de chegada no destino", "Ex.: 16/12 às 18:30"),
      text("destinationContact", "Contato na portaria do destinatário", "Ex.: Porteiro Marcos — Recebimento"),
    ],
  ),
  stage(
    "Agendamento da doca",
    "Armazém de destino",
    "Informe a doca liberada pelo destinatário e o horário previsto para iniciar a descarga.",
    "Organizar a entrada na doca evita filas desnecessárias e atraso na liberação do caminhão.",
    ["Doca e horário de descarga confirmados"],
    [
      text("dock", "Número da doca de descarga", "Ex.: Doca 05 — Recebimento Seco"),
      text("unloadingWindow", "Horário autorizado para descarga", "Ex.: 16/12 das 19:00 às 20:00"),
    ],
  ),
  stage(
    "Descarga e conferência",
    "Armazém de destino",
    "Conte os volumes descarregados e verifique a integridade. Se houver diferença, abra uma ocorrência de divergência.",
    "Se os volumes recebidos divergirem da origem, é obrigatório registrar e tratar a divergência.",
    ["Descarga e conferência de volumes concluídas"],
    [
      number("receivedPackages", "Quantidade de volumes descarregados", 1, undefined, 1000000000, "Ex.: 120"),
      text("unloadingReport", "Condição da carga na descarga", "Ex.: Todos os volumes entregues sem avaria e lacre intacto"),
    ],
  ),
  stage(
    "Aceite do recebedor",
    "Entrega",
    "Registre o nome de quem recebeu a mercadoria e se o aceite foi total ou com ressalva.",
    "O aceite formal confirma a entrega física e protege a transportadora.",
    ["Recebedor assinou o aceite da carga"],
    [
      text("receiver", "Nome completo do recebedor", "Ex.: Fernanda Lima — Conferente"),
      text("acceptance", "Situação do aceite", "Ex.: Aceite total sem ressalvas"),
    ],
  ),
  stage(
    "Veículo vazio e reprogramação",
    "Frota",
    "Confirme a liberação do caminhão vazio e defina o próximo destino da frota.",
    "Reprogramar rapidamente o veículo vazio reduz ociosidade e aumenta o faturamento da frota.",
    ["Veículo vazio comunicado e reprogramado"],
    [
      text("emptyReport", "Horário e status do veículo vazio", "Ex.: Baú vazio e varrido às 20:10, pronto para nova viagem"),
      select("nextAssignment", "Próximo destino do veículo", [
        "Retorno à base",
        "Nova coleta",
        "Manutenção programada",
      ]),
    ],
  ),
  stage(
    "Comprovante de entrega — POD",
    "Documentação",
    "Registre o canhoto da nota fiscal assinado (POD) e a data em que foi recebido pela transportadora.",
    "Sem o canhoto assinado (POD), o cliente pode recusar o pagamento do frete.",
    ["Comprovante de entrega (POD) conferido"],
    [
      text("podReference", "Número do canhoto / protocolo POD", "Ex.: POD-NF45892-OK"),
      text("podDate", "Data de recebimento do canhoto", "Ex.: 16/12/2026"),
    ],
  ),
  stage(
    "Auditoria logística",
    "Qualidade operacional",
    "Verifique se ordem, documentos, canhoto e ocorrências estão completos antes de liberar para o financeiro.",
    "A auditoria garante que a fatura será emitida com toda a documentação comprovada.",
    ["Documentação e comprovante aprovados para faturamento"],
    [
      text("auditor", "Responsável pela conferência", "Ex.: Beatriz Rocha — Auditoria Logística"),
      text("auditReport", "Parecer da auditoria", "Ex.: OT, CT-e e POD conferidos sem pendências; liberado"),
    ],
  ),
  stage(
    "Conciliação dos custos",
    "Controladoria",
    "Confira os custos reais na aba Financeiro e explique se houve variação em relação ao orçado.",
    "Comparar orçado × realizado mostra onde a operação ganhou ou perdeu margem.",
    ["Custos reais conciliados com o orçamento"],
    [
      text("costReview", "Resumo da conferência de custos", "Ex.: Diesel, pedágio e diárias conferidos na aba Financeiro"),
      text("variance", "Motivo de desvios (ou sem desvios)", "Ex.: Dentro do orçamento previsto, sem despesas extras"),
    ],
  ),
  stage(
    "Faturamento do frete",
    "Faturamento",
    "Emita a fatura/boleto referente ao frete contratado e registre a data de vencimento.",
    "Faturar logo após a auditoria do POD acelera a entrada de caixa da transportadora.",
    ["Fatura de frete emitida e conferida"],
    [
      text("billingReference", "Número da fatura / boleto", "Ex.: FAT-2026-00914"),
      text("dueDate", "Data de vencimento", "Ex.: 13/01/2027"),
    ],
  ),
  stage(
    "Recebimento e baixa",
    "Contas a receber",
    "Informe o valor recebido do cliente (deve bater com o frete contratado) e o comprovante da baixa.",
    "A operação só fecha financeiramente quando o dinheiro entra no caixa e a fatura é baixada.",
    ["Pagamento conferido e fatura baixada"],
    [
      number("receivedAmount", "Valor recebido do cliente (R$)", 0.01, undefined, 1000000000, "Ex.: 4350"),
      text("settlement", "Comprovante / referência bancária", "Ex.: Liquidação bancária #88412"),
    ],
  ),
  stage(
    "Encerramento e indicadores",
    "Controladoria",
    "Avalie os resultados finais da viagem (prazo, margem e ocorrências) para encerrar a ordem.",
    "Os indicadores (OTIF e margem) mostram a eficiência real da operação.",
    ["Indicadores finais revisados"],
    [
      text("kpiReview", "Avaliação de prazo, margem e qualidade", "Ex.: Entrega no prazo (OTIF 100%) e margem dentro da meta"),
      text("closing", "Parecer de encerramento", "Ex.: Ordem encerrada com resultado positivo"),
    ],
  ),
  stage(
    "Melhoria contínua e relacionamento",
    "Gestão e pós-venda",
    "Registre o feedback do cliente e defina uma melhoria prática para as próximas viagens.",
    "O pós-venda fideliza o cliente e transforma aprendizados em operações melhores.",
    ["Feedback do cliente e ação de melhoria registrados"],
    [
      text("customerFeedback", "Retorno / avaliação do cliente", "Ex.: Cliente elogiou pontualidade e comunicação na rota"),
      text("improvement", "Ação de melhoria para próximas viagens", "Ex.: Padronizar envio automático do ETA ao atingir 70%"),
      text("improvementOwner", "Responsável pela melhoria", "Ex.: Coordenação Operacional"),
    ],
  ),
];
export const enterpriseStages = enterpriseWorkflow.map((stage) => stage.name);
export type ProcessRecord = { values: Record<string, string>; savedAt: string };
