import { useState, useEffect, useCallback } from "react";
import { Form, Container, Row, Col } from "react-bootstrap";
import { useLocation, Link } from "react-router-dom";
import api from "../../services/api";
import { useCarrinho } from "../../components/context/CarrinhoContext";
import "./index.css";

export default function Livros() {
  const { hash } = useLocation();
  const { adicionarAoCarrinho } = useCarrinho();
  const gerarDadosFinanceiros = (id) => {
    const precosBase = [29.9, 45.0, 19.8, 59.0, 34.5, 42.9, 15.5, 89.9];
    const taxasAtraso = [1.5, 2.0, 2.5, 3.0, 1.8, 4.0];

    const idString = String(id || "0");
    const semente = idString
      .split("")
      .reduce((acc, char) => acc + char.charCodeAt(0), 0);

    const preco = precosBase[semente % precosBase.length];
    const taxa = taxasAtraso[semente % taxasAtraso.length];

    return {
      preco_venda: preco || 29.9,
      taxa_diaria: taxa || 1.5,
    };
  };

  const [busca, setBusca] = useState("");
  const [indiceCarrosel, setIndiceCarrosel] = useState(0);
  const [sugestoes, setSugestoes] = useState([]);
  const [catalago, setCatalago] = useState([]);
  const [pagina, setPagina] = useState(1);
  const [carregando, setCarregando] = useState(false);
  const [livrosEmprestados, setLivrosEmprestados] = useState([]);

  const realizarBuscaAcervo = useCallback(async (termo, novaPagina = 1) => {
    setCarregando(true);
    try {
      const res = await api.get("/livros/acervo/externo", {
        params: { q: termo, page: novaPagina },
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

  const voltar = () => {
    if (pagina > 1) {
      realizarBuscaAcervo(busca, pagina - 1);
    }
  };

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

        const res = await api.get("/livros/buscar-aberto", {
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
    const buscarLivrosEmprestados = async () => {
      try {
        const dadosSalvos = localStorage.getItem("user");
        const usuarioLogado = dadosSalvos ? JSON.parse(dadosSalvos) : null;

        if (!usuarioLogado || usuarioLogado.tipo_usuario === "admin") {
          setLivrosEmprestados([]);
          return;
        }

        const res = await api.get("/emprestimos-detalhados");
        const meusLivros = res.data.filter(
          (item) =>
            Number(item.id_usuario) ===
            Number(usuarioLogado.id_usuario || usuarioLogado.id),
        );
        setLivrosEmprestados(meusLivros);
      } catch (err) {
        console.error("Erro ao buscar livros emprestados:", err);
      }
    };

    buscarLivrosEmprestados();
  }, [catalago]);

  const formatarParaBR = (dataIso) => {
    if (!dataIso) return "";
    const dataObj = new Date(dataIso);

    if (isNaN(dataObj.getTime())) {
      return "";
    }

    return new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" }).format(
      dataObj,
    );
  };

  const obterStatusEmprestimo = (data_devolucao) => {
    if (!data_devolucao) return { texto: "", classe: "" };

    const dataBr = formatarParaBR(data_devolucao);
    const [dia, mes, ano] = dataBr.split("/");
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
  }, [realizarBuscaAcervo]);

  const confirmarEntregaLivro = async (idEmprestimo, idLivro) => {
    try {
      await api.put(`/emprestimos/devolver`, {
        id_emprestimo: idEmprestimo,
        id_livro: idLivro,
        data_devolucao: new Date().toISOString().slice(0, 10),
      });

      alert("Entrega confirmada com sucesso!");

      setLivrosEmprestados((listaAtual) =>
        listaAtual.filter((item) => item.id_emprestimo !== idEmprestimo),
      );
    } catch (err) {
      console.error("Erro ao confirmar devolução:", err);
      alert(err.response?.data?.error || "Erro ao processar devolução.");
    }
  };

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
      <div className="sugestao" id="inicio">
        <Container fluid>
          <Row className="mb-5 justify-content-center">
            <Col md={8}>
              <Form.Control
                type="text"
                placeholder="Digite o nome do livro ou autor(a) e pressione Enter"
                className="barra-busca-custom"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    realizarBuscaAcervo(busca, 1);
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
                  const financeiro = gerarDadosFinanceiros(
                    livro.id_externo ||
                      livro.id ||
                      livro.googleId ||
                      livro.titulo.length,
                  );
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
                          <div className="valor-container">
                            <div className="text-white fw-bold ">
                              R$ {financeiro?.preco_venda?.toFixed(2) || "0.00"}
                            </div>
                          </div>
                          <div className="d-flex flex-column gap-2 mt-2">
                            <Link
                              to={`/livro${livro.id_externo || livro.id}`}
                              className="btn btn-sm btn-outline-light fw-bold w-100"
                            >
                              Informações
                            </Link>

                            <button
                              type="button"
                              className="btn btn-alugar btn-sm mt-1 w-100 text-dark fw-bold border-0"
                              onClick={() => {
                                adicionarAoCarrinho({
                                  id_livro: livro.id_externo || livro.id,
                                  titulo: livro.titulo,
                                  capa: livro.capa,
                                  autor: livro.autor,
                                });
                              }}
                            >
                              Alugar
                            </button>
                          </div>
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
              {livrosEmprestados
                .filter((item) => item.data_devolucao === null)
                .map((item) => {
                  const dataRetirada = item.data_emprestimo;
                  const dataEntrega = item.data_prevista;

                  return (
                    <Col md={4} key={item.id_emprestimo || item.id}>
                      <div className="card-horizontal m-1">
                        <div className="card-horizontal-info">
                          <h6 className="text-center mb-2 w-100">
                            {item.livro?.titulo || item.titulo}
                          </h6>

                          <small className="text-muted d-block">
                            Retirado em:{" "}
                            {dataRetirada
                              ? formatarParaBR(dataRetirada)
                              : "Não informado"}
                          </small>

                          <small className="text-muted d-block">
                            Prazo de Entrega:{" "}
                            {dataEntrega
                              ? formatarParaBR(dataEntrega)
                              : "Não definido"}
                          </small>

                          <div className="situacao mt-2">
                            {(() => {
                              const status = obterStatusEmprestimo(dataEntrega);
                              return (
                                <strong className={status.classe}>
                                  {status.texto || "Em dia"}
                                </strong>
                              );
                            })()}
                          </div>
                        </div>
                      </div>
                    </Col>
                  );
                })}
            </Row>
          </Container>
        </div>
      )}
      <div className="catalago-container" id="meu-acervo">
        <Container fluid>
          <h3 className="m-5 fw-bolder text-dark">Resultado da Busca</h3>
          <Row className="px-5">
            {catalago.length > 0 ? (
              catalago.map((item) => {
                const financeiro = gerarDadosFinanceiros(
                  item.id_externo ||
                    item.id ||
                    item.googleId ||
                    item.titulo.length,
                );
                return (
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
                        <div className="valor-container">
                          <div className="text-white fw-bold ">
                            R$ {financeiro?.preco_venda?.toFixed(2) || "0.00"}
                          </div>
                        </div>
                        <div className="d-flex flex-column gap-2 mt-2">
                          <Link
                            to={`/livro${item.id_externo || item.id}`}
                            className="btn btn-sm btn-outline-light fw-bold w-100"
                          >
                            Informações
                          </Link>

                          <button
                            type="button"
                            className="btn btn-sm w-100 text-dark fw-bold border-0 btn-alugar"
                            onClick={() => {
                              adicionarAoCarrinho({
                                id_livro: item.id_externo || item.id,
                                titulo: item.titulo,
                                capa: item.capa,
                                autor: item.autor,
                              });
                            }}
                          >
                            Alugar
                          </button>
                        </div>
                      </div>
                    </div>
                  </Col>
                );
              })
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
