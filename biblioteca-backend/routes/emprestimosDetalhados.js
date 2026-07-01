module.exports = (db) => {
  const express = require("express");
  const router = express.Router();

  router.get("/", async (req, res) => {
    try {
      const [linhas] = await db.query(
        "SELECT * FROM vw_emprestimos_detalhados",
      );
      res.json(linhas);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Erro ao buscar dados" });
    }
  });

  return router;
};
