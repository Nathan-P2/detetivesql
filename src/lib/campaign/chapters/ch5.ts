import { BASEMENT, THEFT_DAY, WORKSHOP } from "../archive";
import type { Chapter } from "../types";

export const chapter5: Chapter = {
  number: 5,
  title: "A pedra errada",
  when: "Quarta-feira, 17 de novembro de 1954, onze da noite",
  teaser: "Duas letras riscadas na base do diamante. E uma linha telefônica que respira chuva do outro lado.",
  place: "beco",
  headline: {
    title: "Relojoeiro é encontrado morto",
    deck: "Vitor Kael, 38, caiu ao lado da própria vitrine. A delegacia crava latrocínio antes da perícia.",
    briefs: ["Relógio de pulso parou às 02:17", "Comissário pede calma ao Cais", "Oficina fecha sem aviso"],
  },
  steps: [
    {
      kind: "scene",
      id: "5.a",
      script: `
        @gabinete
        narra: O gabinete do comissário está no escuro. Na gaveta de provas, o Diamante Escarlate dorme preso num barbante barato.
        iris: Cinco minutos, meu bem, e uma chave emprestada. Não pergunte de quem.
        voce (surpreso): Tem duas letras riscadas na base. H.V.
        iris (surpreso): Helena Vasconcelos. Aquela mulher assina até a poeira que limpa.
        @interrogatorio
        helena (feliz): Até que enfim alguém trouxe uma lupa. Vidro de chumbo, lapidação minha. Três semanas de bancada.
        helena: Em agosto entrei no cofre para tirar o verniz velho da vitrine. Dei de cara com a minha réplica, etiquetada como ouro.
        * [razao] E você contou ao Vance.
        > helena (bravo): Contei. Fui para a rua antes de o café esfriar.
        > helena (neutro): Ele nem olhou a pedra. Olhou só o meu crachá.
        * [empatia] Ninguém acreditou em você.
        > helena (triste): Acreditaram, detetive. Foi esse o problema.
        > helena (neutro): Verdade que dá prejuízo não ganha recibo nesta cidade.
        * [ironia] Você roubou a sua própria obra.
        > helena (feliz): Recuperei. Na restauração, quando tiram a camada podre, o termo é recuperar.
        helena: O perito do seguro chega no dia 20. Até lá, essa pedra falsa precisava sumir do veludo. Eu só cheguei antes.
        helena: Quem encomendou a réplica está no meu livro. Não peça minha palavra. Leia a tinta.
      `,
    },
    {
      kind: "mission",
      id: "5.1",
      title: "O livro de encomendas",
      from: "helena",
      teaches: "join",
      brief:
        "Meu livro é a gaveta `encomendas`, mas nele só anotei o número do cliente. Ligue `encomendas.cliente_id` a `pessoas.id` e procure a peça de `lapidação escarlate`.",
      question: "Quem encomendou a réplica do diamante?",
      format: "Nome e sobrenome",
      answer: ["Vitor Kael"],
      hints: [
        "JOIN cola duas gavetas, e o ON diz qual coluna de uma bate com qual coluna da outra. Sem ON, ela cola tudo com tudo e pega fogo.",
        "SELECT pessoas.nome, encomendas.peca\nFROM encomendas\nJOIN pessoas ON pessoas.id = encomendas.___\nWHERE encomendas.peca LIKE '%___%';",
        "SELECT pessoas.nome, encomendas.data, encomendas.peca\nFROM encomendas\nJOIN pessoas ON pessoas.id = encomendas.cliente_id\nWHERE encomendas.peca LIKE '%escarlate%';",
      ],
      clue: {
        title: "A réplica",
        text: "Vidro de chumbo, lapidação escarlate. Encomendada em 8 de julho por Vitor Kael, o técnico do alarme.",
      },
    },
    {
      kind: "scene",
      id: "5.b",
      script: `
        @porao
        clara: Fecha a manchete. O técnico do alarme encomenda o vidro falso em julho, visita o cofre no domingo e some na segunda.
        iris (desconfiado): Relojoeiro não paga vidro de chumbo por capricho, meu bem. Alguém deu a corda.
        clara: O Vance jura de pé junto que mal sabe o nome do sujeito.
        iris (feliz): Sorte a nossa. A central telefônica nunca esquece um fio cruzado.
      `,
    },
    {
      kind: "mission",
      id: "5.2",
      title: "Quem ligava para a oficina",
      from: "clara",
      teaches: "alias",
      brief: `A gaveta \`telefones\` diz de quem é cada linha, e \`telefonemas\` guarda cada ligação. Conte as chamadas da linha de \`Arthur Vance\` para a linha de \`Vitor Kael\` entre \`1954-11-08\` e \`${THEFT_DAY}\`.`,
      question: "Quantas vezes Vance ligou para Vitor na semana do roubo?",
      format: "Só o número",
      answer: ["14"],
      hints: [
        "Ache primeiro as duas linhas na lista telefônica. Depois conte com COUNT(*) e o WHERE certo. A recepção da galeria também liga para lá: não misture.",
        "SELECT COUNT(*) AS ligacoes\nFROM telefonemas AS t\nJOIN telefones AS a ON a.numero = t.de_numero\nWHERE a.titular = '___'\n  AND t.para_numero = '___'\n  AND t.data BETWEEN '___' AND '___';",
        `SELECT COUNT(*) AS ligacoes\nFROM telefonemas AS t\nJOIN telefones AS a ON a.numero = t.de_numero\nWHERE a.titular = 'Arthur Vance'\n  AND t.para_numero = '${WORKSHOP}'\n  AND t.data BETWEEN '1954-11-08' AND '${THEFT_DAY}';`,
      ],
      clue: {
        title: "Quatorze ligações",
        text: "Do escritório de Vance para a oficina de Vitor, duas por dia, até o dia do roubo. Depois, três chamadas que ninguém atendeu.",
      },
    },
    {
      kind: "scene",
      id: "5.c",
      script: `
        narra: Você disca ${WORKSHOP}. Chama nove vezes, cortando a estática da linha molhada.
        tel vitor (medo): Quem fala?
        voce: S.Q.L., 4ª Delegacia. Aqui é {nome}, do porão.
        tel vitor (surpreso): Do porão? Ainda existe gente viva nesse porão?
        * [empatia] Vitor, você está em perigo?
        > tel vitor (triste): Eu conserto relógio, detetive. Sei pelo ruído quando uma mola está no fim da corda.
        * [razao] Quem mandou você encomendar a réplica?
        > tel vitor (medo): Por telefone, não. Nesta cidade, cada fio tem mais de um ouvido.
        * [ironia] Existe, com goteira e tudo.
        > tel vitor (feliz): Goteira é o relógio de quem não tem dinheiro. Bate o tempo inteiro.
        tel vitor: Amanhã às oito eu subo aí e conto tudo. Se eu me atrasar, confie na hora que eu deixar.
        voce (desconfiado): Que hora, Vitor?
        tel vitor (medo): Alguém liga para cá e não diz nada. Acabou de ligar. Eu ouço a chuva dele e a minha. É a mesma chuva.
        narra: Um estalo seco. A linha cai.
      `,
    },
    {
      kind: "mission",
      id: "5.3",
      title: "A mesma chuva",
      from: "iris",
      brief: `Procure em \`telefonemas\` a última ligação que a oficina recebeu. O número de lá é \`${WORKSHOP}\`. A gaveta \`telefones\` diz de quem é cada aparelho e onde ele fica.`,
      question: "De que telefone partiu a última ligação para a oficina?",
      format: "O titular da linha, como está na lista",
      answer: ["Cabine pública 12", "0090"],
      hints: [
        "Última quer dizer ORDER BY data e hora, as duas com DESC, e LIMIT 1. O JOIN troca o número pelo dono do aparelho.",
        "SELECT t.data, t.hora, l.titular, l.endereco\nFROM telefonemas AS t\nJOIN telefones AS l ON l.numero = t.___\nWHERE t.para_numero = '___'\nORDER BY t.data DESC, t.hora DESC\nLIMIT 1;",
        `SELECT t.data, t.hora, l.titular, l.endereco\nFROM telefonemas AS t\nJOIN telefones AS l ON l.numero = t.de_numero\nWHERE t.para_numero = '${WORKSHOP}'\nORDER BY t.data DESC, t.hora DESC\nLIMIT 1;`,
      ],
      clue: {
        title: "Cabine pública 12",
        text: "Às 22:47 do dia 17, alguém ligou para a oficina de Vitor. Da cabine que fica na esquina dela.",
      },
    },
    {
      kind: "scene",
      id: "5.d",
      script: `
        clara (medo): Beco da Oficina, na esquina! Ele está a um quarteirão da porta!
        iris (bravo): O carro do jornal corre mais que a viatura. Vão, agora!
        @beco
        narra: Onze e vinte. Na cabine da esquina, o fone balança no fio. A oficina está aberta. O café no balcão ainda solta vapor.
        clara (desconfiado): Quem sai assim não fugiu. Saiu achando que voltava.
        voce: Vou deixar um bilhete. "Ligue para o porão, ${BASEMENT}, a qualquer hora."
        narra: Vocês esperam até uma da manhã. O rádio do comissário manda todo mundo para casa.
        narra: Às quatro, batem na sua porta com a mão pesada.
        clara (triste): Beco da Oficina. Não precisa correr.
        narra: Vitor Kael caiu ao lado da própria vitrine. Na parede, quarenta relógios discutem o tempo. O do pulso parou às 02:17.
        rangel (triste): Latrocínio. Eu estava na sala quando o rádio chamou, vim direto. O Cais é assim, sangue novo. Leva os bons.
        voce (triste): Ele não soltou a mão. Tem um papel dobrado entre os dedos.
        narra: Meia etiqueta de carga, rasgada na pressa. "Doca 3, vol. 21". O último algarismo ficou no chão de outro lugar.
      `,
    },
  ],
};
