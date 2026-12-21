import { MURDER_DAY, THEFT_DAY } from "../archive";
import type { Chapter } from "../types";

export const chapter6: Chapter = {
  number: 6,
  title: "O relojoeiro",
  when: "Quinta-feira, 18 de novembro de 1954, nove da manhã",
  teaser: "Um relógio parado às 02:17, meia etiqueta rasgada e um carro preto cruzando a única ponte que sai do Cais.",
  place: "interrogatorio",
  headline: {
    title: "Curador confessa fraude do seguro",
    deck: "Arthur Vance admite que vendeu o diamante em junho e armou o próprio roubo, mas o comprador segue sem rosto.",
    briefs: ["Seguradora cancela perícia oficial", "Galeria reabre com entrada gratuita", "Vizinhos prestam homenagem a Vitor Kael"],
  },
  steps: [
    {
      kind: "scene",
      id: "6.a",
      script: `
        @porao
        narra: Ninguém conseguiu dormir direito. Íris deixou uma xícara extra separada em cima da mesa para as oito da manhã, mas já passam das nove.
        iris (triste): Ele tinha dado a palavra que vinha conversar com a gente hoje.
        * [empatia] Eu devia ter ficado esperando naquela esquina em vez de ir embora.
        > iris (neutro): Não fica se culpando à toa, quem mandou encerrar o plantão e ir para casa foi o comissário.
        * [razao] Ele conseguiu deixar um horário e meia etiqueta na mão, vamos começar puxando essas duas pistas.
        > iris (neutro): Você tem razão, o melhor que a gente faz pelo Vitor agora é descobrir quem fez isso.
        * [ironia] Ele bem que avisou no telefone que podia se atrasar.
        > clara (triste): Olha, eu até gosto do seu humor, mas hoje realmente não dá.
        clara: O relógio dele parou às 02:17, e uma vizinha ouviu o barulho na rua e viu um carro preto saindo em disparada pela chuva em direção à ponte.
        iris: Acabaram de chegar quatro gavetas novas para o arquivo: veículos, pedágio, navios e cargas. Como só existe uma ponte para sair do Cais, esse carro teve que passar por ela.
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
        narra: O silêncio toma conta do porão quando o nome sai impresso na folha da Matilde.
        clara (surpreso): Quarta Delegacia?! Esse carro não veio do Cais, ele saiu daqui mesmo!
        iris (medo): O 404 fica estacionado no nosso pátio, e a chave dele fica pendurada no quadro lá em cima.
        voce: Quem pega carro da frota precisa assinar algum controle de saída?
        iris: Precisa assinar uma folha de saída no plantão, mas essas folhas só descem para o arquivo no fim do expediente.
        clara (desconfiado): Então alguém da própria delegacia dirigiu até o beco ontem de madrugada... como é que a gente vai encarar o pessoal lá em cima agora?
        iris: Agindo normalmente, sem dar bandeira, enquanto a gente termina de puxar aquela etiqueta de carga que o Vitor deixou.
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
        clara (desconfiado): Um estojo de violoncelo despachado para as Bahamas? Quem é que manda instrumento musical nesse esquema?
        iris: Alguém que não quer chamar atenção da alfândega nem ver ninguém abrindo o estojo.
        clara: E o navio sai sábado às onze e meia da noite, depois disso o diamante verdadeiro some no mar e acabou.
        voce: Já sabemos que o Vance recebeu o dinheiro da venda, agora falta descobrir com quem ele estava falando na noite do roubo.
        iris (desconfiado): Repara numa coisa: no domingo a luz voltou às 22:50, mas o Vance só ligou para a delegacia às 23:02. Dá para conversar bastante em doze minutos.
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
        narra: Na sala de interrogatório, Arthur Vance ajeita a gravata-borboleta olhando o reflexo no vidro escuro, tentando disfarçar que a mão está tremendo.
        vance: Espero que isso não demore muito, porque ainda tenho mil coisas para resolver na galeria hoje.
      `,
      lies: [
        {
          mood: "neutro",
          text: "Companhia Nassau? Nunca ouvi falar dessa empresa na minha vida, não faço ideia do que você está falando.",
          proofs: ["4.2", "6.3"],
          deflect: "Eu não estou vendo nome de empresa nenhuma nesse papel, você está tentando me confundir?",
          broken: `
            vance (surpreso): Tudo bem, isso foi só uma venda particular e discreta de um bem meu, nada ilegal.
            voce: Um bem particular de quarenta e dois quilates.
          `,
        },
        {
          mood: "desconfiado",
          text: "O Vitor Kael era apenas um técnico de fora que revisava o alarme, eu mal sei o nome dele direito.",
          proofs: ["5.2"],
          deflect: "Esse papel fala sobre o técnico, não tem nada que me ligue a ele.",
          broken: `
            vance (medo): Quatorze ligações? Eu sou um homem muito exigente com o horário das manutenções, só isso.
          `,
        },
        {
          mood: "bravo",
          text: "Assim que a luz voltou no domingo, a primeira coisa que eu fiz foi pegar o telefone e chamar a polícia!",
          proofs: ["6.3"],
          deflect: "Minha ligação para a delegacia às 23:02 está registrada aí, qual é o problema?",
          broken: `
            vance (triste): Está bem, eu liguei para avisar que tinha dado tudo errado e que alguém tinha levado a pedra antes da hora.
          `,
        },
      ],
      outro: `
        vance (triste): Eu vendi o diamante em junho porque a galeria estava quebrada, afundada em dívida, e era a única coisa de valor que ainda me restava.
        vance: O plano era deixar a réplica de vidro no cofre até a festa, aí o Kael apagaria a luz, sumiria com a pedra falsa e o seguro cobriria o roubo.
        voce: Só que o Vitor se arrependeu e entregou a cópia do crachá para a Helena.
        vance (bravo): Pois é, justo na última hora o relojoeiro resolveu ter crise de consciência e botou tudo a perder!
        * [razao] Quem mais sabia que o Vitor ia procurar a polícia?
        > vance (medo): Eu juro que não mandei matar ninguém, eu não tenho coragem para uma coisa dessas!
        * [empatia] Pelo visto a situação saiu completamente do seu controle.
        > vance (triste): Eu só queria que ele ficasse quieto por uns dias, nunca achei que alguém fosse matar o rapaz.
        * [ironia] Ainda bem que você não teve crise de consciência também, né?
        > vance (triste): Por favor, eu já estou com a vida arruinada aqui, não precisa ficar jogando isso na minha cara.
        vance (medo): Eu só contei para uma pessoa que o Kael ia abrir o bico para o porão, foi quando prestei depoimento aqui na delegacia no dia dezesseis.
        voce (desconfiado): Você contou isso para quem aqui dentro?
        narra: Antes de ele responder, a porta se abre e entram o comissário Rangel, dois guardas e Íris trazendo uma bandeja de café. Vance olha para a porta e fica branco na hora.
        vance (medo): Quer saber? Eu não vou falar mais nada sem meu advogado.
        rangel (feliz): Mas que exagero deixar o doutor Vance nessa sala gelada! Pode deixar que daqui para frente eu mesmo assumo o interrogatório.
        @porao
        narra: Mais tarde, no porão vazio, duas páginas grudadas no caderno de Tomás Silva se soltam com o vapor do café quente.
        nota silva: Conferi as fichas de junho e faltam duas, conferi julho e faltam três. Quem está apagando ocorrência tem a chave daqui do porão.
      `,
    },
  ],
};
