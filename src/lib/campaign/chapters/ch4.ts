import type { Chapter } from "../types";

export const chapter4: Chapter = {
  number: 4,
  title: "Siga o dinheiro",
  when: "Terça-feira, 16 de novembro de 1954, oito da noite",
  teaser: "Uma firma das Bahamas paga de restauradora a estivador. Um dos nomes na folha não é gente.",
  place: "clube",
  headline: {
    title: "Quem é a Conta 1138?",
    deck: "Firma das Bahamas paga de curador a estivador. O Banco do Cais tranca os livros e cala.",
    briefs: [
      "Colecionador deixa o Clube Veludo sem pagar a dose",
      "Pianista erra o compasso e pede demissão",
      "Décimo primeiro dia de chuva sobre o cais",
    ],
  },
  steps: [
    {
      kind: "scene",
      id: "4.a",
      script: `
        @interrogatorio
        narra: Sala de interrogatório da 4ª. Uma lâmpada nua, duas cadeiras de ferro, um cinzeiro transbordando. Helena pediu só o pessoal do porão.
        helena: Temos dez minutos enquanto o comissário ajeita a gravata para os fotógrafos lá fora.
        helena (neutro): Fiz serviços para um cliente que nunca vi. Companhia Nassau. Molduras, caixas e um estojo forrado sob medida para quarenta e dois quilates.
        * [razao] A Nassau encomendou o estojo antes do roubo?
        > helena (desconfiado): Em junho. Cinco meses antes da festa.
        > helena: A conta não fecha com o jornal da manhã.
        * [empatia] Eles ameaçaram você, Helena?
        > helena (triste): Não precisaram levantar a voz. Eu era barata, boa de pincel e não fazia pergunta.
        > helena: Até fazer a primeira.
        * [ironia] E você não achou o pedido esquisito?
        > helena (feliz): Estranhar cliente é luxo. Eu cobro por hora e por verniz.
        > voce: E agora está pagando em cadeia.
        helena (desconfiado): O banco anota tudo. Comece pelo meu nome para ver se eu minto. Depois siga o resto da folha.
        @porao
        narra: De volta ao porão, as válvulas da Matilde estalam no silêncio.
        iris: Livro-caixa do Banco do Cais. Quase seiscentos lançamentos. Nem os meus óculos aguentam isso linha por linha.
        iris (feliz): A senhora barulhenta soma por nós. SUM junta todas as linhas da coluna em um único número.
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
        iris: Sessenta e cinco mil, meu bem. Nisso a restauradora não mentiu.
        iris (desconfiado): Esse dinheiro compra uma artesã calada. Não compra o silêncio da cidade inteira. Abra o resto da folha.
        voce: Um nome de cada vez?
        iris (feliz): GROUP BY. Uma pilha para cada nome, uma soma para cada pilha. Igual organizar gaveta.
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
        clara (surpreso): Quatrocentos e oitenta mil para o diretor da galeria? Em junho? Que manchete!
        iris: E noventa mil de comissão para o doutor Otávio Mendes. Colecionador de salão, benemérito e caloteiro de multa.
        clara (desconfiado): Espera aí. Tem um nome nessa folha que não é gente. Conta 1138.
        iris (surpreso): Eu não tinha reparado nessa linha.
        narra: Tinha. A xícara de Íris parou no ar, a um palmo da boca, e voltou devagar para o pires.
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
        iris: O Banco do Cais não entrega titular. Banco só fala quando vê carimbo de juiz.
        clara (feliz): Então a gente fala com quem nunca soube calar. O doutor Otávio joga paciência no Clube Veludo toda noite. E perde sempre.
      `,
    },
    {
      kind: "confront",
      id: "4.x",
      who: "otavio",
      place: "clube",
      intro: `
        narra: Clube Veludo, onze da noite. Um piano cansado mastiga a mesma valsa, fumaça parada na altura dos olhos. Otávio Mendes vira cartas sem pressa.
        otavio (feliz): Ora, o porão subiu na vida! Sentem-se. O uísque vai por sua conta, o conselho é por minha.
      `,
      lies: [
        {
          mood: "feliz",
          text: "Nassau? Conheço a ilha, ótima brisa. De companhia nenhuma eu recebi um único cruzeiro.",
          proofs: ["4.2"],
          deflect: "Que anedota charmosa. Outra dose para o jovem?",
          broken: `
            otavio (surpreso): Ah, isso. Comissão de salão. Eu apresento pessoas, é um ofício antigo e mal compreendido.
          `,
        },
        {
          mood: "desconfiado",
          text: "Foi um negócio avulso e água passada. Essa firma não sustenta ninguém nesta cidade.",
          proofs: ["4.3"],
          deflect: "Guarde esse papel. Está pingando chuva no meu baralho.",
          broken: `
            otavio (medo): Baixe a voz. Essas paredes têm ouvido comprido.
            otavio (medo): A 1138 é do Barão. O Barão do Cais.
          `,
        },
      ],
      outro: `
        clara (surpreso): O Barão do Cais é lenda de estivador.
        otavio (desconfiado): Lenda não manda carro preto recolher recibo na chuva. Nunca vi o rosto dele. Quem viu não conta.
        * [razao] O que o senhor apresentou ao Barão em junho?
        > otavio (neutro): Um homem desesperado por vender. Um comprador que nunca perde leilão.
        > otavio: Eu apresento pessoas. Não abro a caixa.
        * [empatia] O senhor está com medo, doutor.
        > otavio (triste): Tenho sessenta e três anos e um salão onde ninguém mais entra.
        > otavio (medo): O medo é a única visita que ainda bate à minha porta.
        * [ironia] E o recibo, guardou no cofre?
        > otavio (feliz): Na lareira, meu caro. Virou cinza antes do primeiro café.
        > clara (desconfiado): Que pena. A polícia adora cinza quente.
        otavio (neutro): Levei a minha comissão e fechei os olhos para a pedra.
        voce: Quanto vale o Diamante Escarlate?
        otavio: No último leilão? Quatrocentos e oitenta mil.
        narra: O pianista erra uma nota grave. Ninguém na sala levanta o rosto.
        clara (surpreso): Espera. Se o Vance vendeu o diamante em junho, o que foi que roubaram no domingo?
      `,
    },
  ],
};
