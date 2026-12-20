import { MURDER_DAY, THEFT_DAY } from "../archive";
import type { Chapter } from "../types";

export const chapter6: Chapter = {
  number: 6,
  title: "O relojoeiro",
  when: "Quinta-feira, 18 de novembro de 1954, nove da manhã",
  teaser: "Um relógio parado às 02:17, meia etiqueta e um carro preto na única ponte que sai do Cais.",
  place: "interrogatorio",
  headline: {
    title: "Curador confessa fraude",
    deck: "Vance vendeu o diamante em junho e encomendou o próprio roubo. O comprador segue sem rosto.",
    briefs: ["Seguradora cancela perícia e champanhe", "Galeria reabre com entrada gratuita", "Relojoeiro é enterrado na hora certa"],
  },
  steps: [
    {
      kind: "scene",
      id: "6.a",
      script: `
        @porao
        narra: Ninguém dormiu. Íris pôs uma xícara a mais na mesa, para as oito horas. Já passam das nove.
        iris (triste): Ele disse que vinha.
        * [empatia] Eu devia ter ficado naquela esquina.
        > iris (neutro): Devia nada, meu bem. Foi o comissário quem mandou o porão dormir.
        * [razao] Ele deixou uma hora e meia etiqueta. Vamos usar as duas.
        > iris (neutro): É assim que se respeita quem morre com papel na mão.
        * [ironia] Ele avisou que podia se atrasar.
        > clara (triste): Não tem graça. Tem um pouco. Não, não tem.
        clara: Relógio parado às 02:17. Uma vizinha ouviu o baque e viu um carro preto rasgar a chuva rumo à ponte.
        iris: Chegaram quatro gavetas novas. Carros, pedágio, navios e cargas. Só existe uma ponte para sair do Cais, e ela anota tudo.
      `,
    },
    {
      kind: "mission",
      id: "6.1",
      title: "O carro preto",
      from: "clara",
      brief: `A Ponte do Cais anota hora e placa na gaveta \`pedagio\`. A cor e o dono estão em \`veiculos\`. Procure um carro \`Preto\` no dia \`${MURDER_DAY}\`, entre \`02:17\` e \`03:00\`.`,
      question: "Em nome de quem está o carro preto que cruzou a ponte depois das 02:17?",
      format: "O dono, como está no registro",
      answer: ["4ª Delegacia", "quarta delegacia"],
      hints: [
        "A placa está nas duas gavetas: é ela que vai no ON. Depois filtre pela hora, que é do pedágio, e pela cor, que é do carro.",
        "SELECT p.hora, p.placa, v.modelo, v.dono\nFROM pedagio AS p\nJOIN veiculos AS v ON v.placa = p.___\nWHERE p.data = '___'\n  AND p.hora BETWEEN '___' AND '___'\n  AND v.cor = '___';",
        `SELECT p.hora, p.placa, p.sentido, v.modelo, v.dono\nFROM pedagio AS p\nJOIN veiculos AS v ON v.placa = p.placa\nWHERE p.data = '${MURDER_DAY}'\n  AND p.hora BETWEEN '02:17' AND '03:00'\n  AND v.cor = 'Preto';`,
      ],
      clue: {
        title: "CC-0404",
        text: "Carro preto da frota da 4ª Delegacia. Passou pela Ponte do Cais às 02:31, voltando para o Centro.",
      },
    },
    {
      kind: "scene",
      id: "6.b",
      script: `
        narra: Silêncio no porão. Até a Matilde parece prender as válvulas.
        clara (surpreso): "4ª Delegacia." Não é do Cais. É em cima da nossa cabeça.
        iris (medo): O 404 dorme no nosso pátio, meu bem. A chave fica lá em cima.
        voce: Quem tira o carro assina alguma folha?
        iris: Uma folha de saída. Só desce para o arquivo quando o dia acaba.
        clara (desconfiado): Alguém da casa dirigiu até lá. Com que cara a gente sobe essa escada agora?
        iris: Com a cara de sempre. E de olhos na etiqueta.
      `,
    },
    {
      kind: "mission",
      id: "6.2",
      title: "Doca 3, volume 21 e alguma coisa",
      from: "iris",
      brief:
        "Vitor segurava meia etiqueta: `Doca 3`, volume começando com 21. A gaveta `cargas` tem o conteúdo, o `remetente` e o `navio_id` de cada volume. Procure o que a `Companhia Nassau` guardou nessa doca e cruze com `navios`.",
      question: "Em que navio embarca a carga da Nassau que está na Doca 3?",
      format: "O nome do navio",
      answer: ["Santa Aurélia"],
      hints: [
        "cargas.navio_id aponta para navios.id. A Nassau tem volume em mais de uma doca, então filtre pelas duas coisas: remetente e doca.",
        "SELECT c.volume, c.conteudo, n.nome, n.partida\nFROM cargas AS c\nJOIN navios AS n ON n.id = c.___\nWHERE c.doca = ___\n  AND c.remetente = '___';",
        "SELECT c.volume, c.conteudo, n.nome, n.partida\nFROM cargas AS c\nJOIN navios AS n ON n.id = c.navio_id\nWHERE c.doca = 3\n  AND c.remetente = 'Companhia Nassau';",
      ],
      clue: {
        title: "Volume 212",
        text: "Estojo de violoncelo, da Nassau para as Bahamas. Embarca no Santa Aurélia, sábado, 20 de novembro, às 23:30.",
      },
    },
    {
      kind: "scene",
      id: "6.c",
      script: `
        clara (desconfiado): Um estojo de violoncelo. Quem despacha música para as Bahamas?
        iris: Quem não quer que abram a tampa.
        clara: Sábado, onze e meia da noite. Depois disso, o diamante verdadeiro vira conversa de bar.
        voce: O Vance engoliu o dinheiro. Falta saber com quem ele combinava o passo.
        iris (desconfiado): No domingo a luz voltou às 22:50. Ele só chamou a polícia às 23:02. Doze minutos compram muita conversa.
      `,
    },
    {
      kind: "mission",
      id: "6.3",
      title: "Doze minutos de luz",
      from: "iris",
      teaches: "twice",
      brief: `Às \`22:53\` do dia \`${THEFT_DAY}\` saiu uma ligação da linha de \`Arthur Vance\`. Junte \`telefonemas\` com \`telefones\` duas vezes: uma cópia para quem ligou, outra para quem atendeu. Cada cópia precisa de um apelido.`,
      question: "Em que endereço tocou o telefone que Vance chamou às 22:53?",
      format: "Rua e número",
      answer: ["Rua do Farol, 40", "Rua do Farol 40"],
      hints: [
        "A mesma gaveta pode entrar duas vezes se tiver dois apelidos. Uma cópia bate com de_numero, a outra bate com para_numero.",
        "SELECT t.hora, a.titular AS ligou, b.titular AS atendeu, b.endereco\nFROM telefonemas AS t\nJOIN telefones AS a ON a.numero = t.___\nJOIN telefones AS b ON b.numero = t.___\nWHERE t.data = '___'\n  AND a.titular = '___'\nORDER BY t.hora;",
        `SELECT t.hora, a.titular AS ligou, b.titular AS atendeu, b.endereco\nFROM telefonemas AS t\nJOIN telefones AS a ON a.numero = t.de_numero\nJOIN telefones AS b ON b.numero = t.para_numero\nWHERE t.data = '${THEFT_DAY}'\n  AND a.titular = 'Arthur Vance'\nORDER BY t.hora;`,
      ],
      clue: {
        title: "Rua do Farol, 40",
        text: "Três minutos depois de a luz voltar, e antes de chamar a polícia, Vance ligou para esse endereço. A linha é da Companhia Nassau.",
      },
    },
    {
      kind: "confront",
      id: "6.x",
      who: "vance",
      place: "interrogatorio",
      intro: `
        narra: Arthur Vance ajeita a gravata-borboleta no reflexo do vidro escuro. Os dedos tremem um milímetro.
        vance: Espero que seja breve. Tenho uma inauguração para reinaugurar.
      `,
      lies: [
        {
          mood: "neutro",
          text: "Companhia Nassau? Nunca ouvi esse nome na minha vida.",
          proofs: ["4.2", "6.3"],
          deflect: "Não vejo nome de companhia nenhuma nesse papel. Alguém mais vê?",
          broken: `
            vance (surpreso): Isso foi apenas a venda discreta de um imóvel.
            voce: De quarenta e dois quilates.
          `,
        },
        {
          mood: "desconfiado",
          text: "O Kael fazia um serviço técnico. Mal sei o sobrenome dele.",
          proofs: ["5.2"],
          deflect: "Isso fala dele, não de mim. Meus pêsames à viúva.",
          broken: `
            vance (medo): Quatorze? Eu sou um homem pontual. Meu relógio atrasa.
          `,
        },
        {
          mood: "bravo",
          text: "Quando a luz voltou, a primeira coisa que fiz foi chamar a polícia!",
          proofs: ["6.3"],
          deflect: "Às 23:02, está registrado. Onde está o crime em chamar a polícia?",
          broken: `
            vance (triste): Liguei para dizer que deu errado. Que levaram antes da hora.
          `,
        },
      ],
      outro: `
        vance (triste): Vendi em junho. A galeria estava morta e a pedra era a única coisa viva lá dentro.
        vance: O vidro ficaria no cofre até a perícia. No domingo o Kael apagaria a luz e jogaria a réplica no mar. O seguro pagaria um roubo perfeito.
        voce: Só que ele entregou a cópia do crachá para a Helena.
        vance (bravo): Ele teve um ataque de consciência. Um relojoeiro!
        * [razao] Quem sabia que ele ia falar?
        > vance (medo): Eu não matei ninguém. Juro.
        * [empatia] Você não queria que ele morresse.
        > vance (triste): Queria que ele se calasse. Achei que eram coisas diferentes.
        * [ironia] Cuidado, doutor. Consciência pega.
        > vance (triste): Poupe-me do seu sarcasmo barato.
        vance (medo): Só contei a uma pessoa que o Kael ia abrir a boca. À polícia. Está no meu depoimento do dia 16.
        voce (desconfiado): A quem, na polícia?
        narra: A porta se abre. No corredor estão o comissário, dois guardas e Íris, com a bandeja de café. Vance olha para lá e perde a cor.
        vance (medo): Eu não tenho mais nada a declarar.
        rangel (feliz): Que maldade deixar o doutor nessa sala fria! Daqui eu assumo, sangue novo.
        @porao
        narra: Tarde da noite, duas páginas coladas do caderno do Silva se soltam com o vapor do café.
        nota silva: Contei as fichas de junho. Faltam duas. Contei as de julho. Faltam três. Quem apaga tem a chave do porão.
      `,
    },
  ],
};
