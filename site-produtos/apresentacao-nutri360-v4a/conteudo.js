window.OFERTA = {
  blocos: [
    { nome: "A base para entender Nutrição", modulos: [
      "Fundamentos da alimentação e da nutrição",
      "Fisiologia digestiva e metabolismo dos nutrientes",
      "Macronutrientes, fibras e água",
      "Vitaminas, minerais e biodisponibilidade",
      "Necessidades nutricionais e planejamento alimentar",
      "Avaliação e diagnóstico nutricional"
    ] },
    { nome: "Nutrição nas fases da vida", modulos: [
      "Nutrição na gestação e na lactação",
      "Aleitamento materno e alimentação infantil",
      "Nutrição da criança e do adolescente",
      "Nutrição do adulto e da pessoa idosa"
    ] },
    { nome: "Nutrição clínica e dietoterapia", modulos: [
      "Fundamentos da assistência nutricional e dietas hospitalares",
      "Obesidade, diabetes e doenças cardiovasculares",
      "Doenças do trato gastrointestinal",
      "Doenças hepáticas, pancreáticas e biliares",
      "Doenças renais",
      "Oncologia, desnutrição e outras condições clínicas",
      "Paciente crítico, cirurgia e recuperação nutricional",
      "Terapia nutricional oral, enteral e parenteral"
    ] },
    { nome: "Alimentos e alimentação coletiva", modulos: [
      "Técnica dietética e planejamento de cardápios",
      "Bromatologia, tecnologia e rotulagem dos alimentos",
      "Microbiologia, higiene e segurança dos alimentos",
      "Gestão de Unidades de Alimentação e Nutrição (UAN)"
    ] },
    { nome: "Atuação pública e profissão", modulos: [
      "Nutrição em saúde pública, políticas e educação alimentar",
      "Alimentação escolar e PNAE",
      "Ética e legislação profissional"
    ] }
  ],

  // Intensivo SIM: lançamento na segunda, lote 01 na terça, R$ 497 em janeiro/27.
  // O valor cheio (R$ 497) é o que entra na conta da tela de valores.
  intensivo: {
    disciplinas: [
      "PNAE e nutrição escolar",
      "Gestão de UAN",
      "Controle de estoque, bromatologia e controle higiênico-sanitário",
      "Dietética e dietoterapia",
      "Educação alimentar e nutricional"
    ],
    escada: [
      { rotulo: "Na segunda", detalhe: "lançamento", valor: 397 },
      { rotulo: "Na terça", detalhe: "lote 01", valor: 447 },
      { rotulo: "Janeiro/27", detalhe: "", valor: 497 }
    ]
  },

  // "Encontros ao vivo periódicos" saiu da lista. Diretrizes entra na lista por R$ 27.
  valores: [
    { nome: "NubIA, a nossa IA de rotina e cronograma", detalhe: "R$ 30 por mês", valor: 360 },
    { nome: "Apostila SUS Descomplicado", valor: 37.9 },
    { nome: "Apostila de Português", valor: 29.9 },
    { nome: "2.970 questões FGV e 991 Cesgranrio", valor: 49.9 },
    { nome: "Diretrizes e Consensos em Nutrição, comentados", valor: 27 },
    { nome: "Gravações das aulas de segunda", valor: null },
    { nome: "Simulados", valor: null },
    { nome: "Radar de concursos em todo o território nacional", valor: null },
    { nome: "Suporte", valor: null, rotulo: "Exclusivo", destaque: true }
  ],

  // só o Intensivo SIM fica em destaque: o acesso gratuito vale somente hoje
  primeiros: [
    { quem: "Só hoje", nome: "Acesso gratuito ao Intensivo SIM", valor: 497 }
  ],

  preparatorio: { nome: "Nutri360", detalhe: "preparatório de Nutrição", valor: 1497 },

  carimboEscolhido: 0,
  carimbos: [
    "por tempo limitado",
    "feito para a rotina de Nutri",
    "do módulo 1 ao 25",
    "estudo com caminho",
    "bônus até o carrinho fechar"
  ]
};
