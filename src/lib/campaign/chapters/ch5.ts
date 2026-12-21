import { BASEMENT, THEFT_DAY, WORKSHOP } from "../archive";
import type { Chapter } from "../types";

export const chapter5: Chapter = {
  number: 5,
  title: "A pedra errada",
  when: "Quarta-feira, 17 de novembro de 1954, onze da noite",
  teaser: "Duas iniciais riscadas na base do diamante mudam tudo, e uma ligação no meio da madrugada mostra que alguém está perto demais.",
  place: "beco",
  headline: {
    title: "Relojoeiro é encontrado morto",
    deck: "Vitor Kael, de 38 anos, foi morto ao lado da própria oficina, e a delegacia já fala em assalto antes mesmo do laudo.",
    briefs: ["Relógio de pulso parou às 02:17", "Comissário pede calma aos moradores do Cais", "Oficina permanece fechada"],
  },
  steps: [
    {
      kind: "scene",
      id: "5.a",
      script: `
        @gabinete
        narra: O gabinete do comissário está vazio e no escuro. Dentro da gaveta de provas, o Diamante Escarlate fica guardado num saquinho simples amarrado com barbante.
        iris: Temos cinco minutos no máximo antes de alguém subir, e nem me pergunta como eu consegui essa chave.
        voce (surpreso): Olha aqui na base da pedra, tem duas letras riscadas bem pequenas: H.V.
        iris (surpreso): H.V. de Helena Vasconcelos! Essa mulher tem mania de assinar tudo o que passa pela mão dela.
        @interrogatorio
        helena (feliz): Até que enfim alguém nessa delegacia pegou uma lupa para olhar a pedra! Isso aí é vidro de chumbo, lapidado por mim em três semanas de bancada.
        helena: Em agosto eu entrei no cofre para fazer a limpeza da vitrine e dei de cara com a minha própria réplica ali dentro, com etiqueta de diamante original.
        * [razao] E você foi falar direto com o Vance sobre isso?
        > helena (bravo): Fui no mesmo minuto, e ele me botou para fora da galeria antes de eu terminar de falar, nem quis olhar a pedra.
        * [empatia] Ninguém quis te ouvir na época?
        > helena (triste): Pior, eles sabiam muito bem que era verdade, só que ninguém ia estragar um esquema daqueles por causa de uma funcionária.
        * [ironia] Então você invadiu a galeria para roubar o seu próprio trabalho.
        > helena (feliz): Eu fui buscar o que era meu antes que sobrasse para mim quando a farsa estourasse.
        helena: O perito da seguradora chega no dia vinte, então aquela pedra falsa precisava sumir do cofre antes dele aparecer, e eu só cheguei lá antes do pessoal deles.
        helena: Quem encomendou a réplica está registrado no meu livro de pedidos. Se não quiser acreditar na minha palavra, é só abrir e conferir.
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
        clara: Pronto, agora a história fecha! O técnico do alarme encomenda o diamante falso em julho, entra no cofre pouco antes do apagão no domingo e some na segunda-feira.
        iris (desconfiado): Um relojoeiro não paga caro por uma réplica dessas só por brincadeira, alguém mandou ele fazer isso.
        clara: E o Arthur Vance jurou de pé junto lá na galeria que mal conhecia o sujeito.
        iris (feliz): Sorte nossa que a central telefônica guarda tudo, vamos conferir se eles realmente quase não se falavam.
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
        narra: Você disca ${WORKSHOP}. O telefone chama nove vezes no meio da chiadeira da linha até alguém atender com a respiração ofegante.
        tel vitor (medo): Alô? Quem está falando?
        voce: Aqui é {nome}, da S.Q.L., na 4ª Delegacia.
        tel vitor (surpreso): Da S.Q.L.? Eu achei que não tinha mais ninguém trabalhando naquele porão.
        * [empatia] Vitor, calma, você está correndo perigo agora?
        > tel vitor (triste): Estou, detetive, faz dois dias que eu não consigo pregar o olho sentindo que tem gente rondando a minha porta.
        * [razao] Quem mandou você encomendar aquela réplica de vidro para a Helena?
        > tel vitor (medo): Por telefone eu não falo nenhum nome, porque nessa cidade a gente nunca sabe quem pode estar escutando na extensão.
        * [ironia] Ainda tem gente aqui embaixo, sim, dividindo a sala com a goteira.
        > tel vitor (feliz): Pois é, o único lugar que ainda presta nessa delegacia é esse porão aí.
        tel vitor: Amanhã às oito da manhã eu apareço aí e conto tudo o que sei. E escuta bem, se eu não chegar na hora, confia no horário que eu deixar.
        voce (desconfiado): Como assim? Que horário, Vitor?
        tel vitor (medo): Espera... tem alguém ligando para cá desde cedo sem falar nada, acabou de ligar de novo e eu consigo ouvir a mesma chuva na linha dele. Tem gente aqui fora!
        narra: Um estalo seco ecoa no fone e a ligação cai.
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
        clara (medo): Beco da Oficina, bem na esquina! Quem ligou estava a poucos metros da porta dele!
        iris (bravo): O carro do jornal chega mais rápido que a viatura daqui, vão correndo agora!
        @beco
        narra: Já passam das onze e vinte quando vocês chegam. Na cabine da esquina o fone balança solto no fio, a porta da oficina está encostada e ainda tem uma xícara de café quente no balcão.
        clara (desconfiado): Quem sai deixando a porta aberta e o café quente não fugiu, saiu achando que ia voltar em cinco minutos.
        voce: Vou deixar um bilhete em cima do balcão com o ramal do porão, ${BASEMENT}, dizendo para ele ligar a qualquer hora.
        narra: Vocês ficam esperando na chuva até uma da manhã, quando o comissário manda pelo rádio todo mundo encerrar o plantão e ir para casa.
        narra: Às quatro da madrugada, alguém bate com força na sua porta.
        clara (triste): É no Beco da Oficina... mas já não adianta correr.
        narra: Vitor Kael está caído na calçada ao lado da própria vitrine, enquanto dezenas de relógios continuam batendo lá dentro. O relógio no pulso dele parou às 02:17.
        rangel (triste): Foi assalto que acabou mal, eu estava na delegacia quando o rádio chamou e vim na hora. O Cais anda perigoso demais.
        voce (triste): Espera, a mão dele está fechada com força, tem um pedaço de papel preso entre os dedos.
        narra: É metade de uma etiqueta de carga rasgada na pressa, onde ainda dá para ler "Doca 3, vol. 21". O último número se perdeu no rasgo.
      `,
    },
  ],
};
