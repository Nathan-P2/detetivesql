import { BASEMENT, THEFT_DAY, WORKSHOP } from "../archive";
import type { Chapter } from "../types";

export const chapter5: Chapter = {
  number: 5,
  title: "A pedra errada",
  when: "Quarta-feira, 17 de novembro de 1954, onze da noite",
  teaser: "O diamante recuperado tem duas letras riscadas na base. E alguém liga para uma oficina sem dizer nada.",
  place: "beco",
  headline: {
    title: "Relojoeiro é encontrado morto",
    deck: "Vitor Kael, 38, caiu ao lado da própria vitrine. A polícia fala em latrocínio.",
    briefs: ["Relógio de pulso parou às 02:17", "Comissário pede calma ao Cais", "Oficina não abre hoje"],
  },
  steps: [
    {
      kind: "scene",
      id: "5.a",
      script: `
        @gabinete
        narra: O gabinete do comissário está vazio. O Diamante Escarlate dorme na gaveta de provas, com uma etiqueta e um barbante.
        iris: Temos cinco minutos e uma chave emprestada. Não pergunte de quem.
        voce (surpreso): Tem duas letras riscadas na base. H.V.
        iris (surpreso): Helena Vasconcelos assina tudo o que faz.
        @interrogatorio
        helena (feliz): Até que enfim alguém usou uma lupa! Vidro de chumbo, lapidação minha. Três semanas de trabalho.
        helena: Em agosto entrei no cofre para limpar a vitrine e dei de cara com a minha réplica, etiquetada como verdadeira.
        * [razao] E você contou ao Vance.
        > helena (bravo): Contei. Fui para a rua antes do almoço.
        * [empatia] Ninguém acreditou em você.
        > helena (triste): Acreditaram. Foi esse o problema.
        * [ironia] Você roubou a sua própria obra.
        > helena (feliz): Recuperei. O termo técnico é recuperei.
        helena: O perito do seguro vem no dia 20. Até lá a pedra falsa precisava sumir. Eu só cheguei primeiro.
        helena: Quem encomendou a réplica está no meu livro. Não quero que acredite em mim. Quero que leia.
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
        clara: O homem do alarme encomenda a pedra falsa em julho, visita o cofre no domingo e some na segunda.
        iris (desconfiado): Relojoeiro não compra pedra por conta própria. Alguém mandou.
        clara: O Vance jura que mal conhece o sujeito.
        iris (feliz): Que bom que a central telefônica anota tudo.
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
        narra: Você disca ${WORKSHOP}. Chama nove vezes.
        tel vitor (medo): Quem fala?
        voce: S.Q.L., 4ª Delegacia. Aqui é {nome}, do porão.
        tel vitor (surpreso): Do porão? Ainda existe gente no porão?
        * [empatia] Vitor, você está em perigo?
        > tel vitor (triste): Eu conserto relógio. Sei quando uma coisa está no fim da corda.
        * [razao] Quem mandou você encomendar a réplica?
        > tel vitor (medo): Por telefone, não. O telefone desta cidade tem mais de um dono.
        * [ironia] Existe, com goteira e tudo.
        > tel vitor (feliz): Goteira é o relógio de quem não tem dinheiro.
        tel vitor: Amanhã às oito eu vou aí e conto tudo. Se eu me atrasar, confie na hora que eu deixar.
        voce (desconfiado): Que hora?
        tel vitor (medo): Alguém liga para cá e não diz nada. Acabou de ligar. Eu ouço a chuva dele e ouço a minha. É a mesma chuva.
        narra: A linha cai.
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
        clara (medo): Beco da Oficina, esquina. Ele está na porta!
        iris (bravo): O carro da reportagem corre mais que a viatura. Vão!
        @beco
        narra: Onze e vinte. Na cabine da esquina, o fone balança no fio. A oficina está aberta e vazia. O café no balcão ainda solta vapor.
        clara (desconfiado): Saiu correndo ou saiu com pressa. Não é a mesma coisa.
        voce: Vou deixar um bilhete. "Ligue para o porão, ${BASEMENT}, a qualquer hora."
        narra: Vocês esperam até uma da manhã. O comissário passa um rádio e manda todo mundo para casa.
        narra: Às quatro, batem à sua porta.
        clara (triste): Beco da Oficina. Não precisa correr.
        narra: Vitor Kael está caído ao lado da própria vitrine. Na parede, quarenta relógios, cada um com a sua opinião. O do pulso parou às 02:17.
        rangel (triste): Latrocínio. Eu estava na minha sala quando o rádio chamou, vim direto. O Cais é assim, sangue novo. Leva os bons.
        voce (triste): Tem um papel na mão dele.
        narra: Meia etiqueta de carga, rasgada. "Doca 3, vol. 21". O último algarismo ficou no chão de outro lugar.
      `,
    },
  ],
};
