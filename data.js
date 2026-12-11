/* Portal do Aluno — dados do aluno, cursos, avaliações e conteúdos. */
window.PORTAL_DATA = {
  semestre: "2026/62",
  prazoRecorrecao: "2026-12-18T23:59:59",
  prazoRecorrecaoTexto: "18/12/2026",
  prazoRespostaDiasUteis: 10,
  aluno: {
    nome: "Thiago Spielmann",
    iniciais: "TS",
    curso: "Administração",
    periodo: "2º semestre",
    turma: "2B",
    matricula: "26118437",
    email: "thiago.spielmann@al.portaldoaluno.edu.br"
  },
  criterioAprovacao: { mediaMinima: 5.0, frequenciaMinima: 75 },
  motivos: [
    "Erro na soma da nota",
    "Critério de correção não aplicado",
    "Questão não corrigida",
    "Divergência com o gabarito",
    "Outro"
  ],
  cursos: [
    {
      id: "FUNDMACRO",
      codigo: "202662.GRADM_200161_0043.FUNDMACRO",
      nome: "FUNDAMENTOS DE MACROECONOMIA - 2B - 2026/62",
      titulo: "Fundamentos de Macroeconomia",
      imagem: "montanhas",
      frequencia: 94,
      docente: { nome: "Prof. Ricardo Albuquerque Lemos", email: "ricardo.lemos@prof.portaldoaluno.edu.br" },
      avaliacoes: [
        { id: "QUIZ", nome: "Quizzes (média)", peso: 20, nota: 7.5, publicada: "12/11/26 10:02", comentario: "Média dos 6 quizzes semanais realizados ao longo do semestre." },
        { id: "APS", nome: "APS", peso: 15, nota: 8.0, publicada: "20/11/26 16:40", comentario: "Boa análise do ciclo econômico brasileiro. Faltou citar a fonte de algumas séries do IBGE." },
        { id: "PI", nome: "PI (Prova Intermediária)", peso: 25, nota: 6.0, publicada: "10/10/26 19:15", comentario: "Questão 3 (multiplicador keynesiano) com erro de cálculo no item b." },
        { id: "PF", nome: "PF (Prova Final)", peso: 40, nota: 5.7, publicada: "07/12/26 21:05", comentario: "Boa discussão sobre política monetária. Na questão 4, o modelo IS-LM foi montado corretamente, mas a conclusão sobre o efeito no produto ficou incompleta." }
      ],
      conteudo: [
        { tipo: "pdf", nome: "Formulario Revisao Prova .pdf" },
        { tipo: "pdf", nome: "202602_Macro_PF_Gabarito.pdf" },
        { tipo: "pdf", nome: "PlanoDeEnsino_FundMacro_2B.pdf" },
        { tipo: "pptx", nome: "aula_IS_LM_politica_fiscal.pptx" },
        { tipo: "pasta", nome: "Quizzes semanais", itens: ["Quiz 1 - PIB e contas nacionais", "Quiz 2 - Inflação", "Quiz 3 - Mercado de trabalho", "Quiz 4 - Moeda e bancos", "Quiz 5 - Modelo IS-LM", "Quiz 6 - Câmbio"] },
        { tipo: "pasta", nome: "Leituras complementares", itens: ["Relatório de Inflação - BCB.pdf", "Cap. 7 - Blanchard.pdf"] }
      ],
      avisos: [
        { titulo: "Provas Substitutivas", data: "01/12/26 18:09", texto: "LEIAM COM ATENÇÃO! Esse aviso se refere às provas substitutivas de 15 e 16/12. A inscrição deve ser feita até 12/12 pela secretaria acadêmica. Levem documento com foto." },
        { titulo: "Notas da PF publicadas", data: "07/12/26 21:05", texto: "As notas da Prova Final já estão no Boletim de notas. Pedidos de revisão podem ser feitos pela aba Recorreção até 18/12/2026." },
        { titulo: "Plantão de dúvidas", data: "24/11/26 08:30", texto: "Plantão de dúvidas na sexta-feira, 27/11, das 13h às 15h, sala 412." }
      ],
      discussoes: [
        { titulo: "Dúvida sobre o multiplicador keynesiano", autor: "Mariana Costa", respostas: 4, data: "02/12/26" },
        { titulo: "Material da aula de câmbio", autor: "Pedro Henrique Alves", respostas: 2, data: "26/11/26" },
        { titulo: "Grupo de estudos para a PF", autor: "Thiago Spielmann", respostas: 7, data: "20/11/26" }
      ]
    },
    {
      id: "ESTATIST",
      codigo: "202662.GRADM_201362_0032.ESTATIST",
      nome: "ESTATÍSTICA I - 2B - 2026/62",
      titulo: "Estatística I",
      imagem: "aurora",
      frequencia: 88,
      docente: { nome: "Profa. Helena Vasconcelos Prado", email: "helena.prado@prof.portaldoaluno.edu.br" },
      avaliacoes: [
        { id: "APS", nome: "APS", peso: 20, nota: 7.0, publicada: "18/11/26 14:22", comentario: "Boa coleta de dados. A análise descritiva poderia ter explorado melhor os boxplots." },
        { id: "PI", nome: "PI (Prova Intermediária)", peso: 30, nota: 5.0, publicada: "09/10/26 17:48", comentario: "Questões de probabilidade condicional com erros de interpretação." },
        { id: "PF", nome: "PF (Prova Final)", peso: 50, nota: 4.5, publicada: "08/12/26 19:30", comentario: "Intervalos de confiança corretos. A questão 5 (distribuição binomial) foi deixada em branco no item c." }
      ],
      conteudo: [
        { tipo: "pdf", nome: "Formulario Revisao Prova .pdf" },
        { tipo: "pdf", nome: "202602_Estatistica_PF_Resolucao.pdf" },
        { tipo: "pdf", nome: "PlanoDeAula_Estat_1_2B.pdf" },
        { tipo: "pptx", nome: "aula_intervalos_de_confianca.pptx" },
        { tipo: "xlsx", nome: "base_dados_APS.xlsx" },
        { tipo: "pasta", nome: "Listas", itens: ["Lista 1 - Estatística descritiva.pdf", "Lista 2 - Probabilidade.pdf", "Lista 3 - Distribuições discretas.pdf", "Lista 4 - Distribuição normal.pdf"] },
        { tipo: "pasta", nome: "Monitoria (+ provas antigas)", itens: ["PI 2025-2.pdf", "PF 2025-2.pdf", "Horários da monitoria.pdf"] }
      ],
      avisos: [
        { titulo: "Provas Substitutivas", data: "01/12/26 18:09", texto: "LEIAM COM ATENÇÃO! Esse aviso se refere às provas substitutivas de 15 e 16/12. A inscrição deve ser feita até 12/12 pela secretaria acadêmica." },
        { titulo: "Resolução da PF disponível", data: "08/12/26 19:45", texto: "A resolução comentada da PF está em Conteúdo do curso." },
        { titulo: "Monitoria extra", data: "23/11/26 11:10", texto: "Monitoria extra antes da PF na quarta, 25/11, às 18h." }
      ],
      discussoes: [
        { titulo: "Calculadora permitida na PF?", autor: "Beatriz Moura", respostas: 3, data: "21/11/26" },
        { titulo: "Exercício 12 da lista 3", autor: "Lucas Ferreira", respostas: 5, data: "17/11/26" }
      ]
    },
    {
      id: "CALCULO2",
      codigo: "202662.GRADM_201362_0013.CALCULO2",
      nome: "CÁLCULO II - 2B - 2026/62",
      titulo: "Cálculo II",
      imagem: "lago",
      frequencia: 90,
      docente: { nome: "Prof. Eduardo Tavares Siqueira", email: "eduardo.siqueira@prof.portaldoaluno.edu.br" },
      avaliacoes: [
        { id: "APS", nome: "APS", peso: 5, nota: 7.0, publicada: "16/11/26 09:12", comentario: "Entrega completa, com pequenas imprecisões na notação." },
        { id: "P1", nome: "P1", peso: 10, nota: 7.0, publicada: "02/09/26 18:20", comentario: "Bom domínio de limites e continuidade em duas variáveis." },
        { id: "P2", nome: "P2", peso: 10, nota: 7.0, publicada: "28/10/26 18:05", comentario: "Derivadas parciais corretas; regra da cadeia com um erro de sinal." },
        { id: "PI", nome: "PI (Prova Intermediária)", peso: 35, nota: 5.0, publicada: "08/10/26 20:30", comentario: "Questão de vetor gradiente incompleta." },
        { id: "PF", nome: "PF (Prova Final)", peso: 40, nota: 5.0, publicada: "09/12/26 20:14", comentario: "Multiplicadores de Lagrange montados corretamente, mas a resolução do sistema na questão 3 não foi concluída." }
      ],
      conteudo: [
        { tipo: "pdf", nome: "Formulario Revisao Prova .pdf" },
        { tipo: "pdf", nome: "202602_Calculo2_PI_Final_Resolucao.pdf" },
        { tipo: "pdf", nome: "PlanoDeAula_Calc_2_2B.pdf" },
        { tipo: "pptx", nome: "aula_vetor_gradiente.pptx" },
        { tipo: "pasta", nome: "Listas", itens: ["Lista 1 - Funções de várias variáveis.pdf", "Lista 2 - Derivadas parciais.pdf", "Lista 3 - Gradiente e derivada direcional.pdf", "Lista 4 - Máximos e mínimos.pdf"] },
        { tipo: "pasta", nome: "Monitoria (+ provas antigas)", itens: ["P1 2025-2.pdf", "PI 2025-2.pdf", "PF 2025-2.pdf"] }
      ],
      avisos: [
        { titulo: "Provas Substitutivas", data: "01/12/26 18:09", texto: "LEIAM COM ATENÇÃO! Esse aviso se refere às provas substitutivas de 15 e 16/12. A inscrição deve ser feita até 12/12 pela secretaria acadêmica. A prova substitui a menor nota entre PI e PF." },
        { titulo: "Vista de prova da PF", data: "09/12/26 20:20", texto: "A vista de prova da PF será na segunda, 14/12, às 10h, sala 305." },
        { titulo: "Lista 4 publicada", data: "18/11/26 07:55", texto: "A Lista 4 (máximos e mínimos) está disponível na pasta Listas." }
      ],
      discussoes: [
        { titulo: "Questão 3 da PF - Lagrange", autor: "Ana Clara Ribeiro", respostas: 6, data: "09/12/26" },
        { titulo: "Gabarito da lista 2, exercício 8", autor: "Rafael Nogueira", respostas: 2, data: "05/11/26" },
        { titulo: "Dicas para a PI", autor: "Thiago Spielmann", respostas: 3, data: "30/09/26" }
      ]
    },
    {
      id: "CONTABFIN",
      codigo: "202662.GRADM_200161_0018.CONTABFIN",
      nome: "CONTABILIDADE FINANCEIRA - 2B - 2026/62",
      titulo: "Contabilidade Financeira",
      imagem: "noite",
      frequencia: 85,
      docente: { nome: "Profa. Cláudia Regina Furtado", email: "claudia.furtado@prof.portaldoaluno.edu.br" },
      avaliacoes: [
        { id: "APS", nome: "APS", peso: 15, nota: 6.5, publicada: "19/11/26 15:30", comentario: "DRE bem estruturada; notas explicativas superficiais." },
        { id: "QUIZ", nome: "Quiz", peso: 15, nota: 6.7, publicada: "13/11/26 12:00", comentario: "Média dos quizzes online." },
        { id: "PI", nome: "PI (Prova Intermediária)", peso: 25, nota: 5.0, publicada: "07/10/26 21:10", comentario: "Lançamentos de depreciação com erros." },
        { id: "PF", nome: "PF (Prova Final)", peso: 45, nota: 4.0, publicada: "10/12/26 18:42", comentario: "Balanço patrimonial fechou com diferença. Revise a classificação de ativo não circulante." }
      ],
      conteudo: [
        { tipo: "pdf", nome: "Formulario Revisao Prova .pdf" },
        { tipo: "pdf", nome: "202602_ContabFin_PF_Resolucao.pdf" },
        { tipo: "pdf", nome: "PlanoDeEnsino_ContabFin_2B.pdf" },
        { tipo: "pptx", nome: "aula_balanco_patrimonial.pptx" },
        { tipo: "xlsx", nome: "modelo_DRE_APS.xlsx" },
        { tipo: "pasta", nome: "Listas", itens: ["Lista 1 - Lançamentos contábeis.pdf", "Lista 2 - Balancete.pdf", "Lista 3 - DRE.pdf"] },
        { tipo: "pasta", nome: "Monitoria (+ provas antigas)", itens: ["PI 2025-2.pdf", "PF 2025-2.pdf"] }
      ],
      avisos: [
        { titulo: "Provas Substitutivas", data: "01/12/26 18:09", texto: "LEIAM COM ATENÇÃO! Esse aviso se refere às provas substitutivas de 15 e 16/12. A inscrição deve ser feita até 12/12 pela secretaria acadêmica." },
        { titulo: "Notas da PF", data: "10/12/26 18:42", texto: "As notas da PF foram lançadas. Dúvidas sobre a correção: usem a aba Recorreção." },
        { titulo: "Entrega da APS", data: "10/11/26 09:00", texto: "A APS deve ser entregue até 17/11 em PDF." }
      ],
      discussoes: [
        { titulo: "Depreciação acumulada no balanço", autor: "Juliana Martins", respostas: 3, data: "29/11/26" },
        { titulo: "Modelo de DRE da APS", autor: "Gabriel Souza", respostas: 1, data: "12/11/26" }
      ]
    },
    {
      id: "SOCIOPOL",
      codigo: "202662.GRADM_200762_0198.SOCIOPOL",
      nome: "SOCIOLOGIA E POLÍTICA - 2B - 2026/62",
      titulo: "Sociologia e Política",
      imagem: "cidade",
      frequencia: 92,
      docente: { nome: "Prof. Marcelo Antunes Viana", email: "marcelo.viana@prof.portaldoaluno.edu.br" },
      avaliacoes: [
        { id: "PART", nome: "Participação", peso: 10, nota: 7.0, publicada: "30/11/26 17:00", comentario: "Participação regular nos debates em sala." },
        { id: "PI", nome: "PI (Prova Intermediária)", peso: 20, nota: 5.0, publicada: "06/10/26 16:25", comentario: "Boa leitura de Weber; a parte sobre Durkheim ficou superficial." },
        { id: "PROJ", nome: "Projeto em grupo (APS)", peso: 20, nota: 8.5, publicada: "25/11/26 13:50", comentario: "Excelente pesquisa de campo sobre participação política local." },
        { id: "PF", nome: "PF (Prova Final)", peso: 50, nota: 5.0, publicada: "05/12/26 22:01", comentario: "Argumentação coerente, mas com pouca referência aos autores discutidos em aula." }
      ],
      conteudo: [
        { tipo: "pdf", nome: "Formulario Revisao Prova .pdf" },
        { tipo: "pdf", nome: "202602_SocioPol_PF_Criterios.pdf" },
        { tipo: "pdf", nome: "PlanoDeEnsino_SocioPol_2B.pdf" },
        { tipo: "pptx", nome: "aula_weber_burocracia.pptx" },
        { tipo: "pasta", nome: "Textos da disciplina", itens: ["Weber - Economia e Sociedade (trecho).pdf", "Durkheim - As regras do método.pdf", "Bobbio - Estado, governo e sociedade.pdf"] },
        { tipo: "pasta", nome: "Projeto em grupo", itens: ["Orientações do projeto.pdf", "Rubrica de avaliação.pdf"] }
      ],
      avisos: [
        { titulo: "Provas Substitutivas", data: "01/12/26 18:09", texto: "LEIAM COM ATENÇÃO! Esse aviso se refere às provas substitutivas de 15 e 16/12. A inscrição deve ser feita até 12/12 pela secretaria acadêmica." },
        { titulo: "Notas da PF disponíveis", data: "05/12/26 22:01", texto: "As notas da PF estão no Boletim de notas." },
        { titulo: "Apresentações do projeto", data: "16/11/26 10:20", texto: "As apresentações dos projetos em grupo serão nos dias 23 e 24/11." }
      ],
      discussoes: [
        { titulo: "Weber e a burocracia nas empresas", autor: "Isabela Rocha", respostas: 8, data: "14/11/26" },
        { titulo: "Leitura para a PF", autor: "Thiago Spielmann", respostas: 2, data: "27/11/26" }
      ]
    }
  ],
  eventos: [
    { data: "2026-11-30", titulo: "PF - Fundamentos de Macroeconomia", curso: "FUNDMACRO", tipo: "prova" },
    { data: "2026-12-01", titulo: "PF - Sociologia e Política", curso: "SOCIOPOL", tipo: "prova" },
    { data: "2026-12-02", titulo: "PF - Estatística I", curso: "ESTATIST", tipo: "prova" },
    { data: "2026-12-03", titulo: "PF - Cálculo II", curso: "CALCULO2", tipo: "prova" },
    { data: "2026-12-04", titulo: "PF - Contabilidade Financeira", curso: "CONTABFIN", tipo: "prova" },
    { data: "2026-12-12", titulo: "Inscrição nas provas substitutivas", curso: null, tipo: "prazo" },
    { data: "2026-12-14", titulo: "Vista de prova da PF - Cálculo II", curso: "CALCULO2", tipo: "aula" },
    { data: "2026-12-15", titulo: "Provas substitutivas (1º dia)", curso: null, tipo: "prova" },
    { data: "2026-12-16", titulo: "Provas substitutivas (2º dia)", curso: null, tipo: "prova" },
    { data: "2026-12-18", titulo: "Prazo final do Pedido de Recorreção de Provas", curso: null, tipo: "recorrecao" },
    { data: "2026-12-22", titulo: "Fechamento do semestre 2026/62", curso: null, tipo: "prazo" }
  ],
  stream: [
    { tipo: "nota", curso: "CONTABFIN", texto: "Nota publicada: PF (Prova Final)", data: "10/12/26 18:42" },
    { tipo: "nota", curso: "CALCULO2", texto: "Nota publicada: PF (Prova Final)", data: "09/12/26 20:14" },
    { tipo: "aviso", curso: "CALCULO2", texto: "Novo aviso: Vista de prova da PF", data: "09/12/26 20:20" },
    { tipo: "nota", curso: "ESTATIST", texto: "Nota publicada: PF (Prova Final)", data: "08/12/26 19:30" },
    { tipo: "arquivo", curso: "ESTATIST", texto: "Novo arquivo: 202602_Estatistica_PF_Resolucao.pdf", data: "08/12/26 19:45" },
    { tipo: "nota", curso: "FUNDMACRO", texto: "Nota publicada: PF (Prova Final)", data: "07/12/26 21:05" },
    { tipo: "nota", curso: "SOCIOPOL", texto: "Nota publicada: PF (Prova Final)", data: "05/12/26 22:01" },
    { tipo: "aviso", curso: "FUNDMACRO", texto: "Novo aviso: Provas Substitutivas", data: "01/12/26 18:09" },
    { tipo: "arquivo", curso: "CALCULO2", texto: "Novo arquivo: 202602_Calculo2_PI_Final_Resolucao.pdf", data: "30/11/26 10:15" }
  ],
  mensagens: [
    { de: "Secretaria Acadêmica", assunto: "Calendário de provas substitutivas", data: "01/12/26", lida: false },
    { de: "Coordenação de Administração", assunto: "Rematrícula 2027/1 aberta", data: "28/11/26", lida: true },
    { de: "Monitoria", assunto: "Horários de monitoria na semana de provas", data: "20/11/26", lida: true }
  ],
  conquistas: [
    { nome: "Presença constante", desc: "Frequência acima de 85% no semestre", obtida: true },
    { nome: "Primeira entrega", desc: "Entregou a primeira atividade do curso", obtida: true },
    { nome: "Colaborador", desc: "Participou de 3 discussões no fórum", obtida: true },
    { nome: "Maratonista", desc: "Concluiu todas as listas de exercícios", obtida: false }
  ]
};
