import { Link } from "react-router-dom";
import { useCarrinho } from "../components/context/CarrinhoContext"; 
import { Badge } from "react-bootstrap";

export default function CarrinhoIcone() {
  const { itens } = useCarrinho(); // Puxa os dados globais do carrinho

  return (
    <Link 
      to="/carrinho" 
      className="nav-link text-white animacao hover-border d-flex justify-content-start align-items-center"
    >
      <img 
        src="/carrinho-de-compras-cinza.png" 
        alt="Carrinho" 
        className="icone me-3" 
      />
      
      <span>Carrinho</span>

      {itens.length > 0 && (
        <Badge 
          bg="danger" 
          pill 
          className="ms-2 lh-1 px-2 py-1"
          style={{ fontSize: "0.75rem" }}
        >
          {itens.length}
        </Badge>
      )}
    </Link>
  );
}