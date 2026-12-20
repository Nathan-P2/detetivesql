import type { Chapter } from "../types";

export const chapter4: Chapter = {
  number: 4,
  title: "Siga o dinheiro",
  when: "Terça-feira, 16 de novembro de 1954, oito da noite",
  teaser: "Uma firma das Bahamas paga de restauradora a estivador. Um dos nomes na folha não é nome.",
  place: "clube",
  headline: {
    title: "Quem é a Conta 1138?",
    deck: "Firma das Bahamas paga de curador a estivador. O Banco do Cais não comenta.",
    briefs: ["Colecionador deixa clube sem pagar", "Pianista erra nota e pede demissão", "Décimo primeiro dia de chuva"],
  },
  steps: [
    {
      kind: "scene",
      id: "4.a",
      script: `
        @interrogatorio
        narra: Sala de interrogatório da 4ª. Uma lâmpada, duas cadeiras, um cinzeiro cheio. Helena pediu para falar só com o porão.
        helena: Temos dez minutos, enquanto o comissário sorri para os fotógrafos.
        helena: Trabalhei para um cliente que nunca vi. Companhia Nassau. Molduras, caixas e um estojo forrado, sob medida para uma pedra de quarenta e dois quilates.
        * [razao] A Nassau encomendou o estojo do diamante?
        > helena (desconfiado): Em junho. Cinco meses antes do roubo. Faça a conta.
        * [empatia] Eles ameaçaram você?
        > helena (triste): Não foi preciso. Eu era barata e calada.
        * [ironia] E você não achou estranho?
        > helena (feliz): Estranhar eu cobro à parte.
        helena: O banco anota tudo. Comece por mim, para saber se eu minto. Depois veja quem mais eles pagam.
        @porao
        iris: O livro do Banco do Cais. Quase seiscentos lançamentos. Ninguém lê isso linha por linha, nem eu.
        iris (feliz): A Matilde soma. SUM junta o valor de todas as linhas em um número só.
      `,
    },
    {
      kind: "mission",
      id: "4.1",
      title: "O preço de Helena",
      from: "helena",
      teaches: "sum",
      brief:
        "Os pagamentos estão na gaveta `transacoes`. Some o `valor` de tudo o que saiu da `Companhia Nassau` (`origem`) para `Helena Vasconcelos` (`destino`).",
      question: "Quanto a Nassau pagou a Helena no total?",
      format: "Só o número, em cruzeiros",
      answer: ["65000"],
      hints: [
        "SUM(valor) devolve uma linha só, com o total. O WHERE escolhe antes quais linhas entram na conta.",
        "SELECT SUM(___)\nFROM transacoes\nWHERE origem = '___'\n  AND destino = '___';",
        "SELECT SUM(valor) AS total, COUNT(*) AS pagamentos\nFROM transacoes\nWHERE origem = 'Companhia Nassau'\n  AND destino = 'Helena Vasconcelos';",
      ],
      clue: {
        title: "Helena custou 65 mil",
        text: "Cinco serviços pagos pela Companhia Nassau, de maio a novembro. Nisso ela não mentiu.",
      },
    },
    {
      kind: "scene",
      id: "4.b",
      script: `
        iris: Sessenta e cinco mil. Ela falou a verdade.
        iris (desconfiado): Dá para comprar uma restauradora calada. Não dá para comprar uma cidade. Veja o resto da folha.
        voce: Um nome de cada vez?
        iris (feliz): GROUP BY, meu bem. Uma pilha para cada nome, uma soma para cada pilha.
      `,
    },
    {
      kind: "mission",
      id: "4.2",
      title: "A folha da Nassau",
      from: "iris",
      teaches: "group",
      brief:
        "Junte os pagamentos da `Companhia Nassau` em uma pilha por `destino`, some cada pilha e ponha a maior em cima.",
      question: "Quem mais recebeu dinheiro da Nassau?",
      format: "O nome, como está no livro",
      answer: ["Arthur Vance"],
      hints: [
        "O que aparece no SELECT e não é conta tem que aparecer no GROUP BY. Dê um apelido à soma com AS e use o apelido no ORDER BY.",
        "SELECT destino, SUM(valor) AS total\nFROM transacoes\nWHERE origem = '___'\nGROUP BY ___\nORDER BY total ___;",
        "SELECT destino, SUM(valor) AS total\nFROM transacoes\nWHERE origem = 'Companhia Nassau'\nGROUP BY destino\nORDER BY total DESC;",
      ],
      clue: {
        title: "A folha da Nassau",
        text: "Arthur Vance recebeu 480 mil em junho. Abaixo dele, estaleiro, armazém, papelada e 90 mil de comissão para Otávio Mendes.",
      },
    },
    {
      kind: "scene",
      id: "4.c",
      script: `
        clara (surpreso): Quatrocentos e oitenta mil para o diretor da galeria? Em junho?
        iris: E noventa mil de comissão para o doutor Otávio Mendes. Colecionador, benemérito e péssimo pagador de multas.
        clara (desconfiado): Espera. Tem um nome aí que não é nome. Conta 1138.
        iris (surpreso): Eu não tinha visto.
        narra: Ela tinha. A xícara parou no meio do caminho.
      `,
    },
    {
      kind: "mission",
      id: "4.3",
      title: "Pouco e sempre",
      from: "clara",
      teaches: "having",
      brief:
        "Suborno grande aparece uma vez. Suborno de rotina aparece todo mês. Conte quantos depósitos da `Companhia Nassau` cada `destino` recebeu e fique só com quem tem mais de `10`.",
      question: "Que conta recebeu mais de dez depósitos da Nassau?",
      format: "Como está no livro",
      answer: ["Conta 1138", "1138"],
      hints: [
        "WHERE filtra linha, antes de agrupar. HAVING filtra pilha, depois de contar. Se a pergunta tem 'mais de tantos', é HAVING.",
        "SELECT destino, COUNT(*) AS depositos\nFROM transacoes\nWHERE origem = 'Companhia Nassau'\nGROUP BY destino\nHAVING COUNT(*) > ___;",
        "SELECT destino, COUNT(*) AS depositos, SUM(valor) AS total\nFROM transacoes\nWHERE origem = 'Companhia Nassau'\nGROUP BY destino\nHAVING COUNT(*) > 10;",
      ],
      clue: {
        title: "Conta 1138",
        text: "Quatorze depósitos da Nassau, todos parecidos, somando 187.400. O banco não informa quem é o titular.",
      },
    },
    {
      kind: "scene",
      id: "4.d",
      script: `
        iris: O banco não diz de quem é a conta. Banco só fala com juiz.
        clara (feliz): Então vamos falar com quem fala demais. O doutor Otávio joga paciência no Clube Veludo toda noite. Sempre perde.
      `,
    },
    {
      kind: "confront",
      id: "4.x",
      who: "otavio",
      place: "clube",
      intro: `
        narra: Clube Veludo, onze da noite. Um piano cansado e fumaça na altura dos olhos. O doutor Otávio Mendes joga paciência e perde.
        otavio (feliz): O porão subiu na vida! Sente-se. O uísque é por sua conta, o conselho é por minha.
      `,
      lies: [
        {
          mood: "feliz",
          text: "Nassau? Conheço a ilha, é linda. De companhia nenhuma eu recebi um centavo.",
          proofs: ["4.2"],
          deflect: "Que anedota curiosa. Outra dose?",
          broken: `
            otavio (surpreso): Ah, isso. Comissão. Eu apresento pessoas, é um ofício antigo e mal compreendido.
          `,
        },
        {
          mood: "desconfiado",
          text: "Foi um negócio avulso e já passou. Essa firma não sustenta ninguém nesta cidade.",
          proofs: ["4.3"],
          deflect: "Guarde isso. Está molhando o baralho.",
          broken: `
            otavio (medo): Fale baixo. Essa conta tem ouvidos.
            otavio (medo): A 1138 é do Barão. O Barão do Cais.
          `,
        },
      ],
      outro: `
        clara (surpreso): O Barão do Cais é lenda de estivador.
        otavio (desconfiado): Lenda não manda carro preto buscar recibo. Nunca vi o rosto dele. Quem viu não conta.
        * [razao] O que o senhor apresentou ao Barão em junho?
        > otavio: Um homem que queria vender. O Barão queria comprar. Simples assim.
        * [empatia] O senhor está com medo.
        > otavio (triste): Tenho sessenta e três anos e uma coleção que ninguém visita. Medo é a minha única companhia.
        * [ironia] E o recibo, o senhor guardou?
        > otavio (feliz): Na lareira. Arquivo morto, como dizem no seu porão.
        otavio: Levei a minha comissão e não perguntei o que havia na caixa.
        voce: Quanto vale o Diamante Escarlate?
        otavio: No último leilão? Quatrocentos e oitenta mil.
        narra: O pianista erra uma nota. Ninguém repara.
        clara (surpreso): Se o Vance vendeu o diamante em junho, o que foi que roubaram no domingo?
      `,
    },
  ],
};
