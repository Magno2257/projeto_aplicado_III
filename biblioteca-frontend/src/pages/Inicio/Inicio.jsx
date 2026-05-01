import { useState, useEffect } from "react";
import { Form, Container, Row, Col } from "react-bootstrap";
import api from "../../services/api";
import "./index.css";

export default function Livros() {
  const [livros, setLivros] = useState([]);
  const [busca, setBusca] = useState("");

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      carregarLivros(busca);
    }, 400);

    return () => clearTimeout(delayDebounce);
  }, [busca]);

  const carregarLivros = async (termo = "") => {
    try {
      const res = await api.get("/livros", { params: { busca: termo } });
      setLivros(res.data);
    } catch (err) {
      console.error("Erro ao carregar livros:", err);
    }
  };

  return (
    <div className="sugestao">
      <Container fluid>
        <Row className="mb-5 justify-content-center">
          <Col md={8}>
            <Form.Control
              type="text"
              placeholder="Digite o nome do livro ou autor(a)"
              className="barra-busca-custom"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </Col>
        </Row>

        <h3 className="ms-5 mb-4 fw-bolder">Sugestão de Leitura</h3>

        <div className="carrossel-wrapper">
          <div className="faixa-navegacao esquerda" >
            <span>❮</span>
          </div>

          <Row className=" justify-content-between px-6">
            {livros.slice(0, 5).map((livro) => (
              <Col key={livro.id} className="d-flex justify-content-center mb-4">
                <div className="card-livro">
                  <img src="thumbnail_222_x_330.jpg" className="img-fluid" />
                  <div className="info-livro">
                    <div className="estrelas">★★★★★</div>
                    <h5>{livro.titulo}</h5>
                    <p>{livro.autor}</p>
                  </div>
                </div>
              </Col>
            ))}
          </Row>
          <div className="faixa-navegacao direita" >
            <span>❯</span>
          </div>
        </div>
      </Container>
    </div>
  );
}
