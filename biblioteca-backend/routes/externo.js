const express = require("express");
const router = express.Router();
const axios = require("axios");

const OL_API_BASE = "https://openlibrary.org/search.json";
const USER_AGENT = "MinhaAppDeLivros/1.0 (joao.magon155@gmail.com)";
const CAMPOS_NECESSARIOS = "key,title,author_name,cover_i,ratings_average";

module.exports = () => {
  router.get("/buscar-aberto", async (req, res) => {
    try {
      const { q, page = 1 } = req.query;
      if (!q) return res.json([]);

      const response = await axios.get(OL_API_BASE, {
        params: {
          q: q,
          limit: 12, 
          page: page,
          fields: CAMPOS_NECESSARIOS 
        },
        headers: {
          "User-Agent": USER_AGENT
        }
      });

      const docs = response.data.docs || [];

      const livrosFormatados = docs.map((item) => {

        const urlCapa = item.cover_i
        ? `https://covers.openlibrary.org/b/id/${item.cover_i}-M.jpg`
        : "https://placehold.co/200x250?text=Sem+Capa";

        return {
        id_externo: item.key,
        titulo: item.title,
        autor: item.author_name? item.author_name.join(', ') : "Autor Desconhecido",
        avaliacao: item.ratings_average ? Math.round(item.ratings_average) : 0,
        capa: urlCapa
        };
      });
        
      
      res.json(livrosFormatados);
    } catch (erro){
      console.error("Erro no Open Library API:", erro.message);

      if(erro.response && erro.response.status === 429) {
        return res.status(429).json({error: "Muitas requisições. Tente novamente em breve."});
      }
      res.status(500).json({error: "Erro ao buscar livros externos"});
    }
  });
  return router;
};