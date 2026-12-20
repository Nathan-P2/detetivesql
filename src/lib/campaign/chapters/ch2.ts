import { THEFT_DAY } from "../archive";
import type { Chapter } from "../types";

export const chapter2: Chapter = {
  number: 2,
  title: "Doze minutos de escuro",
  when: "Segunda-feira, 15 de novembro de 1954, nove da manhã",
  teaser: "A fita das portas acusa o chefe da segurança. Ele diz que a fita está certa, e que o ladrão não é ele.",
  place: "galeria",
  headline: {
    title: "Crachá estava em dois lugares",
    deck: "A fita das portas desmonta a acusação contra o segurança. Alguém copiou o acesso.",
    briefs: ["Curador pede desculpas em público", "Fábrica de velas festeja o apagão", "Chuva entra no décimo dia"],
  },
  steps: [
    {
      kind: "scene",
      id: "2.a",
      script: `
        @galeria
        narra: A Galeria Lumière amanhece com cheiro de cera e champanhe velho. A porta do cofre está aberta. No veludo, só a marca funda da pedra.
        vance (triste): Quarenta e dois quilates. Atravessou dois oceanos para sumir entre a sobremesa e o café.
        vance: Arthur Vance, diretor e curador. Avisaram que viria alguém do porão. Eu esperava mais poeira.
        * [ironia] Bati os sapatos no seu tapete antes de entrar.
        > vance (bravo): É um Aubusson do século dezoito!
        > vance (desconfiado): Um pouco de respeito com o que ainda não roubaram.
        * [razao] Quem consegue abrir este cofre?
        > vance: Só quem tem crachá autorizado. Quatro pessoas em toda a casa.
        > vance: E nenhuma delas sai por aí com um pé de cabra.
        * [empatia] Deve ser duro perder uma peça dessas.
        > vance (surpreso): É gentil da sua parte.
        > vance (triste): Ninguém tinha perguntado por mim desde ontem.
        vance: Cada porta desta casa grava uma fita. Crachá, sala, entrada, saída. O comissário já sabe o que ela diz.
        bruno: Diz que fui eu.
        vance (desconfiado): Bruno Marchetti, chefe de segurança. Por mais alguns minutos.
        bruno: Passei o apagão na monitoria. Religuei o gerador na mão.
        bruno (bravo): Lê a fita. Não lê a cara dele.
      `,
    },
    {
      kind: "mission",
      id: "2.1",
      title: "A porta do cofre",
      from: "bruno",
      teaches: "between",
      brief:
        "A fita das portas está na gaveta `acessos`. A luz caiu às `22:38` e voltou às `22:50` do dia `1954-11-14`. Quero a linha da `Sala do Cofre` nesse intervalo.",
      question: "Que crachá abriu a Sala do Cofre durante o apagão?",
      format: "Só o número do crachá",
      answer: ["417"],
      hints: [
        "AND junta condições e a linha tem que obedecer a todas. BETWEEN pega um intervalo. Aqui a hora é texto, então vai entre aspas.",
        "SELECT *\nFROM acessos\nWHERE setor = '___'\n  AND data = '___'\n  AND entrada BETWEEN '___' AND '___';",
        `SELECT cracha, entrada, saida\nFROM acessos\nWHERE setor = 'Sala do Cofre'\n  AND data = '${THEFT_DAY}'\n  AND entrada BETWEEN '22:38' AND '22:50';`,
      ],
      clue: {
        title: "Crachá 417",
        text: "Abriu a Sala do Cofre às 22:42, em pleno apagão, e saiu às 22:49. Está em nome de Bruno Marchetti.",
      },
    },
    {
      kind: "scene",
      id: "2.b",
      script: `
        bruno: Quatrocentos e dezessete. É o meu.
        vance: Vou ligar para o comissário.
        bruno (bravo): Ele nunca saiu do meu pescoço.
        tel iris: Meu bem, uma pessoa só ocupa um lugar de cada vez. Um crachá também. Pergunte à fita por onde mais o 417 andou.
      `,
    },
    {
      kind: "mission",
      id: "2.2",
      title: "Dois lugares, um crachá",
      from: "iris",
      teaches: "order",
      brief:
        "Siga o crachá `417` pelo dia `1954-11-14` inteiro, em ordem de `entrada`. Às 22:42 ele abre o cofre. Veja onde mais ele está nesse mesmo minuto.",
      question: "Em que outro setor o 417 já estava quando o cofre foi aberto?",
      format: "O nome do setor",
      answer: ["Sala de Monitoramento"],
      hints: [
        "ORDER BY põe a fita em ordem. Em ordem ela conta uma história, e às vezes se contradiz. Compare a entrada de uma linha com a saída da anterior.",
        "SELECT setor, entrada, saida\nFROM acessos\nWHERE cracha = ___\n  AND data = '___'\nORDER BY ___;",
        `SELECT setor, entrada, saida\nFROM acessos\nWHERE cracha = 417\n  AND data = '${THEFT_DAY}'\nORDER BY entrada;`,
      ],
      clue: {
        title: "O crachá em dois lugares",
        text: "Às 22:42 o 417 abre o cofre. Só que ele estava na Sala de Monitoramento desde as 22:05 e só saiu às 23:55. Alguém fez uma cópia.",
      },
    },
    {
      kind: "scene",
      id: "2.c",
      script: `
        voce: O 417 entrou na monitoria às 22:05 e só saiu às 23:55. Às 22:42 ele também estava no cofre.
        bruno (surpreso): Dois crachás.
        vance (surpreso): Isso é impossível.
        * [ironia] Um homem em dois lugares é impossível. Um papelão em dois lugares é só papelaria.
        > bruno (feliz): Gostei dessa.
        > bruno: Simples e direto.
        * [razao] Quem sabe copiar um crachá desta casa?
        > vance (medo): Ninguém! Quer dizer, só quem cuida das fechaduras.
        > vance (desconfiado): Eu não acompanho esses detalhes técnicos.
        * [empatia] Bruno, você não precisa provar mais nada.
        > bruno: Preciso. Sempre preciso.
        > bruno: Quem já pagou cadeia aprende a guardar recibo.
        bruno (desconfiado): Quem usou a cópia sabia a hora da luz. E alguém preparou o cofre antes.
      `,
    },
    {
      kind: "mission",
      id: "2.3",
      title: "A última visita",
      from: "bruno",
      teaches: "limit",
      brief:
        "Ninguém esvazia um cofre em sete minutos de escuro sem ter passado lá antes. Ache a última entrada na `Sala do Cofre` no dia `1954-11-14`, antes das `22:38`. O dono de cada crachá está na gaveta `crachas`.",
      question: "Quem foi a última pessoa a entrar na Sala do Cofre antes de a luz cair?",
      format: "Nome e sobrenome",
      answer: ["Vitor Kael"],
      hints: [
        "ORDER BY coluna DESC põe o mais recente em cima. LIMIT 1 fica só com ele. Depois é trocar número por nome.",
        "SELECT cracha, entrada, saida\nFROM acessos\nWHERE setor = 'Sala do Cofre'\n  AND data = '___'\n  AND entrada < '___'\nORDER BY entrada DESC\nLIMIT 1;",
        `SELECT cracha, entrada, saida\nFROM acessos\nWHERE setor = 'Sala do Cofre'\n  AND data = '${THEFT_DAY}'\n  AND entrada < '22:38'\nORDER BY entrada DESC\nLIMIT 1;\n\nSELECT nome, funcao\nFROM crachas\nWHERE numero = 233;`,
      ],
      clue: {
        title: "Vitor Kael, 21:52",
        text: "O técnico do alarme entrou no cofre às 21:52 e ficou dezessete minutos. Foi a última visita antes do apagão.",
      },
    },
    {
      kind: "confront",
      id: "2.x",
      who: "vance",
      place: "galeria",
      intro: `
        vance: Já terminou? O seguro precisa de um carimbo seu até amanhã.
        voce (desconfiado): Só mais uma conversa. Desta vez eu trouxe a fita.
      `,
      lies: [
        {
          mood: "neutro",
          text: "Fechei o cofre às 18:35 com a minha própria mão. Daí até o apagão, ninguém entrou.",
          proofs: ["2.3"],
          deflect: "Muito interessante. E o que isso tem a ver com a hora em que eu fechei o cofre?",
          broken: `
            vance (surpreso): Às 21:52? Ah. O Kael. O técnico do alarme. Uma revisão de rotina, tinha me escapado.
            bruno (desconfiado): Revisão de dezessete minutos. No meio da festa.
          `,
        },
        {
          mood: "desconfiado",
          text: "De todo modo, foi o crachá do Marchetti que abriu aquela porta. Só pode ter sido ele.",
          proofs: ["2.2"],
          deflect: "Isso não muda o número que está na fita. Quatrocentos e dezessete.",
          broken: `
            vance (medo): Uma cópia. Na minha galeria.
            bruno (bravo): Pede desculpa.
            vance (triste): Peço. Está pedida.
          `,
        },
      ],
      outro: `
        bruno: Fico devendo uma ao porão. Eu pago.
        bruno: Toma. Estava no corrimão da escada de serviço, ontem. Dei para a perícia, mas pedi recibo.
        narra: No recibo, uma linha só. Um fio de seda vermelha.
        vance (desconfiado): O Kael é um gênio com relógios e um desastre com horários. Boa sorte para encontrar.
        @rua
        clara (feliz): Demorou, hein? Fotografei todo mundo que entrou na festa e todo mundo que saiu. Passei a noite revelando.
        clara (desconfiado): Está faltando um vestido. Vermelho.
      `,
    },
  ],
};
