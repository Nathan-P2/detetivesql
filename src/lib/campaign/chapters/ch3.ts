import { CODE } from "../archive";
import type { Chapter } from "../types";

export const chapter3: Chapter = {
  number: 3,
  title: "A dama de vermelho",
  when: "Terça-feira, 16 de novembro de 1954, oito da manhã",
  teaser: "Cem convidados entraram na festa. Um vestido não saiu.",
  place: "atelie",
  headline: {
    title: "Presa a dama de vermelho",
    deck: "Comissário Rangel recupera o Diamante Escarlate e posa para doze fotografias.",
    briefs: ["Seguradora marca perícia para o dia 20", "Curador chora de alívio", "Sobe o preço da seda vermelha"],
  },
  steps: [
    {
      kind: "scene",
      id: "3.a",
      script: `
        @porao
        narra: Íris passa café. Clara estende fotografias molhadas num varal de barbante, presas com grampos de cabelo.
        clara: A portaria anotou quem chegou e quem foi embora. Eu fotografei os dois lados. Um dos dois mente, e não é a minha câmera.
        iris: Quando a portaria não sabe, ela deixa em branco. Para a Matilde, em branco se chama NULL.
        clara (triste): Que nome triste.
        iris: NULL não é zero nem é espaço. É uma resposta que ninguém deu. Por isso não se pergunta se é igual. Pergunta-se IS NULL.
        * [ironia] Já namorei alguém assim.
        > clara (feliz): Todo mundo já.
        * [empatia] Você não dormiu, Clara.
        > clara: Durmo quando a edição fecha. Fecha às quatro e abre às cinco.
        * [razao] Quem faltou à festa também fica em branco.
        > iris (feliz): Muito bem. Então cuidado para não prender quem ficou em casa.
        clara: Ache o meu vestido. Chegou, posou e não saiu.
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
        clara (feliz): Viúva Valmont! Olha aqui, foto dezessete. Véu, luvas, vestido vermelho.
        iris (desconfiado): Não existe Valmont nesta cidade. Procurei no cadastro, na lista telefônica e no cemitério.
        voce: Então ela inventou um marido só para enterrar.
        iris: E saiu por onde ninguém anota. A perícia varreu a casa inteira. Veja o que ela deixou pelo caminho.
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
        iris (surpreso): Carmim de restauro. Isso não se compra em loja de tecido.
        clara: Terebintina na escada, tinta de restauro no vestido. A nossa viúva mexe com quadro.
        iris: A galeria tem oficina própria, e quem sai de lá costuma sair brigado.
        iris (desconfiado): Crachá de quem sai volta para a gaveta. Se não voltou, alguém ficou com a chave da casa.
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
        iris (triste): Helena Vasconcelos. Ela limpou o retrato do meu pai. Devolveu a ele um olho que a umidade tinha comido.
        clara: Ateliê na Ladeira do Farol. Eu dirijo.
      `,
    },
    {
      kind: "confront",
      id: "3.x",
      who: "helena",
      place: "atelie",
      intro: `
        narra: Um sótão na Ladeira do Farol, seis andares sem elevador. Helena Vasconcelos limpa um santo de madeira e não levanta os olhos.
        helena: Cuidado com o santo, ele ainda está molhado.
        helena (desconfiado): A polícia sobe seis andares por um quadro torto ou por um crime. Qual dos dois?
      `,
      lies: [
        {
          mood: "neutro",
          text: "Saí da Lumière em agosto e devolvi tudo. Avental, chave, crachá. Até a xícara.",
          proofs: ["3.3"],
          deflect: "Bonito papel. Mas está limpando o quadro errado.",
          broken: `
            helena (surpreso): O 152. Ele não abre mais porta nenhuma.
            helena: Há quem guarde cartas. Eu guardei um crachá.
          `,
        },
        {
          mood: "feliz",
          text: "No domingo eu estava no Teatro Municipal, primeira fila. Nem cheguei perto daquela escada.",
          proofs: ["3.2"],
          deflect: "E o que isso prova? Que alguém foi a uma festa sem mim.",
          broken: `
            helena (triste): Carmim de restauro. Eu mesma tingi.
            helena: Que amadorismo.
          `,
        },
      ],
      outro: `
        helena: Está bem. A viúva era eu. Ninguém encara uma viúva por muito tempo.
        helena (desconfiado): Só que falta a pergunta principal. O que foi que eu tirei daquele cofre?
        * [razao] O Diamante Escarlate.
        > helena: É o que está escrito na ficha.
        * [empatia] Por que você voltou lá, Helena?
        > helena (triste): Porque em agosto eu vi uma coisa e ninguém quis ouvir.
        * [ironia] Se foi a xícara, eu finjo que não vi.
        > helena (feliz): Antes fosse.
        helena (bravo): Quem me deu a cópia do crachá sabia de tudo. Pergunte a ele quem mandou...
        narra: A porta bate na parede. Rangel ocupa o vão inteiro.
        rangel (feliz): Belo trabalho, sangue novo! Seis andares, hein? Algemas nela. E olha a pedra ali, embaixo do abajur, feito enfeite.
        helena (bravo): Siga o dinheiro! Não a pedra!
        rangel: Caso encerrado. O prefeito vai querer foto.
        @porao
        iris (desconfiado): Dúvida de velha, meu bem. Quem rouba a pedra mais famosa da cidade deixa ela em cima da mesa, embaixo de um abajur?
      `,
    },
  ],
};
