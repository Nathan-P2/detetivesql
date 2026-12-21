import type { Chapter } from "../types";

export const chapter4: Chapter = {
  number: 4,
  title: "Siga o dinheiro",
  when: "Terça-feira, 16 de novembro de 1954, oito da noite",
  teaser: "Uma empresa das Bahamas anda pagando de restauradora a estivador pela cidade, e um dos nomes na folha nem parece ser de uma pessoa.",
  place: "clube",
  headline: {
    title: "Quem é o dono da Conta 1138?",
    deck: "Empresa das Bahamas aparece pagando curador, colecionador e funcionários do porto, mas o Banco do Cais se recusa a abrir o sigilo.",
    briefs: [
      "Colecionador sai do Clube Veludo sem pagar a conta",
      "Pianista abandona o palco no meio da noite",
      "Chuva entra no décimo primeiro dia no cais",
    ],
  },
  steps: [
    {
      kind: "scene",
      id: "4.a",
      script: `
        @interrogatorio
        narra: Na sala de interrogatório da 4ª Delegacia, sob uma lâmpada fraca e um cinzeiro cheio, Helena fez questão de falar apenas com o pessoal do porão.
        helena: A gente tem uns dez minutos antes de o comissário terminar de posar para os jornalistas lá fora, então presta atenção.
        helena (neutro): Nos últimos meses eu fiz vários serviços para um cliente que nunca vi pessoalmente, a Companhia Nassau. Foram molduras, caixas de transporte e um estojo sob medida para uma pedra de quarenta e dois quilates.
        * [razao] A Companhia Nassau encomendou esse estojo antes do roubo?
        > helena (desconfiado): Em junho, cinco meses antes da festa na galeria, então essa história de roubo no domingo não bate nem um pouco.
        * [empatia] Eles chegaram a ameaçar você quando você descobriu alguma coisa?
        > helena (triste): Nem precisaram fazer ameaça nenhuma, porque no começo eu só pegava o trabalho, cobrava meu preço e não fazia pergunta, até o dia em que resolvi perguntar.
        * [ironia] E você não desconfiou nem um pouco de um pedido tão específico?
        > helena (feliz): Quem vive de ateliê não fica recusando cliente bom por curiosidade, eu cobro pelo serviço pronto e acabou.
        > voce: Só que agora quem acabou presa foi você.
        helena (desconfiado): O Banco do Cais registra todas as transferências. Começa procurando o meu nome para ver que eu não estou inventando história, e depois puxa o resto da folha da Nassau.
        @porao
        narra: De volta ao porão, Íris coloca o livro-caixa do Banco do Cais ao lado da Matilde e ajeita os óculos.
        iris: São quase seiscentos lançamentos bancários nessa gaveta, impossível conferir tudo no olho sem enlouquecer.
        iris (feliz): Ainda bem que a Matilde faz a conta sozinha. É só usar SUM para somar todos os valores de uma coluna de uma vez.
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
        iris: Sessenta e cinco mil cruzeiros. Pelo menos nessa parte a Helena falou a verdade.
        iris (desconfiado): Só que sessenta e cinco mil paga o trabalho de uma restauradora, não explica uma operação desse tamanho. Vamos ver quem mais está recebendo da Nassau.
        voce: Vou ter que pesquisar um nome de cada vez?
        iris (feliz): Nada disso, usa GROUP BY. A máquina separa uma pilha para cada destinatário e já soma o total de cada um na hora.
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
        clara (surpreso): Quatrocentos e oitenta mil cruzeiros para o Arthur Vance em junho?! Isso dá capa de jornal na hora!
        iris: E olha mais para baixo: noventa mil de comissão para o doutor Otávio Mendes, aquele colecionador que vive metido nas festas da prefeitura.
        clara (desconfiado): Espera um segundo, olha essa outra linha aqui no meio. Não tem nome de pessoa nenhuma, está só Conta 1138.
        iris (surpreso): Que estranho, eu nem tinha reparado nessa linha aí.
        narra: Mas tinha reparado, sim. A xícara de café na mão de Íris parou no meio do caminho e voltou bem devagar para o pires.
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
        iris: O gerente do Banco do Cais não vai abrir o nome do titular de jeito nenhum sem uma ordem assinada por juiz.
        clara (feliz): Então vamos falar com alguém que adora uma conversa fiada. O doutor Otávio joga baralho no Clube Veludo quase toda noite, e a gente pode pegar ele lá agora.
      `,
    },
    {
      kind: "confront",
      id: "4.x",
      who: "otavio",
      place: "clube",
      intro: `
        narra: Clube Veludo, onze da noite. O salão está cheio de fumaça e um pianista toca baixinho num canto enquanto Otávio Mendes vira cartas de paciência sozinho na mesa.
        otavio (feliz): Ora, o pessoal do porão resolveu dar o ar da graça! Podem sentar, só não esperem que eu pague o uísque de vocês.
      `,
      lies: [
        {
          mood: "feliz",
          text: "Companhia Nassau? Conheço a ilha das Bahamas, lugar ótimo para passar férias, mas de empresa nenhuma eu recebi um único cruzeiro.",
          proofs: ["4.2"],
          deflect: "História muito divertida essa sua, mas não tem nada a ver comigo. Vai aceitar uma dose ou não?",
          broken: `
            otavio (surpreso): Ah, esses noventa mil aí... isso foi só uma comissão de intermediação. Eu apresento compradores e vendedores, é um trabalho perfeitamente comum.
          `,
        },
        {
          mood: "desconfiado",
          text: "Foi um negócio pontual lá atrás e acabou, essa firma das Bahamas não fica bancando ninguém aqui na cidade.",
          proofs: ["4.3"],
          deflect: "Guarda esse papel aí que você está pingando água da chuva em cima do meu baralho.",
          broken: `
            otavio (medo): Fala baixo, pelo amor de Deus, você não sabe quem pode estar ouvindo aqui dentro.
            otavio (medo): Essa Conta 1138 é do Barão, o Barão do Cais.
          `,
        },
      ],
      outro: `
        clara (surpreso): Peraí, eu achava que essa história de Barão do Cais era só boato de estivador no porto.
        otavio (desconfiado): Boato não manda gente recolher documento na calada da noite. Eu nunca vi o rosto dele, e quem já viu não sai por aí contando.
        * [razao] Que negócio exatamente o senhor fechou para o Barão em junho?
        > otavio (neutro): Nada demais, só aproximei um sujeito desesperado por dinheiro de um comprador que paga à vista sem fazer pergunta. O que vai dentro da caixa não é problema meu.
        * [empatia] O senhor está claramente apavorado só de falar esse nome.
        > otavio (triste): Com a minha idade e depois de ver gente sumindo nessa cidade, só quem é maluco não teria medo de se meter no caminho dele.
        * [ironia] E o recibo dessa comissão, o senhor guardou no cofre?
        > otavio (feliz): Queimei na lareira na mesma noite, eu não cheguei aos sessenta e três anos deixando papel solto por aí.
        > clara (desconfiado): Que pena, porque o banco não queimou o extrato dele.
        otavio (neutro): Eu peguei minha comissão em junho e nunca mais quis saber do diamante.
        voce: E quanto vale o Diamante Escarlate, afinal?
        otavio: Pelo preço do último leilão internacional, uns quatrocentos e oitenta mil cruzeiros.
        narra: O pianista erra um acorde no fundo do salão e o silêncio pesa na mesa.
        clara (surpreso): Espera aí... se o Vance recebeu quatrocentos e oitenta mil da Nassau em junho, então ele vendeu o diamante há cinco meses! O que foi que roubaram no domingo?
      `,
    },
  ],
};
