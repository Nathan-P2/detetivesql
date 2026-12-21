import { THEFT_DAY } from "../archive";
import type { Chapter } from "../types";

export const chapter2: Chapter = {
  number: 2,
  title: "Doze minutos de escuro",
  when: "Segunda-feira, 15 de novembro de 1954, nove da manhã",
  teaser: "A fita das portas acusa o chefe de segurança da galeria, mas ele jura que não saiu da sala de monitoramento durante o apagão.",
  place: "galeria",
  headline: {
    title: "Crachá apareceu em dois lugares",
    deck: "O registro das portas derruba a acusação contra o segurança e indica que alguém fez uma cópia do crachá.",
    briefs: ["Curador pede desculpas em público", "Fábrica de velas comemora vendas após apagão", "Chuva entra no décimo dia seguido"],
  },
  steps: [
    {
      kind: "scene",
      id: "2.a",
      script: `
        @galeria
        narra: A Galeria Lumière amanhece silenciosa, ainda com cheiro de cera e restos da festa da noite anterior. A porta do cofre está escancarada e no veludo vermelho só ficou a marca da pedra.
        vance (triste): Quarenta e dois quilates que atravessaram o oceano para desaparecer bem no meio da minha inauguração, entre a sobremesa e o café.
        vance: Sou Arthur Vance, o diretor e curador da galeria. O comissário avisou que mandaria alguém do arquivo, mas confesso que não esperava alguém tão jovem.
        * [ironia] Relaxa que eu limpei bem o sapato antes de pisar no seu tapete.
        > vance (bravo): Isso é um Aubusson do século dezoito, detetive, tenha pelo menos um pouco de cuidado com o que ainda sobrou aqui dentro.
        * [razao] Quem aqui na galeria tem acesso à porta desse cofre?
        > vance: Apenas quem tem crachá autorizado, e são só quatro pessoas na casa inteira, nenhuma delas do tipo que anda por aí arrombando porta.
        * [empatia] Imagino o tamanho da dor de cabeça de perder uma peça assim.
        > vance (surpreso): Olha, agradeço pela consideração, porque desde ontem à noite ninguém aqui se preocupou em perguntar como eu estou lidando com isso.
        vance: Cada porta da galeria grava uma fita com o número do crachá, a sala e o horário de entrada e saída, e o comissário já viu o que está escrito lá.
        bruno: Está escrito que fui eu.
        vance (desconfiado): Esse é o Bruno Marchetti, nosso chefe de segurança, pelo menos até resolvermos essa situação.
        bruno: Eu passei o apagão inteiro na sala de monitoramento tentando religar o gerador na mão.
        bruno (bravo): Então faz um favor e confere a fita direito antes de ir na conversa dele.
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
        bruno: Quatrocentos e dezessete, é o número do meu crachá mesmo.
        vance: Está vendo? Vou ligar agora mesmo para o comissário encerrar isso.
        bruno (bravo): Só que esse crachá não saiu do meu pescoço um segundo sequer ontem à noite.
        tel iris: Olha, uma pessoa não consegue estar em dois lugares ao mesmo tempo, e um crachá também não. Confere na fita por onde mais o 417 passou durante a noite.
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
        voce: Segundo a fita, o crachá 417 entrou na sala de monitoramento às 22:05 e só saiu às 23:55, mas às 22:42 ele também abriu o cofre.
        bruno (surpreso): Então tinham dois crachás com o meu número rodando pela galeria.
        vance (surpreso): Como assim? Isso não faz o menor sentido.
        * [ironia] Gente em dois lugares ao mesmo tempo não existe, mas crachá copiado é fácil de explicar.
        > bruno (feliz): Pois é, finalmente alguém aqui usando a cabeça.
        * [razao] Quem aqui dentro teria condição de copiar um crachá desses?
        > vance (medo): Ninguém! Quer dizer, só o pessoal técnico que mexe nas fechaduras, mas eu não acompanho essa parte operacional.
        * [empatia] Pelo registro você está limpo, Bruno, não precisa mais ficar na defensiva.
        > bruno: Quem já cumpriu pena aprende rápido a guardar prova de tudo, porque a suspeita sempre cai primeiro em cima de mim.
        bruno (desconfiado): Se alguém usou uma cópia do meu crachá bem na hora do apagão, essa pessoa sabia exatamente quando a luz ia cair e alguém mexeu no cofre antes.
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
        vance: Já terminou por aqui? A seguradora precisa do relatório policial assinado até amanhã cedo.
        voce (desconfiado): Calma que ainda falta esclarecer umas coisas, porque eu acabei de puxar a fita completa das portas.
      `,
      lies: [
        {
          mood: "neutro",
          text: "Eu mesmo tranquei aquele cofre às 18:35, e garanto que dali até a hora do apagão não entrou absolutamente ninguém lá dentro.",
          proofs: ["2.3"],
          deflect: "Muito bonito esse papel, mas não tem nada a ver com o horário em que eu tranquei o cofre.",
          broken: `
            vance (surpreso): Às 21:52? Ah, deve ter sido o Kael, o técnico do alarme, que passou lá para fazer uma checagem rápida e eu acabei esquecendo.
            bruno (desconfiado): Uma checagem de dezessete minutos bem no meio da festa e você esqueceu?
          `,
        },
        {
          mood: "desconfiado",
          text: "De qualquer jeito, foi o crachá do Marchetti que abriu a porta do cofre durante o apagão, então só pode ter sido ele.",
          proofs: ["2.2"],
          deflect: "Isso não muda o fato de que o número gravado na fita do cofre é o 417.",
          broken: `
            vance (medo): Uma cópia de crachá funcionando dentro da minha galeria... isso é um absurdo.
            bruno (bravo): Acho que você está me devendo um pedido de desculpas na frente do pessoal, Vance.
            vance (triste): Está bem, Marchetti, me desculpe, eu me precipitei.
          `,
        },
      ],
      outro: `
        bruno: Vocês me tiraram de uma enrascada grande, então pode anotar aí que eu fico devendo um favor para o porão.
        bruno: E pega isso aqui. Ontem encontrei um negócio preso no corrimão da escada de serviço, entreguei para a perícia e fiz questão de ficar com o recibo.
        narra: No recibo da perícia tem apenas uma linha anotada: um fio de seda vermelha.
        vance (desconfiado): Quanto ao Vitor Kael, ele é ótimo com alarmes, mas vive sumindo da oficina, então boa sorte se quiserem achar o rapaz.
        @rua
        clara (feliz): Até que enfim você saiu! Passei a madrugada inteira revelando as fotos de todo mundo que entrou e saiu da festa ontem.
        clara (desconfiado): E adivinha só: tem uma mulher de vestido vermelho que entrou pela frente e simplesmente não aparece em nenhuma foto da saída.
      `,
    },
  ],
};
