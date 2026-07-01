const express = require("express");
const router = express.Router();

module.exports = (pool) => {
  router.get("/", async (req, res) => {
    try {
      const [rows] = await pool.query(
        "SELECT * FROM vw_emprestimos_detalhados",
      );
      res.json(rows);
    } catch (err) {
      console.error("SQL ERROR na listagem:", err);
      res.status(500).json({ error: "Erro ao buscar empréstimos." });
    }
  });

  router.get("/:id", async (req, res) => {
    try {
      const [rows] = await pool.query(
        "SELECT * FROM vw_emprestimos_detalhados WHERE id_emprestimo = ?",
        [req.params.id],
      );
      if (rows.length === 0)
        return res.status(404).json({ error: "Empréstimo não encontrado" });
      res.json(rows[0]);
    } catch (err) {
      console.error("SQL ERROR na busca por ID:", err);
      res.status(500).json({ error: "Erro ao buscar empréstimo" });
    }
  });

  router.post("/", async (req, res) => {
    try {
      const { id_usuario, livros } = req.body;

      if (
        !id_usuario ||
        !livros ||
        !Array.isArray(livros) ||
        livros.length === 0
      ) {
        return res
          .status(400)
          .json({ error: "Dados insuficientes ou carrinho vazio." });
      }

      const dataPrevista = new Date();
      dataPrevista.setDate(dataPrevista.getDate() + 7);
      const dataPrevistaFormatada = dataPrevista.toISOString().slice(0, 10);

      const idsInseridos = [];

      for (const livroCarrinho of livros) {
        let idLocal;

        const [livroExistente] = await pool.query(
          "SELECT id_livro FROM livros WHERE id_externo = ?",
          [livroCarrinho.id_externo || livroCarrinho.id_livro],
        );

        if (livroExistente.length > 0) {
          idLocal = livroExistente[0].id_livro;
        } else {
          const [novoLivro] = await pool.query(
            "INSERT INTO livros (titulo, autor, id_externo, numero_exemplares, tipo_de_material) VALUES (?, ?, ?, 5, 'livro')",
            [
              livroCarrinho.titulo,
              livroCarrinho.autor,
              livroCarrinho.id_externo || livroCarrinho.id_livro,
            ],
          );
          idLocal = novoLivro.insertId;
        }

        const [resultadoDisponibilidade] = await pool.query(
          "SELECT disponibilidade FROM vw_disponibilidade WHERE id_livro = ?",
          [idLocal],
        );

        if (
          resultadoDisponibilidade.length === 0 ||
          resultadoDisponibilidade[0].disponibilidade < 1
        ) {
          return res
            .status(400)
            .json({
              error: `O livro "${livroCarrinho.titulo}" não tem exemplares disponíveis.`,
            });
        }

        const [resultEmprestimo] = await pool.query(
          "INSERT INTO emprestimos (data_prevista, id_usuario, id_livro) VALUES (?, ?, ?)",
          [dataPrevistaFormatada, id_usuario, idLocal],
        );

        idsInseridos.push(resultEmprestimo.insertId);
      }

      res.status(201).json({
        message: "Empréstimos registados com sucesso!",
        ids: idsInseridos,
      });
    } catch (err) {
      console.error("SQL ERROR no POST em lote:", err);
      res
        .status(500)
        .json({ error: "Erro interno ao registar empréstimos no servidor." });
    }
  });

  const updateDevolucao = async (id_emprestimo, id_livro, dataDevolucao) => {
    // 5. Registrar a devolução (UPDATE)
    const [result] = await pool.query(
      "UPDATE emprestimos SET data_devolucao = ? WHERE id_emprestimo = ?",
      [dataDevolucao.toISOString().slice(0, 10), id_emprestimo],
    );

    await pool.query(
      "UPDATE livros SET numero_exemplares = numero_exemplares + 1 WHERE id_livro = ?",
      [id_livro],
    );

    if (result.affectedRows === 0) {
      throw new Error(
        "Empréstimo não encontrado para atualização de devolução.",
      );
    }
  };

  router.put("/:id", async (req, res) => {
    const id_emprestimo = req.params.id;
    const dataDevolucao = new Date();
    dataDevolucao.setHours(0, 0, 0, 0);

    try {
      const [emprestimos] = await pool.query(
        "SELECT data_prevista, data_devolucao, id_usuario, id_multa, id_livro FROM emprestimos WHERE id_emprestimo = ?",
        [id_emprestimo],
      );

      if (emprestimos.length === 0) {
        return res.status(404).json({ error: "Empréstimo não encontrado." });
      }

      if (emprestimos[0].data_devolucao !== null) {
        return res
          .status(400)
          .json({ error: "Este empréstimo já foi devolvido." });
      }

      const { data_prevista, id_usuario, id_multa, id_livro } = emprestimos[0];
      const dataPrevista = new Date(data_prevista);
      dataPrevista.setUTCHours(0, 0, 0, 0);

      if (id_multa !== null) {
        const [multaStatus] = await pool.query(
          "SELECT status_pagamento FROM multas WHERE id_multa = ?",
          [id_multa],
        );

        if (multaStatus.length === 0) {
          console.error(
            `ERRO CRÍTICO: Empréstimo ${id_emprestimo} tem id_multa=${id_multa}, mas a multa não existe na tabela 'multas'.`,
          );
          return res
            .status(500)
            .json({
              error:
                "Erro interno: Multa referenciada não encontrada no banco de dados.",
            });
        }

        const status = multaStatus[0].status_pagamento;
        console.log(
          `Debug Devolução: Multa ID ${id_multa} para Empréstimo ${id_emprestimo} tem Status: '${status}'`,
        ); // <<< LOG DE DEBUG

        if (status !== "Pago") {
          return res.status(403).json({
            error: `⛔ Devolução bloqueada. A multa (ID ${id_multa}) está pendente: ${status}. É necessário pagar a multa antes de devolver.`,
          });
        }
      }

      let multaValor = 0;
      let diasAtraso = 0;

      if (dataDevolucao > dataPrevista) {
        const diffTime = Math.abs(
          dataDevolucao.getTime() - dataPrevista.getTime(),
        );
        diasAtraso = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        multaValor = diasAtraso * 2.0;
      }

      if (multaValor > 0 && id_multa === null) {
        const [multaResult] = await pool.query(
          "INSERT INTO multas (valor_multa, data_vencimento, status_pagamento, id_usuario, id_emprestimo) VALUES (?, ?, 'Pendente', ?, ?)",
          [
            multaValor,
            dataDevolucao.toISOString().slice(0, 10),
            id_usuario,
            id_emprestimo,
          ],
        );
        const novaMultaId = multaResult.insertId;

        await pool.query(
          "UPDATE emprestimos SET id_multa = ? WHERE id_emprestimo = ?",
          [novaMultaId, id_emprestimo],
        );

        return res.status(403).json({
          error: `🚫 Atraso de ${diasAtraso} dias detectado. Uma multa de R$ ${multaValor.toFixed(2)} foi gerada (ID ${novaMultaId}). Pague para liberar a devolução.`,
          multa_id: novaMultaId,
          status: "Pendente",
        });
      }

      await updateDevolucao(id_emprestimo, id_livro, dataDevolucao);

      let mensagem = "Devolução registrada com sucesso.";

      if (id_multa !== null) {
        mensagem += ` (Multa ID ${id_multa} estava paga).`;
      } else if (multaValor === 0) {
        mensagem += " Sem multa registrada.";
      }

      res.json({ message: mensagem });
    } catch (err) {
      console.error("ERRO NA DEVOLUÇÃO:", err);
      const errorMessage = err.message.includes("Empréstimo não encontrado")
        ? err.message
        : "Erro interno ao registrar devolução e/ou multa.";
      res.status(500).json({ error: errorMessage });
    }
  });

  return router;
};
