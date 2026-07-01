import { Container, ListGroup, Button } from "react-bootstrap";
import { useCarrinho } from "../../components/context/CarrinhoContext";
import { useNavigate, Link } from "react-router-dom";
import api from "../../services/api";
import "./index.css";

function Carrinho() {
  const { itens, removerDoCarrinho, limparCarrinho } = useCarrinho();
  const navigate = useNavigate();

  const finalizarAluguelComAPI = async () => {
    const usuarioLogado = JSON.parse(localStorage.getItem("user"));

    if (!usuarioLogado || !usuarioLogado.id) {
      alert("Você precisa fazer login para realizar um empréstimo!");
      navigate("/login");
      return;
    }

    const confirmado = window.confirm(
      "Deseja confirmar o aluguel dos livros do carrinho?",
    );

    if (confirmado) {
      try {
        await api.post("/emprestimos", {
          id_usuario: usuarioLogado.id,
          livros: itens,
        });

        limparCarrinho();
        navigate("/emprestimos");
      } catch (err) {
        console.error("Erro na requisição de empréstimo:", err);
        alert("Falha ao registrar empréstimo com livros da API.");
      }
    }
  };

  return (
    <Container className="mt-4 pb-5">
      <h2 className="mb-4 text-dark fw-bolder">Livros no Carrinho</h2>

      {itens.length === 0 ? (
        <div className="text-center py-5">
          <p className="text-muted fs-5">
            Seu carrinho de aluguel está vazio no momento.
          </p>
          <Button
            className="btn-dourado text-white border-0 px-4 py-2 mt-2"
            onClick={() => navigate("/inicio")}
          >
            Voltar para o Início
          </Button>
        </div>
      ) : (
        <>
          <ListGroup variant="flush" className="shadow-sm rounded mb-4">
            {itens.map((livro) => (
              <ListGroup.Item
                key={livro.id_externo || livro.id_livro}
                className="d-flex justify-content-between align-items-center py-3 px-4"
              >
                <div className="d-flex align-items-center gap-3">
                  <img
                    src={livro.capa}
                    alt={livro.titulo}
                    style={{
                      width: "50px",
                      height: "70px",
                      objectFit: "cover",
                    }}
                    className="rounded shadow-sm"
                  />
                  <div>
                    <h6 className="mb-1 text-dark fw-bold">{livro.titulo}</h6>
                    <small className="text-muted">{livro.autor}</small>
                  </div>
                </div>

                <div className="d-flex gap-2">
                  <Link
                    to={`/livro/${livro.id_externo || livro.id_livro}`}
                    className="btn btn-outline-secondary btn-sm fw-bold align-content-center"
                  >
                    Informações
                  </Link>

                  <Button
                    variant="outline-danger"
                    size="sm"
                    className="fw-bold"
                    onClick={() =>
                      removerDoCarrinho(livro.id_externo || livro.id_livro)
                    }
                  >
                    Remover
                  </Button>
                </div>
              </ListGroup.Item>
            ))}
          </ListGroup>

          <div className="d-flex justify-content-center gap-3 mt-4">
            <Button
              className="btn-dourado text-white border-0 px-4 py-2 fw-bold"
              onClick={finalizarAluguelComAPI}
            >
              Fazer Pagamento
            </Button>

            <Button
              variant="outline-danger"
              className="px-4 py-2 fw-bold"
              onClick={() => {
                const resposta = window.confirm(
                  "Tem certeza que deseja esvaziar o carrinho?",
                );
                if (resposta) {
                  limparCarrinho();
                }
              }}
            >
              Limpar Carrinho
            </Button>
          </div>
        </>
      )}
    </Container>
  );
}

export default Carrinho;
