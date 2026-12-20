import { CODE } from "../archive";
import type { Chapter } from "../types";

export const chapter7: Chapter = {
  number: 7,
  title: "O que falta",
  when: "Sexta-feira, 19 de novembro de 1954, nove da noite",
  teaser: "Íris tranca a porta por dentro e ensina a última lição: perguntar pelo que não está lá.",
  place: "porao",
  headline: {
    title: "Comissário Rangel se aposenta hoje",
    deck: "Trinta anos de serviços à cidade. Homenagem às 20h, no pátio da 4ª Delegacia, com faixa e banda.",
    briefs: ["Santa Aurélia zarpa às 23:30", "Colegas compram vara de pescar", "Chuva entra no décimo dia"],
  },
  steps: [
    {
      kind: "scene",
      id: "7.a",
      script: `
        @porao
        narra: Íris tranca a porta por dentro e baixa a lâmpada até a mesa. Três caixas de papel-carbono, amarradas com barbante fino. Cheiram a pó de arquivo e medo velho.
        iris: Até hoje você perguntou pelo que existe. Isso qualquer um aprende. Hoje eu te ensino a perguntar pelo que falta, meu bem.
        * [razao] As fichas que o Silva contou no caderno.
        > iris (surpreso): Ele contou? Então você chegou mais perto do fundo do que eu pensava.
        > iris: Ele também parou de dormir nessa semana.
        * [empatia] Suas mãos estão tremendo, Íris.
        > iris (triste): É a válvula doze. Quando ela esquenta, treme o porão inteiro.
        > iris: Senta. Não repara nisso agora.
        * [ironia] O que falta aqui é um café decente.
        > iris (feliz): Falta sempre. Mas hoje não é de café que eu falo.
        iris: Tudo que eu datilografo sai em duas vias. O original vai para a Matilde. A cópia de carbono fica na minha gaveta. Ninguém nunca perguntou por ela.
        iris: JOIN só mostra quem tem par. LEFT JOIN traz a gaveta da esquerda inteira. Onde alguém apagou a outra metade, ela imprime vazio.
      `,
    },
    {
      kind: "mission",
      id: "7.1",
      title: "O buraco na sequência",
      from: "iris",
      teaches: "left",
      brief:
        "Compare `copias_carbono` com `ocorrencias` pelo `codigo`. Toda cópia sem original é uma ficha que alguém tirou da Matilde. Uma delas fala do Silva.",
      question: "Qual é o código da ficha apagada sobre o desaparecimento de Tomás Silva?",
      format: "Só o número, quatro algarismos",
      answer: [String(CODE.silva)],
      hints: [
        "LEFT JOIN guarda a gaveta da esquerda inteira. Quem não achou par vem com NULL do lado direito. Filtre por esse NULL e sobram só os buracos.",
        "SELECT c.codigo, c.data, c.resumo\nFROM copias_carbono AS c\nLEFT JOIN ocorrencias AS o ON o.codigo = c.___\nWHERE o.codigo IS ___;",
        "SELECT c.codigo, c.data, c.resumo\nFROM copias_carbono AS c\nLEFT JOIN ocorrencias AS o ON o.codigo = c.codigo\nWHERE o.codigo IS NULL;",
      ],
      clue: {
        title: `Ficha ${CODE.silva}`,
        text: "Desaparecimento de Tomás Silva, detetive da S.Q.L. Última anotação: Nassau. Só existe na cópia de carbono.",
      },
    },
    {
      kind: "scene",
      id: "7.b",
      script: `
        voce (desconfiado): Treze fichas apagadas. Seis são duplicatas. As outras sete...
        iris: Leia em voz alta. Eu já sei de cor, mas preciso ouvir sair da boca de outra pessoa.
        voce: Nassau. Nassau. O Barão do Cais. O Silva.
        iris (triste): A Matilde nunca pula. Fizeram ela pular.
        iris: Para arrancar uma ficha do arquivo é preciso uma chave. E a senhora barulhenta anota a chave, porque ninguém lembrou de mandar ela esquecer.
      `,
    },
    {
      kind: "mission",
      id: "7.2",
      title: "A chave usada",
      from: "iris",
      teaches: "subquery",
      brief:
        "A gaveta `remocoes` guarda a `chave` de cada remoção. Fique só com as fichas cuja cópia cita a `Nassau` no `resumo`. Dá para pôr uma pergunta dentro da outra.",
      question: "De quem é a chave que apagou as fichas sobre a Nassau?",
      format: "Nome e sobrenome",
      answer: ["Íris Fontoura"],
      hints: [
        "A pergunta de dentro faz a lista dos códigos que citam a Nassau. A de fora usa a lista com IN e mostra as chaves.",
        "SELECT codigo, data, hora, chave\nFROM remocoes\nWHERE codigo IN (\n  SELECT ___\n  FROM copias_carbono\n  WHERE resumo LIKE '%___%'\n);",
        "SELECT codigo, data, hora, chave\nFROM remocoes\nWHERE codigo IN (\n  SELECT codigo\n  FROM copias_carbono\n  WHERE resumo LIKE '%Nassau%'\n);",
      ],
      clue: {
        title: "A chave de Íris",
        text: "As fichas sobre a Nassau e o Barão foram apagadas com a chave de Íris Fontoura, sempre tarde da noite.",
      },
    },
    {
      kind: "scene",
      id: "7.c",
      script: `
        narra: A Matilde imprime o nome devagar, letra por letra. A sala inteira escuta o martelo bater. Íris não olha para o papel.
        iris (triste): Demorou menos do que eu pensava. O Silva levou dois meses.
        * [empatia] Quem obrigou você?
        > iris (surpreso): Obrigada por não perguntar por quê.
        > iris (triste): A maioria pergunta por quê primeiro, como se o medo fosse escolha.
        * [razao] Você me ensinou a pergunta que te entrega.
        > iris (feliz): Fui boa professora, pelo menos.
        > iris: Chega um dia em que a gaveta pesa mais do que a gente.
        * [ironia] E eu aqui elogiando o seu café.
        > iris (triste): O café sempre foi de verdade. Foi a única coisa que eu não apaguei.
        iris: Meu filho, Davi. Preso em maio por uma briga que não começou. Toda vez que uma ficha precisava sumir, alguém descia essa escada e me perguntava se ele tinha dormido bem.
        voce (bravo): Quem?
        iris (medo): Se eu disser o nome, o Davi não chega ao café da manhã. Não posso dizer e não posso escrever.
        iris: Mas eu guardei as cópias. E ensinei você a perguntar. A Matilde não tem filho, meu bem. Ela pode responder.
      `,
    },
    {
      kind: "mission",
      id: "7.3",
      title: "Todas as noites",
      from: "iris",
      brief:
        "Quem descia a escada estava de plantão. A gaveta `plantoes` tem a escala, com `turno` `dia` ou `noite`. Minha chave foi usada em sete noites. Conte quantas delas cada agente trabalhou.",
      question: "Quem estava de plantão em todas as noites em que a chave de Íris foi usada?",
      format: "Nome e sobrenome",
      answer: ["Augusto Rangel"],
      hints: [
        "A pergunta de dentro lista as noites em que a chave foi usada. A de fora conta, agente por agente, quantas dessas noites ele trabalhou. Quem tem sete, tem todas.",
        "SELECT p.nome, COUNT(*) AS noites\nFROM plantoes AS e\nJOIN pessoas AS p ON p.id = e.agente_id\nWHERE e.turno = '___'\n  AND e.data IN (SELECT data FROM remocoes WHERE chave = '___')\nGROUP BY p.nome\nORDER BY noites ___;",
        "SELECT p.nome, COUNT(*) AS noites\nFROM plantoes AS e\nJOIN pessoas AS p ON p.id = e.agente_id\nWHERE e.turno = 'noite'\n  AND e.data IN (SELECT data FROM remocoes WHERE chave = 'Íris Fontoura')\nGROUP BY p.nome\nORDER BY noites DESC;",
      ],
      clue: {
        title: "Sete plantões em sete",
        text: "Augusto Rangel estava de plantão em todas as noites em que a chave de Íris foi usada. Mais ninguém.",
      },
    },
    {
      kind: "scene",
      id: "7.d",
      script: `
        narra: Augusto Rangel. O nome fica na fita, secando sob a lâmpada fraca.
        narra: Passos na escada. Alguém desce no escuro. O sapato sai do segundo degrau direto para o quarto.
        iris (medo): Só quem é da casa pula o terceiro.
        rangel (feliz): Trabalhando numa sexta à noite! O porão me enche de orgulho, sangue novo.
        rangel: Íris, minha flor. O Davi mandou lembranças.
        * [ironia] Inventário, chefe. Estamos contando goteiras.
        > rangel (feliz): Quando chegar a cem, me avisa que eu mando pintar a parede.
        > rangel (desconfiado): Só não perde tempo contando o que já secou.
        * [razao] Estou fechando a ficha do Vitor Kael.
        > rangel: Latrocínio. Dez letras. Não precisa de mais papel que isso.
        > rangel (feliz): O prefeito adora um número redondo e um caso fechado.
        * [empatia] A Íris está cansada. Já vamos fechar.
        > rangel (desconfiado): Cuida bem dela. Eu cuido.
        > rangel: Ela sabe como eu sou atencioso com a família dos meus.
        rangel: Amanhã é o meu último dia, sabia? Trinta anos de casa. À noite tem um barco me esperando, ar do mar, essas coisas de velho.
        rangel (desconfiado): Fecha esse caso até lá. Seria uma pena passar a pasta para alguém que não entende de papel.
        narra: Ele sobe sem acender a luz. O pé pula o terceiro degrau sem procurar, como quem já fez isso mil vezes.
        iris (medo): O Santa Aurélia sai amanhã, às onze e meia da noite.
        voce (bravo): Então temos até as onze e meia.
      `,
    },
  ],
};
