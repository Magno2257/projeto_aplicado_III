import { useState, useEffect } from "react";
import { ListGroup, Button, Container, Tabs, Tab } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

export default function Emprestimos() {
  const [emprestimos, setEmprestimos] = useState([]);
  const [abaAtiva, setAbaAtiva] = useState("ativos");
  const navigate = useNavigate();

  
  const carregarEmprestimos = async () => {
    try {
      const res = await api.get("/emprestimos-detalhados");
      const dadosSalvos = localStorage.getItem("user");
    const usuarioLogado = dadosSalvos ? JSON.parse(dadosSalvos) : null;
      if (usuarioLogado) {
      const apenasMeusEmprestimos = res.data.filter(
        (e) => Number(e.id_usuario) === Number(usuarioLogado.id_usuario || usuarioLogado.id)
      );
      setEmprestimos(apenasMeusEmprestimos);
    } else {
      setEmprestimos(res.data);
    }
    } catch (err) {
      console.error("Erro ao carregar empréstimos:", err);
    }
  };

  useEffect(() => {
    carregarEmprestimos();
  }, []);

  
  const emprestimosFiltrados = emprestimos.filter((e) => {
    if (abaAtiva === "ativos") {
      return e.data_devolucao === null;
    }
    return e.data_devolucao !== null;
  });

  return (
    <Container className="mt-4 pb-5">
      <h2 className="mb-4 text-dark fw-bolder">Gerenciamento de Empréstimos</h2>

     
      <Tabs
        activeKey={abaAtiva}
        onSelect={(k) => setAbaAtiva(k)}
        className="mb-4 personalizado-tabs"
      >
        <Tab eventKey="ativos" title="Empréstimos Ativos" />
        <Tab eventKey="historico" title="Histórico / Concluídos" />
      </Tabs>

      
      {emprestimosFiltrados.length === 0 ? (
        <div className="text-center py-5 border rounded bg-light shadow-sm">
          <p className="text-muted fs-5 mb-3">
            Nenhum livro encontrado nesta categoria no momento.
          </p>
          <Button
            variant="primary"
            className="btn-dourado text-white border-0 px-4 py-2 fw-bold"
            onClick={() => navigate("/inicio")}
          >
            Ir para a Biblioteca
          </Button>
        </div>
      ) : (
        <ListGroup variant="flush" className="shadow-sm rounded mb-4">
          {emprestimosFiltrados.map((e) => (
            <ListGroup.Item
              key={e.id_emprestimo}
              className="d-flex justify-content-between align-items-center py-3 px-4"
            >
              
              <div className="d-flex flex-column gap-1">
               
                <h5 className="mb-0 text-dark fw-bold">{e.titulo}</h5>

               
                <div className="d-flex align-items-center gap-2 text-muted">
                  <small>
                    <strong>Usuário:</strong> {e.nome_completo}
                  </small>

                  
                  <span className="text-muted opacity-50">•</span>

                  <small>
                    <strong>Data de Retirada:</strong>{" "}
                    {new Date(e.data_emprestimo).toLocaleDateString()}
                  </small>
                </div>
              </div>

              
              <div className="d-flex align-items-center gap-3">
                <span
                  className={`fw-bold ${
                    e.status_calculado === "atrasado"
                      ? "text-danger"
                      : e.status_calculado === "devolvido"
                        ? "text-muted"
                        : "text-success"
                  }`}
                >
                  {e.status_calculado === "atrasado" && "Atrasado"}
                  {e.status_calculado === "emprestado" && "Em Dia"}
                  {e.status_calculado === "devolvido" && "Devolvido"}
                </span>
              </div>
            </ListGroup.Item>
          ))}
        </ListGroup>
      )}
    </Container>
  );
}
