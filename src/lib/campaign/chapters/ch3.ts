import { CODE } from "../archive";
import type { Chapter } from "../types";

export const chapter3: Chapter = {
  number: 3,
  title: "A dama de vermelho",
  when: "Terça-feira, 16 de novembro de 1954, oito da manhã",
  teaser: "Cem convidados passaram pela portaria da galeria na noite do roubo, mas uma mulher de vestido vermelho nunca apareceu na saída.",
  place: "atelie",
  headline: {
    title: "Presa a dama de vermelho",
    deck: "O comissário Rangel encontra o Diamante Escarlate no sótão da Ladeira do Farol e posa para os fotógrafos.",
    briefs: [
      "Seguradora marca perícia oficial para o dia 20",
      "Curador agradece à polícia diante da imprensa",
      "Sobe a procura por seda vermelha no centro",
    ],
  },
  steps: [
    {
      kind: "scene",
      id: "3.a",
      script: `
        @porao
        narra: O porão está com cheiro de produto fotográfico e café frio enquanto Clara pendura as fotos da festa num barbante esticado de um canto ao outro.
        clara: A portaria da galeria anotou quem chegou e quem saiu, e eu fotografei todo mundo na calçada para conferir se bate.
        iris: Só fica de olho num detalhe, porque quando a portaria deixa um horário em branco, a Matilde registra isso como NULL.
        clara (triste): Que nome esquisito para um campo vazio.
        iris: É importante saber que NULL não é zero nem espaço em branco, é simplesmente ausência de dado, então você não compara com sinal de igual, tem que perguntar com IS NULL.
        * [ironia] Conheci bastante gente assim na capital, presente na lista e ausente na hora do trabalho.
        > clara (feliz): Na redação também tem aos montes, lá a gente chama isso de diretoria.
        * [empatia] Você nem dormiu para revelar essas fotos todas, Clara.
        > clara (feliz): Revelo de madrugada, mando para o jornal às quatro e tomo um café forte às cinco, já me acostumei com essa rotina.
        * [razao] Mas quem recebeu convite e não apareceu também vai ficar com os dois horários vazios.
        > iris (feliz): Bem lembrado, então filtra primeiro quem tem horário de chegada preenchido, senão você vai acusar metade da cidade à toa.
        clara (desconfiado): Acha logo essa mulher de vestido vermelho para mim, porque ela entrou na galeria, saiu nas minhas fotos e depois sumiu do mapa.
      `,
    },
    {
      kind: "mission",
      id: "3.1",
      title: "Quem não saiu",
      from: "clara",
      teaches: "null",
      brief:
        "A lista da portaria está na gaveta `convidados`. Quem faltou à festa tem `chegada` e `saida` em branco. Quero quem chegou e nunca saiu.",
      question: "Que nome entrou na festa e não saiu?",
      format: "O nome, como está no convite",
      answer: ["Viúva Valmont"],
      hints: [
        "Vazio não se compara com o sinal de igual. É IS NULL para o que falta e IS NOT NULL para o que existe. Sem a segunda parte, você prende todos os ausentes.",
        "SELECT nome, chegada, saida\nFROM convidados\nWHERE chegada IS ___\n  AND saida IS ___;",
        "SELECT nome, chegada, saida\nFROM convidados\nWHERE chegada IS NOT NULL\n  AND saida IS NULL;",
      ],
      clue: {
        title: "Viúva Valmont",
        text: "Chegou à festa às 21:34 e nunca passou pela portaria na saída. Ninguém com esse nome mora na cidade.",
      },
    },
    {
      kind: "scene",
      id: "3.b",
      script: `
        clara (feliz): Viúva Valmont! Dá uma olhada nessa foto aqui: véu preto, luva comprida e o vestido vermelho por baixo.
        iris (desconfiado): Acabei de checar e não existe nenhum Valmont na lista telefônica, nem no cadastro da prefeitura, nem nos cartórios da cidade.
        voce: Ou seja, ela inventou esse nome todo só para entrar na festa de véu e ninguém reparar no rosto.
        iris: Entrou às 21:34 e sumiu sem passar pela portaria, então deve ter saído pela escada de serviço. Vamos ver o que a perícia recolheu por lá.
      `,
    },
    {
      kind: "mission",
      id: "3.2",
      title: "O mesmo objeto, duas vezes",
      from: "iris",
      teaches: "in",
      brief: `A gaveta \`provas\` tem tudo o que a perícia recolheu. Na ocorrência \`${CODE.theft}\`, compare só dois lugares: a \`Sala do Cofre\` e a \`Escada de Serviço\`.`,
      question: "Que item foi encontrado nos dois lugares?",
      format: "O nome do item, como está no laudo",
      answer: ["Fio de seda vermelha"],
      hints: [
        "IN é uma lista de valores aceitos e economiza um monte de OR. Ponha o resultado em ordem de item e o repetido salta aos olhos.",
        `SELECT local, item\nFROM provas\nWHERE ocorrencia = ${CODE.theft}\n  AND local IN ('___', '___')\nORDER BY ___;`,
        `SELECT local, item, descricao\nFROM provas\nWHERE ocorrencia = ${CODE.theft}\n  AND local IN ('Sala do Cofre', 'Escada de Serviço')\nORDER BY item;`,
      ],
      clue: {
        title: "Fio de seda vermelha",
        text: "Estava na dobradiça do cofre e no corrimão da escada. Tingido à mão, com carmim de restauro.",
      },
    },
    {
      kind: "scene",
      id: "3.c",
      script: `
        iris (surpreso): Carmim de restauro? Esse tipo de tinta não se compra em qualquer armarinho de esquina, é coisa específica de oficina de arte.
        clara: Cheiro de terebintina na escada e tecido tingido com carmim de restauro, não tem dúvida de que ela mexe com quadros.
        iris: A própria Galeria Lumière tem uma oficina de restauro nos fundos, e o pessoal que trabalha lá costuma sair bem insatisfeito com o Vance.
        iris (desconfiado): E pela regra deles, quando um funcionário sai da galeria, tem que devolver o crachá. Se alguém saiu e ficou com o cartão, pode ser quem estamos procurando.
      `,
    },
    {
      kind: "mission",
      id: "3.3",
      title: "O crachá que não voltou",
      from: "iris",
      teaches: "distinct",
      brief:
        "Procure na gaveta `crachas` quem trabalhava com restauro, já foi embora (`saiu_em` preenchido) e nunca devolveu o crachá (`devolvido_em` em branco). Se não souber como a galeria escreve as funções, peça a lista com DISTINCT.",
      question: "Quem saiu da oficina de restauro e ficou com o crachá?",
      format: "Nome e sobrenome",
      answer: ["Helena Vasconcelos"],
      hints: [
        "SELECT DISTINCT funcao mostra cada função uma vez. Restaurador, restauradora, assistente de restauro: um LIKE bem escolhido pega todos.",
        "SELECT numero, nome, funcao, saiu_em, devolvido_em\nFROM crachas\nWHERE funcao LIKE '%___%'\n  AND saiu_em IS ___\n  AND devolvido_em IS ___;",
        "SELECT numero, nome, funcao, saiu_em, devolvido_em\nFROM crachas\nWHERE funcao LIKE '%restaur%'\n  AND saiu_em IS NOT NULL\n  AND devolvido_em IS NULL;",
      ],
      clue: {
        title: "Crachá 152",
        text: "Helena Vasconcelos, restauradora. Saiu da galeria em 6 de agosto e nunca devolveu o crachá.",
      },
    },
    {
      kind: "scene",
      id: "3.d",
      script: `
        iris (triste): Helena Vasconcelos... puxa, ela restaurou o retrato do meu pai faz uns anos, fez um trabalho lindo.
        clara (neutro): O ateliê dela fica na Ladeira do Farol, já estou com a chave do carro na mão se você quiser ir agora.
      `,
    },
    {
      kind: "confront",
      id: "3.x",
      who: "helena",
      place: "atelie",
      intro: `
        narra: O ateliê fica num sótão da Ladeira do Farol, depois de seis lances de escada sem elevador. O cheiro de terebintina toma conta da sala, onde Helena limpa uma imagem de madeira sem nem olhar para a porta.
        helena: Só toma cuidado para não encostar nessa peça porque o verniz ainda está secando.
        helena (desconfiado): Faz tempo que eu não recebo visita da polícia aqui em cima, então pode ir falando logo o que vocês querem.
      `,
      lies: [
        {
          mood: "neutro",
          text: "Eu saí da Galeria Lumière em agosto e devolvi tudo o que era deles, avental, chave, crachá, não fiquei com absolutamente nada de lá.",
          proofs: ["3.3"],
          deflect: "Isso aí não quer dizer nada, detetive, você está batendo na porta errada.",
          broken: `
            helena (surpreso): O crachá 152... olha, depois que eu fui demitida ele nem abria mais porta nenhuma sozinho.
            helena (triste): Eu fiquei com ele guardado na gaveta por teimosia mesmo, depois de seis anos trabalhando naquele lugar.
          `,
        },
        {
          mood: "feliz",
          text: "No domingo à noite eu estava no Teatro Municipal assistindo à peça da primeira fila, nem cheguei perto daquela escada de serviço.",
          proofs: ["3.2"],
          deflect: "E o que isso prova contra mim? Qualquer mulher nessa cidade pode ter um vestido vermelho.",
          broken: `
            helena (triste): Carmim de restauro... eu mesma tingi o forro daquele vestido na pia aqui do ateliê.
            helena (neutro): Que descuido idiota deixar um fio preso bem na dobradiça do cofre.
          `,
        },
      ],
      outro: `
        helena: Está bem, era eu debaixo daquele véu, porque com roupa de luto ninguém fica reparando no rosto de ninguém numa festa cheia.
        helena (desconfiado): Mas antes de sair comemorando, você chegou a conferir o que foi mesmo que eu tirei daquele cofre?
        * [razao] O Diamante Escarlate, está registrado na ocorrência da delegacia.
        > helena (desconfiado): Está registrado na ocorrência porque o Vance disse que era o diamante, mas ninguém aqui conferiu a pedra de perto.
        * [empatia] Por que você se arriscou desse jeito para voltar lá dentro, Helena?
        > helena (triste): Porque em agosto eu descobri uma sujeira grande lá dentro, tentei avisar e fui demitida no mesmo dia, então decidi resolver do meu jeito.
        * [ironia] Se você subiu até o cofre no meio de um apagão para pegar uma xícara, eu rasgo o boletim agora.
        > helena (feliz): Quem dera fosse só isso, daria muito menos dor de cabeça para vocês na delegacia.
        helena (bravo): Quem me passou a cópia do crachá sabia a hora exata do apagão, e se você quer saber a verdade, pergunta para ele quem pagou...
        narra: A porta se abre de uma vez com um estrondo e o comissário Rangel entra na sala com o chapéu pingando água no assoalho.
        rangel (feliz): Belo trabalho, valeu a pena subir esses seis andares porque pegamos a ladra em flagrante, podem algemar ela agora!
        rangel (feliz): E olha só a pedra ali em cima da mesa, bem embaixo do abajur, como se fosse enfeite de sala!
        helena (bravo): Não se deixa enganar por essa pedra, detetive, segue o rastro do dinheiro que você vai entender tudo!
        rangel (neutro): Caso encerrado, pessoal. O prefeito já vai receber o relatório e os fotógrafos estão esperando lá embaixo.
        @porao
        narra: De volta ao porão, o rádio noticia a prisão em tom de festa, mas Íris continua encarando o caderno sem encostar no café.
        iris (desconfiado): Me tira uma dúvida, porque isso não entra na minha cabeça: quem rouba o diamante mais caro da cidade e deixa ele jogado em cima da mesa, debaixo de um abajur?
      `,
    },
  ],
};
