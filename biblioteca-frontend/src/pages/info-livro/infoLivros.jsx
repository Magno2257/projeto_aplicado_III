import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Container, Row, Col } from "react-bootstrap";
import { useCarrinho } from "../../components/context/CarrinhoContext";
import axios from "axios";
import "./infoLivros.css";

export default function InfoLivro() {
  const params = useParams();
  const navigate = useNavigate();

  const {adicionarAoCarrinho} = useCarrinho();

  // Reconstrói o ID vindo da URL da rota (/livro/:id/*)
  const idCompleto = params["*"] ? `${params.id}/${params["*"]}` : params.id;

  // Estado para armazenar os dados reais vindos do seu back-end
  const [livro, setLivro] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    if (!idCompleto) return;

    const carregarDadosDoLivro = async () => {
      try {
        setCarregando(true);

        const res = await axios.get(`http://localhost:3000/livros/acervo/detalhes/${idCompleto}`,);

        setLivro(res.data);
      } catch (erro) {
        console.error("Erro ao carregar dados do servidor local:", erro);
      } finally {
        setCarregando(false);
      }
    };

    carregarDadosDoLivro();
  }, [idCompleto]);

  if (carregando) {
    return (
      <div className="text-center py-5">Carregando informações do livro...</div>
    );
  }

  if (!livro) {
    return <div className="text-center py-5">Livro não encontrado.</div>;
  }

  return (
    <div className="detalhes-livro-pagina">
      <div className="hero-detalhes-banner text-white py-4 position-relative">
        <button className="avatar-perfil-posicionado"></button>
        <Container fluid className="px-5">
          <button
            onClick={() => navigate(-1)}
            className="botao-voltar-seta mb-4"
          ></button>

          <Row className="align-items-center">
            <Col xs={12} md={2} className="text-center text-md-start">
              <img
                src={livro.capa}
                alt={livro.titulo}
                className="capa-detalhes-imagem img-fluid shadow-lg"
              />
            </Col>

            
            <Col xs={12} md={10}>
              <div className="bloco-info-texto">
                <h2 className="fw-normal mb-1">{livro.titulo}</h2>
              </div>
              <div className="d-flex flex-wrap align-items-center justify-content-start gap-2 mb-2">
                <div className="estrelas-avaliacao">
                  <span className="ouro">
                    {[1, 2, 3, 4, 5].map((estrela) => (
                            <span
                              key={estrela}
                              style={{
                                color:
                                  estrela <= (livro.avaliacao || 0)
                                    ? "gold"
                                    : "rgba(255,255,255,0.2)",
                              }}
                            >
                              {" "}
                              ★
                            </span>
                          ))}
                  </span>
                </div>
                <span className="text-white-50 small">({livro.totalAvaliacoes || 0} Avaliações)</span>
              </div>

              <div className="d-flex flex-wrap justify-content-between align-items-center gap-4 mt-2">
                <button className="botao-alugar-principal" onClick={() => {
                  adicionarAoCarrinho({
                    id_livro: idCompleto,
                    titulo: livro.titulo,
                    capa: livro.capa,
                    autor: livro.autor || "Autor Desconhecido"
                  });
                  navigate('/carrinho');
                }}>Alugar</button>

                
              </div>
            </Col>
          </Row>
        </Container>
      </div>{" "}
      <div className="conteudo-detalhes-corpo py-5">
        <Container fluid className="px-5">
          <Row>
            <Col xs={12} md={8}>
              <h4 className="text-uppercase fw-normal mb-4 seletor-aba-falso">
                Visão Geral
              </h4>
              <p className="texto-descricao-reallh mb-0">{livro.visaoGeral}</p>
            </Col>
          </Row>
        </Container>
      </div>
    </div>
  );
}
