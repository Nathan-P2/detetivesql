import { CODE } from "../archive";
import type { Chapter } from "../types";

export const chapter3: Chapter = {
  number: 3,
  title: "A dama de vermelho",
  when: "Terça-feira, 16 de novembro de 1954, oito da manhã",
  teaser: "Cem convidados cruzaram o saguão na chuva. Um vestido vermelho nunca saiu.",
  place: "atelie",
  headline: {
    title: "Presa a dama de vermelho",
    deck: "Comissário Rangel recupera o Diamante Escarlate no sótão da Ladeira e posa para doze flashes.",
    briefs: [
      "Seguradora marca perícia oficial para o dia 20",
      "Curador enxuga o rosto diante dos repórteres",
      "Sobe o preço da seda vermelha no centro",
    ],
  },
  steps: [
    {
      kind: "scene",
      id: "3.a",
      script: `
        @porao
        narra: Cheiro de fixador ácido e café frio. Clara prende as fotos da rua no varal de barbante, ainda pingando no ladrilho.
        clara: A portaria anotou quem entrou e quem saiu. Eu fotografei os dois lados da calçada. Um dos dois mente, e a minha lente não dorme.
        iris: Quando a portaria não sabe, meu bem, ela deixa o quadrado em branco. Para a Matilde, esse branco se chama NULL.
        clara (triste): Nome de gaveta vazia.
        iris: NULL não é zero nem espaço. É uma pergunta que ficou sem resposta. Não se pergunta se é igual. Pergunta-se IS NULL.
        * [ironia] Conheci gente assim na capital.
        > clara (feliz): Na redação também. A gente chama de diretor de vendas.
        > voce: Pelo menos o diretor não trava a consulta.
        * [empatia] Você virou a noite no escuro, Clara.
        > clara (neutro): Revelo de madrugada, imprimo às quatro, tomo café às cinco.
        > clara (feliz): Dormir é vício de quem não tem furo na mesa.
        * [razao] Quem faltou à festa também deixa os dois lados em branco.
        > iris (feliz): Olho vivo. Filtre a entrada primeiro, ou vai prender metade do bairro no pijama.
        clara (desconfiado): Ache o meu vestido vermelho. Entrou na festa, virou negativo, e não existe na saída.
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
        clara (feliz): Viúva Valmont! Olha a foto dezessete. Véu preto, luva comprida e o vestido vermelho inteirinho.
        iris (desconfiado): Não há Valmont na lista telefônica, no arquivo da prefeitura nem no cemitério. Nem viúva, nem finado.
        voce: Então ela inventou um marido só para ter um motivo de usar véu.
        iris: Entrou às 21:34 e evaporou sem passar na portaria. A perícia varreu os dois caminhos. Veja o que ficou pelo chão.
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
        iris (surpreso): Carmim de restauro. Isso não se compra em armarinho de esquina, meu bem.
        clara: Terebintina na escada, carmim no tecido. A nossa viúva entende mais de verniz do que de luto.
        iris: A Lumière mantém oficina própria. Gente que limpa tela antiga e raramente sai de lá sorrindo.
        iris (desconfiado): Quando alguém sai, o crachá volta para a gaveta. Se não voltou, alguém guardou a chave da casa.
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
        iris (triste): Helena Vasconcelos. Ela salvou o retrato do meu pai, anos atrás. Devolveu o olhar que a umidade tinha roído.
        clara (neutro): Ateliê na Ladeira do Farol. Já estou com a chave do carro no bolso.
      `,
    },
    {
      kind: "confront",
      id: "3.x",
      who: "helena",
      place: "atelie",
      intro: `
        narra: Sótão na Ladeira do Farol, seis andares sem elevador. O ar cheira a terebintina e madeira velha. Helena limpa um santo com algodão firme, sem olhar para a porta.
        helena: Não encoste no manto. A camada de verniz ainda respira.
        helena (desconfiado): A polícia sobe seis lances por um quadro torto ou por um erro alheio. Qual dos dois?
      `,
      lies: [
        {
          mood: "neutro",
          text: "Saí da Lumière em agosto e devolvi tudo. Avental, chave, crachá. Até a xícara rachada.",
          proofs: ["3.3"],
          deflect: "Papel aceita qualquer carimbo. O senhor está limpando a camada errada.",
          broken: `
            helena (surpreso): O 152. Ele já não abre porta nenhuma sem ajuda.
            helena (triste): Há quem guarde cartas de amor. Eu guardei um crachá.
          `,
        },
        {
          mood: "feliz",
          text: "No domingo eu estava no Teatro Municipal, primeira fila. Nem cheguei perto daquela escada.",
          proofs: ["3.2"],
          deflect: "E isso prova o quê? Que alguém comprou seda da mesma cor?",
          broken: `
            helena (triste): Carmim de restauro. Eu mesma tingi o forro na pia.
            helena (neutro): Que amadorismo o meu deixar um fio na dobradiça.
          `,
        },
      ],
      outro: `
        helena: Está bem. A viúva era eu. Ninguém olha duas vezes para quem veste luto.
        helena (desconfiado): Só que o senhor ainda não fez a pergunta que importa. O que foi que eu tirei daquele cofre?
        * [razao] O Diamante Escarlate. Está na ocorrência.
        > helena (neutro): Está escrito na ficha. A ficha quase nunca é a tela inteira.
        > helena (desconfiado): Alguém pintou por cima antes de eu chegar.
        * [empatia] Por que você voltou lá, Helena?
        > helena (triste): Porque em agosto eu vi uma sujeira por baixo do verniz e ninguém quis olhar.
        > helena: Eu não sou ladra. Eu sou restauradora. Assino até o que dá errado.
        * [ironia] Se foi só a xícara, eu rasgo o boletim.
        > helena (feliz): Quem me dera fosse porcelana.
        > helena (neutro): Daria menos trabalho para a polícia limpar a própria bagunça.
        helena (bravo): Quem me passou a cópia do crachá sabia a hora exata. Pergunte a ele quem pagou...
        narra: A porta bate no batente com força. Rangel ocupa o vão inteiro, chapéu de feltro pingando no assoalho.
        rangel (feliz): Belo faro, sangue novo! Seis andares de escada e já trouxe o peixe. Algemas nela.
        rangel (feliz): Olha a pedra ali, embaixo do abajur, feito bibelô de sala.
        helena (bravo): Siga o dinheiro! Não a pedra!
        rangel (neutro): Caso encerrado, doutor. O prefeito adora um número redondo e um retrato na capa.
        @porao
        narra: No porão, o rádio comemora a prisão. Íris não toca no café.
        iris (desconfiado): Dúvida de velha, meu bem. Quem rouba a pedra mais cara da cidade deixa ela em cima da mesa, debaixo de um abajur?
      `,
    },
  ],
};
