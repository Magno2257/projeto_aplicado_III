import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Container,
  Button,
  Card,
  ListGroup,
  Tabs,
  Tab,
  Spinner,
  Badge,
} from "react-bootstrap";
import api from "../../services/api";

export default function UsuarioDetalhes() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [usuario, setUsuario] = useState(null);
  const [historico, setHistorico] = useState([]);
  const [carregando, setCarregando] = useState(true);

  const carregarDadosPerfil = async () => {
    try {
      setCarregando(true);

      const resUsuario = await api.get(`/usuarios/${id}`);
      setUsuario(resUsuario.data);

      const resEmprestimos = await api.get(
        `/emprestimos-detalhados?id_usuario=${id}`,
      );

      setHistorico(resEmprestimos.data);
    } catch (err) {
      console.error("Erro ao carregar dados do perfil:", err);
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarDadosPerfil();
  }, [id]);

  const handleDevolverLivro = async (emprestimoObjeto) => {
    const { id_emprestimo, titulo } = emprestimoObjeto;
    const nomeUsuario = usuario ? usuario.nome_completo : "Usuário";

    if (
      !confirm(
        `Deseja confirmar a entrega do livro "${titulo}" para ${nomeUsuario}?`,
      )
    )
      return;

    try {
      await api.put(`/emprestimos/${id_emprestimo}`, {
        data_devolucao: new Date().toISOString(),
      });
      alert(`O livro "${titulo}" foi devolvido com sucesso!`);
      carregarDadosPerfil();
    } catch (err) {
      if (err.response && err.response.status === 403) {
        if (
          confirm(
            `Existe uma multa pendente para o usuário ${nomeUsuario}.\n\nDeseja realizar o pagamento agora para liberar a devolução do livro "${titulo}"?`,
          )
        ) {
          try {
            await api.post(`/multas/${id_emprestimo}/pagar`);
            alert("Multa paga com sucesso! Finalizando devolução...");

            await api.put(`/emprestimos/${id_emprestimo}`, {
              data_devolucao: new Date().toISOString(),
            });

            alert(`O livro "${titulo}" foi devolvido com sucesso!`);
            carregarDadosPerfil();
          } catch (erroPagamento) {
            alert("Erro ao processar o pagamento da multa.");
            console.error(erroPagamento);
          }
        }
      } else {
        alert("Erro ao devolver o livro.");
        console.error(err);
      }
    }
  };

  if (carregando) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" variant="primary" />
      </Container>
    );
  }

  const ativos = historico.filter((e) => e.data_devolucao === null);
  const concluidos = historico.filter((e) => e.data_devolucao !== null);

  return (
    <Container className="mt-4 pb-5">
      <Button
        variant="outline-secondary"
        className="mb-4"
        onClick={() => navigate("/usuarios")}
      >
        ← Voltar para Usuários
      </Button>

      {usuario && (
        <Card className="mb-4 shadow-sm border-0 bg-light">
          <Card.Body className="p-4">
            <div className="d-flex align-items-center gap-3 mb-2">
              <h3 className="m-0 fw-bold text-dark">{usuario.nome_completo}</h3>
              <Badge bg="primary" className="text-uppercase">
                {usuario.tipo_usuario}
              </Badge>
            </div>
            <p className="text-muted m-0">
              <strong>E-mail:</strong> {usuario.email} | <strong>CPF:</strong>{" "}
              {usuario.cpf}
            </p>
          </Card.Body>
        </Card>
      )}

      <h4 className="mb-3 text-dark fw-bold">Histórico de Atividades</h4>

      <Tabs defaultActiveKey="ativos" className="mb-4 personalizado-tabs">
        <Tab eventKey="ativos" title={`Empréstimos Ativos (${ativos.length})`}>
          {ativos.length === 0 ? (
            <p className="text-muted py-3 text-center border rounded bg-white">
              Nenhum livro pendente de entrega.
            </p>
          ) : (
            <ListGroup className="shadow-sm rounded">
              {ativos.map((e) => (
                <ListGroup.Item
                  key={e.id_emprestimo}
                  className="d-flex justify-content-between align-items-center p-3"
                >
                  <div className="d-flex flex-column">
                    <h6 className="mb-1 fw-bold text-dark">{e.titulo}</h6>
                    <small className="text-muted">
                      Retirado em:{" "}
                      {new Date(e.data_emprestimo).toLocaleDateString()}
                    </small>
                  </div>

                  <div className="d-flex align-items-center gap-3">
                    {e.id_multa ? (
                      <span className="text-danger fw-bold">
                        Multa: R$ {parseFloat(e.valor_multa || 0).toFixed(2)} (
                        {e.status_pagamento})
                      </span>
                    ) : e.status_calculado === "atrasado" ? (
                      (() => {
                        const dataPrevista = new Date(e.data_prevista);
                        const hoje = new Date();
                        const diffTempo = Math.abs(hoje - dataPrevista);
                        const diasAtraso = Math.ceil(
                          diffTempo / (1000 * 60 * 60 * 24),
                        );
                        const multaEstimada = diasAtraso * 2.0;

                        return (
                          <span className="text-danger fw-bold">
                            Atrasado (Multa est.: R$ {multaEstimada.toFixed(2)})
                          </span>
                        );
                      })()
                    ) : (
                      <span className="text-success fw-bold">No Prazo</span>
                    )}

                    <Button
                      variant="success"
                      size="sm"
                      onClick={() => handleDevolverLivro(e)}
                    >
                      Receber Entrega
                    </Button>
                  </div>
                </ListGroup.Item>
              ))}
            </ListGroup>
          )}
        </Tab>

        <Tab
          eventKey="historico"
          title={`Histórico Completo (${concluidos.length})`}
        >
          {concluidos.length === 0 ? (
            <p className="text-muted py-3 text-center border rounded bg-white">
              Nenhum registro anterior encontrado.
            </p>
          ) : (
            <ListGroup className="shadow-sm rounded">
              {concluidos.map((e) => (
                <ListGroup.Item
                  key={e.id_emprestimo}
                  className="d-flex justify-content-between align-items-center p-3 text-muted"
                >
                  <div className="d-flex flex-column">
                    <h6 className="mb-1 fw-bold text-secondary">{e.titulo}</h6>
                    <small>
                      Retirada:{" "}
                      {new Date(e.data_emprestimo).toLocaleDateString()} |
                      Devolução:{" "}
                      {new Date(e.data_devolucao).toLocaleDateString()}
                    </small>
                  </div>
                  <Badge bg="light" text="dark" className="border">
                    Devolvido
                  </Badge>
                </ListGroup.Item>
              ))}
            </ListGroup>
          )}
        </Tab>
      </Tabs>
    </Container>
  );
}
