import { Container, ListGroup, Button } from "react-bootstrap";
import { useCarrinho } from "../../components/context/CarrinhoContext";
import { useNavigate, Link } from "react-router-dom";
import "./index.css"; // Garante a importação das classes de estilo locais

function Carrinho() {
  // Consome a lista de itens, a função de remoção e a função de limpar do Contexto Global
  const { itens, removerDoCarrinho, limparCarrinho } = useCarrinho();
  const navigate = useNavigate();

  return (
    <Container className="mt-4 pb-5">
      <h2 className="mb-4 text-dark fw-bolder">Livros no Carrinho</h2>

      {/* Condicional: se o carrinho estiver vazio, mostra uma mensagem e o botão dourado */}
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
        /* Se houver itens, renderiza a lista e os botões de ação */
        <>
          <ListGroup variant="flush" className="shadow-sm rounded mb-4">
            {itens.map((livro) => (
              <ListGroup.Item
                key={livro.id_livro}
                className="d-flex justify-content-between align-items-center py-3 px-4"
              >
                {/* Alinhamento horizontal da capa com o título */}
                <div className="d-flex align-items-center gap-3">
                  <img 
                    src={livro.capa} 
                    alt={livro.titulo} 
                    style={{ 
                      width: "50px", 
                      height: "75px", 
                      objectFit: "cover", 
                      borderRadius: "4px" 
                    }} 
                  />
                  <h5 className="mb-0 text-dark fw-bold">{livro.titulo}</h5>
                </div>

                {/* Agrupamento dos botões da direita (Informações do lado esquerdo de Remover) */}
                <div className="d-flex gap-2">
                  <Link
                    to={`/livro/${livro.id_livro}`}
                    className="btn btn-sm btn-outline-secondary fw-bold d-flex align-items-center"
                  >
                    Informações
                  </Link>
                  
                  <Button
                    variant="outline-danger"
                    size="sm"
                    className="fw-bold"
                    onClick={() => removerDoCarrinho(livro.id_livro)}
                  >
                    Remover
                  </Button>
                </div>
              </ListGroup.Item>
            ))}
          </ListGroup>

          {/* Botões inferiores centralizados */}
          <div className="d-flex justify-content-center gap-3 mt-4">
            <Button
              className="btn-dourado text-white border-0 px-4 py-2 fw-bold"
              onClick={() => {
                alert("Redirecionando para o pagamento...");
                // Aqui você pode usar: navigate("/pagamento") quando criar a rota
              }}
            >
              Fazer Pagamento
            </Button>

            <Button
              variant="outline-danger"
              className="px-4 py-2 fw-bold"
              onClick={() => {
                if (window.confirm("Tem certeza que deseja esvaziar o carrinho?")) {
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

// Exportação explícita no rodapé para resolver o SyntaxError do App.jsx
export default Carrinho;