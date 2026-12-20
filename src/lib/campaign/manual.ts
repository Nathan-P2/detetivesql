export interface Technique {
  name: string;
  text: string;
  /** Runs against the archive; never the solution of a mission. */
  example: string;
}

export const MANUAL = {
  select: {
    name: "SELECT e FROM",
    text: "SELECT diz quais colunas você quer ver. FROM diz de qual gaveta. O asterisco quer dizer todas as colunas.",
    example: "SELECT nome, profissao\nFROM pessoas;",
  },
  where: {
    name: "WHERE",
    text: "Deixa passar só as linhas que obedecem à condição. Texto e data vão entre aspas simples; número vai sem aspas.",
    example: "SELECT nome, idade\nFROM pessoas\nWHERE profissao = 'Pianista';",
  },
  like: {
    name: "LIKE e %",
    text: "Procura um pedaço de texto. O sinal de % vale por qualquer coisa, antes ou depois do pedaço.",
    example: "SELECT codigo, resumo\nFROM ocorrencias\nWHERE resumo LIKE '%violão%';",
  },
  between: {
    name: "AND e BETWEEN",
    text: "AND exige que a linha obedeça a todas as condições. BETWEEN aceita um intervalo, com as duas pontas incluídas.",
    example: "SELECT nome, idade\nFROM pessoas\nWHERE bairro = 'Centro'\n  AND idade BETWEEN 30 AND 40;",
  },
  order: {
    name: "ORDER BY",
    text: "Põe o resultado em ordem. Sem nada, do menor para o maior. Com DESC, do maior para o menor.",
    example: "SELECT nome, idade\nFROM pessoas\nORDER BY idade;",
  },
  limit: {
    name: "DESC e LIMIT",
    text: "LIMIT corta o resultado depois de tantas linhas. Com ORDER BY ... DESC, fica só o maior, ou o mais recente.",
    example: "SELECT codigo, data, local\nFROM ocorrencias\nORDER BY codigo DESC\nLIMIT 3;",
  },
  null: {
    name: "IS NULL",
    text: "NULL é campo em branco. Ele não é igual a nada, nem a outro NULL. Pergunte com IS NULL ou IS NOT NULL.",
    example: "SELECT nome, apelido\nFROM pessoas\nWHERE apelido IS NOT NULL;",
  },
  in: {
    name: "IN",
    text: "Aceita qualquer valor de uma lista. Faz o trabalho de vários OR em uma linha só.",
    example: "SELECT codigo, data, bairro\nFROM ocorrencias\nWHERE bairro IN ('Baixada', 'Estação');",
  },
  distinct: {
    name: "DISTINCT",
    text: "Mostra cada valor uma vez só. Bom para descobrir como a casa escreve as coisas antes de filtrar.",
    example: "SELECT DISTINCT setor\nFROM acessos;",
  },
  sum: {
    name: "SUM e COUNT",
    text: "Juntam muitas linhas em um número só. SUM soma uma coluna. COUNT(*) conta as linhas.",
    example: "SELECT COUNT(*) AS quantos, SUM(valor) AS total\nFROM transacoes\nWHERE descricao = 'Aluguel';",
  },
  group: {
    name: "GROUP BY",
    text: "Faz uma pilha para cada valor e uma conta para cada pilha. AS dá um apelido à coluna da conta.",
    example: "SELECT bairro, COUNT(*) AS fichas\nFROM ocorrencias\nGROUP BY bairro\nORDER BY fichas DESC;",
  },
  having: {
    name: "HAVING",
    text: "Filtra as pilhas prontas. WHERE escolhe linhas antes de agrupar; HAVING escolhe grupos depois de contar.",
    example: "SELECT local, COUNT(*) AS fichas\nFROM ocorrencias\nGROUP BY local\nHAVING COUNT(*) > 12;",
  },
  join: {
    name: "JOIN",
    text: "Cola duas gavetas. O ON diz qual coluna de uma bate com qual coluna da outra. Só aparece quem tem par.",
    example:
      "SELECT pessoas.nome, depoimentos.texto\nFROM depoimentos\nJOIN pessoas ON pessoas.id = depoimentos.pessoa_id;",
  },
  alias: {
    name: "Apelidos com AS",
    text: "Dentro de uma pergunta, a gaveta pode ter um apelido curto. Depois é só escrever apelido.coluna.",
    example:
      "SELECT p.nome, e.peca, e.valor\nFROM encomendas AS e\nJOIN pessoas AS p ON p.id = e.cliente_id\nORDER BY e.valor DESC;",
  },
  twice: {
    name: "A mesma gaveta duas vezes",
    text: "Uma gaveta pode entrar em dois JOINs, com dois apelidos. Uma cópia responde por quem ligou, a outra por quem atendeu.",
    example:
      "SELECT t.hora, a.titular AS ligou, b.titular AS atendeu\nFROM telefonemas AS t\nJOIN telefones AS a ON a.numero = t.de_numero\nJOIN telefones AS b ON b.numero = t.para_numero\nWHERE t.data = '1954-11-10';",
  },
  left: {
    name: "LEFT JOIN",
    text: "Mostra a gaveta da esquerda inteira. Quem não achou par aparece com NULL do lado direito. Filtre por esse NULL para ver só o que falta.",
    example:
      "SELECT n.nome, c.conteudo\nFROM navios AS n\nLEFT JOIN cargas AS c\n  ON c.navio_id = n.id AND c.conteudo = 'Azulejos';",
  },
  subquery: {
    name: "Pergunta dentro de pergunta",
    text: "Um SELECT entre parênteses roda primeiro e entrega uma lista. O de fora usa a lista com IN.",
    example:
      "SELECT nome, profissao\nFROM pessoas\nWHERE id IN (\n  SELECT pessoa_id\n  FROM depoimentos\n  WHERE texto LIKE '%chuva%'\n);",
  },
  union: {
    name: "UNION ALL",
    text: "Empilha dois resultados, um embaixo do outro. Os dois lados precisam do mesmo número de colunas, e o ORDER BY fica no fim.",
    example:
      "SELECT data, 'ficha' AS origem, resumo AS texto\nFROM ocorrencias\nWHERE data = '1954-11-14'\nUNION ALL\nSELECT data, 'depoimento', texto\nFROM depoimentos\nWHERE data = '1954-11-14';",
  },
  cte: {
    name: "WITH e CASE",
    text: "WITH guarda um resultado com nome para usar logo abaixo. CASE escolhe o valor linha por linha: WHEN uma condição, THEN o que entra na conta, ELSE o resto.",
    example:
      "WITH resumo AS (\n  SELECT bairro,\n         SUM(CASE WHEN tipo = 'Furto' THEN 1 ELSE 0 END) AS furtos,\n         COUNT(*) AS fichas\n  FROM ocorrencias\n  GROUP BY bairro\n)\nSELECT bairro, furtos, fichas\nFROM resumo\nWHERE furtos > 8;",
  },
} as const satisfies Record<string, Technique>;

export type TechniqueId = keyof typeof MANUAL;
