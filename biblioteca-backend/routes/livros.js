const express = require('express');
const router = express.Router();
const { buscarLivrosOpenLibrary } = require('./externo');
const axios = require('axios');

module.exports = (pool) => {
  router.get('/acervo/externo', async (req, res) => {
    try {
      const { q, page = 1 } = req.query;

      const termoParaBusca = q && q.trim().length >= 3 ? q : 'tecnologia';

      const acervoFormatacao = await buscarLivrosOpenLibrary(termoParaBusca, page);

      res.json(Array.isArray(acervoFormatacao) ? acervoFormatacao : []);
    } catch (err) {
      console.error('Erro capturado na rota de livros.js:', err.message);
      
      if (err.response) {
        return res.status(err.response.status).json({
          error: `Erro na API parceira (Status ${err.response.status}).`
        });
      }

      res.status(500).json({ erro: 'Erro interno ao processar busca no acervo externo' });
    }
  });

  router.get('/buscar-aberto', async (req, res) => {
    try {
      const { q } = req.query;
      const resultado = await buscarLivrosOpenLibrary(q);
      res.json(resultado);
    } catch (err) {
      console.error('Erro na rota buscar-aberto:', err.message);
      res.status(500).json({ error: 'Erro ao buscar sugestões abertas' });
    }
  });

  router.get('/acervo/detalhes/:tipo/:id', async (req, res) => {
  try {
    const { tipo, id } = req.params;
    
    const idCompleto = `${tipo}/${id}`;

    const [respostaDetalhes, respostaAvaliacoes] = await Promise.all([
  axios.get(`https://openlibrary.org/${idCompleto}.json`),
  axios.get(`https://openlibrary.org/${idCompleto}/ratings.json`).catch(() => ({ data: null })) 
]);

const data = respostaDetalhes.data;
const dadosNotas = respostaAvaliacoes.data;

const avaliacaoMedia = dadosNotas?.summary?.average ? dadosNotas.summary.average : 0;
const totalDeVotos = dadosNotas?.summary?.count ? dadosNotas.summary.count : 0;

    let textoDescricao = "Nenhuma descrição disponível para este livro.";
    if (data.description) {
      textoDescricao = typeof data.description === 'object' ? data.description.value : data.description;
    }

    const fotoCapa = data.covers && data.covers.length > 0
      ? `https://covers.openlibrary.org/b/id/${data.covers[0]}-L.jpg`
      : "https://placehold.co/200x250?text=Sem+Capa";

      

    res.json({
      titulo: data.title || "Título Desconhecido",
      visaoGeral: textoDescricao,
      capa: fotoCapa,
      assuntos: data.subjects ? data.subjects.slice(0, 5) : [],
      avaliacao: Math.round(avaliacaoMedia),
      totalAvaliacoes: totalDeVotos
    });

  } catch (err) {
    console.error("Erro ao buscar detalhes no servidor:", err.message);
    res.status(500).json({ error: "Erro ao obter detalhes do livro" });
  }
});
  router.get('/:id', async (req, res) => {
    try {
      const [rows] = await pool.query('SELECT * FROM livros WHERE id_livro = ?', [req.params.id]);
      if (rows.length === 0) {
        return res.status(404).json({ error: 'Livro não encontrado' });
      }
      res.json(rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Erro ao buscar livro' });
    }
  });

  // 4. CRIAR NOVO LIVRO
  router.post('/', async (req, res) => {
    try {
      const {
        tipo_de_material,
        numero_exemplares,
        titulo,
        autor,
        edicao,
        categoria
      } = req.body;

      const [result] = await pool.query(
        `INSERT INTO livros 
         (tipo_de_material, numero_exemplares, titulo, autor, edicao, categoria) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [tipo_de_material, numero_exemplares, titulo, autor, edicao, categoria]
      );

      res.status(201).json({ id: result.insertId });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Erro ao cadastrar livro' });
    }
  });

  // 5. ATUALIZAR LIVRO
  router.put('/:id', async (req, res) => {
    try {
      const {
        tipo_de_material,
        numero_exemplares,
        titulo,
        autor,
        edicao,
        categoria
      } = req.body;

      const [result] = await pool.query(
        `UPDATE livros
         SET tipo_de_material = ?, numero_exemplares = ?, titulo = ?, autor = ?, edicao = ?, categoria = ? 
         WHERE id_livro = ?`,
        [tipo_de_material, numero_exemplares, titulo, autor, edicao, categoria, req.params.id]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({ error: 'Livro não encontrado' });
      }

      res.json({ message: 'Livro atualizado com sucesso' });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Erro ao atualizar livro' });
    }
  });

  // 6. DELETAR LIVRO
  router.delete('/:id', async (req, res) => {
    try {
      const [result] = await pool.query('DELETE FROM livros WHERE id_livro = ?', [req.params.id]);
      if (result.affectedRows === 0) {
        return res.status(404).json({ error: 'Livro não encontrado' });
      }
      res.json({ message: 'Livro deletado com sucesso' });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Erro ao deletar livro' });
    }
  });

  return router;
};