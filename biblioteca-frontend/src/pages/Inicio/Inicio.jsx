import { useState, useEffect, useCallback } from "react";
import { Form, Container, Row, Col } from "react-bootstrap";
import { useLocation } from "react-router-dom";
import api from "../../services/api";
import "./index.css";

export default function Livros() {
  const { hash } = useLocation();
  const mockEmprestimos = [
    {
      id: 1,
      livro: {
        titulo: "Lógica de Programação",
        capa: "https://via.placeholder.com/150",
      },
      data_devolucao: "15/03/2026",
    },
  ];

  const [busca, setBusca] = useState("");
  const [indiceCarrosel, setIndiceCarrosel] = useState(0);
  const [sugestoes, setSugestoes] = useState([]);
  const [catalago, setCatalago] = useState([]);
  const [pagina, setPagina] = useState(1);
  const [carregando, setCarregando] = useState(false);
  const [livrosEmprestados, setLivrosEmprestados] = useState(mockEmprestimos);

  const realizarBuscaAcervo = useCallback(async (termo, novaPagina = 1) => {
    const termoFinal = !termo || termo.length < 3 ? "tecnologia" : termo;
    setCarregando(true); 
    try {
      const res = await api.get("/externo/buscar-aberto", {
        params: { q: termoFinal, page: novaPagina },
      });

      if (res.data) {
        setCatalago(res.data);
        setPagina(novaPagina); 
      }
    } catch (err) {
      console.error("Erro ao carregar acervo:", err);
    } finally {
      setCarregando(false);
    }
  }, []);
  const proximaPagina = () => {
    if (indiceCarrosel + 5 < sugestoes.length) {
      setIndiceCarrosel(indiceCarrosel + 5);
    }
  };

  const paginaAnterior = () => {
    if (indiceCarrosel - 5 >= 0) {
      setIndiceCarrosel(indiceCarrosel - 5);
    }
  };

  // Para voltar
  const voltar = () => {
    if (pagina > 1) {
      realizarBuscaAcervo(busca, pagina - 1);
    }
  };

  // Para avançar
  const avancar = () => {
    realizarBuscaAcervo(busca, pagina + 1);
  };

  useEffect(() => {
    const carregarSugestoesExternas = async () => {
      try {
        const generos = [
          "fiction",
          "romance",
          "history",
          "science",
          "fantasy",
          "mystery",
        ];
        const generoAleatorio =
          generos[Math.floor(Math.random() * generos.length)];

        const res = await api.get("/externo/buscar-aberto", {
          params: { q: generoAleatorio },
        });
        setSugestoes(res.data);
      } catch (err) {
        console.error("Erro ao carregar sugestões:", err);
      }
    };
    carregarSugestoesExternas();
  }, []);

  useEffect(() => {
    const buscarEmprestimosAtuais = async () => {
      try {
        const res = await api.get("/emprestimos-detalhados");

        setLivrosEmprestados((prev) => {
  const idsExistentes = new Set(prev.map((item) => item.id_emprestimo || item.id));
  const novosLivros = res.data.filter(
    (item) => !idsExistentes.has(item.id_emprestimo || item.id)
  );
  return [...prev, ...novosLivros];
});
      } catch (err) {
        console.log("Erro ao carregar livros emprestados:", err);
      }
    };

    buscarEmprestimosAtuais();
    const interval = setInterval(buscarEmprestimosAtuais, 5000);
    return () => clearInterval(interval);
  }, []);

  const obterStatusEmprestimo = (data_devolucao) => {
    if (!data_devolucao) return { texto: "", classe: "" };
    const [dia, mes, ano] = data_devolucao.split("/");
    const prevista = new Date(`${ano}-${mes}-${dia}`);
    const hoje = new Date();

    hoje.setHours(0, 0, 0, 0);
    prevista.setHours(0, 0, 0, 0);

    if (hoje > prevista) {
      return { texto: "Atrasado", classe: "text-danger" };
    }
    return { texto: "Em dia", classe: "text-success" };
  };

  useEffect(() => {
    realizarBuscaAcervo("");
  }, []);

  useEffect(() => {
    if (hash) {
      const targetId = hash.replace("#", "");
      const element = document.getElementById(targetId);

      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    }
  }, [hash, catalago]);

  return (
    <>
      <div className="sugestao">
        <Container fluid>
          <Row className="mb-5 justify-content-center">
            <Col md={8}>
              <Form.Control
                type="text"
                placeholder="Digite o nome do livro ou autor(a)"
                className="barra-busca-custom"
                value={busca}
                onChange={(e) => {
                  const novoTermo = e.target.value;
                  setBusca(novoTermo);

                  if (novoTermo.length >= 3 || novoTermo.length === 0) {
                    realizarBuscaAcervo(novoTermo, 1);
                  }
                }}
              />
            </Col>
          </Row>

          <h3 className="ms-5 mb-4 fw-bolder">Sugestão de Leitura</h3>

          <div className="carrossel-wrapper">
            <div className="faixa-navegacao esquerda" onClick={paginaAnterior}>
              <span>❮</span>
            </div>

            <Row className=" justify-content-between px-6">
              {sugestoes
                .slice(indiceCarrosel, indiceCarrosel + 5)
                .map((livro) => {
                  return (
                    <Col
                      key={livro.id_externo || livro.id}
                      className="d-flex justify-content-center mb-4"
                    >
                      <div className="card-livro">
                        <img
                          src={livro.capa}
                          className="img-fluid"
                          alt={livro.titulo}
                          style={{ height: "250px", objectFit: "cover" }}
                        />
                        <div className="info-livro">
                          <div className="estrelas">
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
                          </div>
                          <h5 title={livro.titulo}>{livro.titulo}</h5>
                          <p title={livro.autor}>{livro.autor}</p>
                        </div>
                      </div>
                    </Col>
                  );
                })}
            </Row>
            <div className="faixa-navegacao direita" onClick={proximaPagina}>
              <span>❯</span>
            </div>
          </div>
        </Container>
      </div>
      {livrosEmprestados && livrosEmprestados.length > 0 && (
        <div className="continue-lendo-container">
          <Container fluid>
            <h3 className="m-5 fw-bolder text-dark">Livros com Você</h3>
            <Row className="ms-5">
              {livrosEmprestados.map((item) => (
                  <Col md={4} key={item.id_emprestimo || item.id}>
                    <div className="card-horizontal">
                      <img
                        src={
                          item.livro?.capa ||
                          item.capa ||
                          "https://via.placeholder.com/150"
                        }
                        alt={item.livro?.titulo || item.titulo}
                      />
                      <div className="card-horizontal-info">
                        <h6 className="text-center mb-2">
                          {item.livro?.titulo || item.titulo}
                        </h6>
                        <small className="text-muted">
                          Devolução: {item.data_devolucao}
                        </small>
                        <div className="situacao mt-2">
                          {(() => {
                            const status = obterStatusEmprestimo(
                              item.data_devolucao,
                            );
                            return (
                              <strong className={status.classe}>
                                {status.texto}
                              </strong>
                            );
                          })()}
                        </div>
                      </div>
                    </div>
                  </Col>
                ))}
            </Row>
          </Container>
        </div>
      )}
      <div className="catalago-container" id="meu-acervo">
        <Container fluid>
          <h3 className="m-5 fw-bolder text-dark">Resultado da Busca</h3>
          <Row className="px-5">
            {catalago.length > 0 ? (
              catalago.map((item) => (
                <Col
                  key={item.id_externo}
                  xs={12}
                  sm={6}
                  md={4}
                  lg={2}
                  className="mb-4"
                >
                  <div className="card-livro">
                    <img
                      src={item.capa}
                      alt={item.titulo}
                      className="img-fluid"
                      style={{ height: "250px", objectFit: "cover" }}
                    />
                    <div className="info-livro">
                      <div className="estrelas mt-3">
                        {[1, 2, 3, 4, 5].map((estrela) => (
                          <span
                            key={estrela}
                            style={{
                              color:
                                estrela <= (item.avaliacao || 0)
                                  ? "gold"
                                  : "rgba(255,255,255,0.2)",
                            }}
                          >
                            {" "}
                            ★
                          </span>
                        ))}
                      </div>
                      <h5 title={item.titulo}>{item.titulo}</h5>
                      <p title={item.autor}>{item.autor} </p>
                    </div>
                  </div>
                </Col>
              ))
            ) : (
              <div className="text-center w-100">
                <p className="text-muted">
                  Aguardando busca ou nenhum livro encontrado...
                </p>
              </div>
            )}
          </Row>
          <div className="d-flex justify-content-center align-items-center mt-5">
            <button
              className="btn btn-outline-primary me-3"
              disabled={pagina === 1 || carregando}
              onClick={voltar}
            >
              Anterior
            </button>

            <span className="fw-bold text-dark">Página {pagina}</span>

            <button
              className="btn btn-outline-primary ms-3"
              disabled={catalago.length < 12 || carregando}
              onClick={avancar}
            >
              Próxima
            </button>
          </div>
        </Container>
      </div>
    </>
  );
}
