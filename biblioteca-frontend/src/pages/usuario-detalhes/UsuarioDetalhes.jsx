import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Container, Button, Card, ListGroup, Tabs, Tab, Spinner, Badge } from "react-bootstrap";
import api from "../../services/api";

export default function UsuarioDetalhes() {
  const { id } = useParams(); // Captura o ID vindo da URL
  const navigate = useNavigate();
  
  const [usuario, setUsuario] = useState(null);
  const [historico, setHistorico] = useState([]);
  const [carregando, setCarregando] = useState(true);

  // Carrega os dados do usuário e o histórico de empréstimos dele
  const carregarDadosPerfil = async () => {
    try {
      setCarregando(true);
      
      // Busca dados do usuário específico
      const resUsuario = await api.get(`/usuarios/${id}`);
      setUsuario(resUsuario.data);

      // Busca todos os empréstimos filtrando por este usuário no backend
      const resEmprestimos = await api.get(`/emprestimos-detalhados?id_usuario=${id}`);
      // Caso a rota acima não filtre direto, você pode filtrar no frontend:
      // const filtrar = resEmprestimos.data.filter(e => Number(e.id_usuario) === Number(id));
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

  // Função para processar a devolução normal (dentro do prazo = sem multa)
  const handleDevolverLivro = async (idEmprestimo) => {
    if (confirm("Deseja confirmar a entrega deste livro?")) {
      try {
        // Envia para a rota de devolução do seu backend
        await api.post(`/emprestimos/${idEmprestimo}/devolver`, {
          data_devolucao: new Date().toISOString()
        });
        alert("Livro devolvido com sucesso!");
        carregarDadosPerfil(); // Recarrega a tela atualizada
      } catch (err) {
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

  // Separação de categorias para as Abas (Tabs)
  const ativos = historico.filter((e) => e.data_devolucao === null);
  const concluidos = historico.filter((e) => e.data_devolucao !== null);

  return (
    <Container className="mt-4 pb-5">
      {/* Botão de Voltar */}
      <Button variant="outline-secondary" className="mb-4" onClick={() => navigate("/usuarios")}>
        ← Voltar para Usuários
      </Button>

      {/* Cartão de Informações Básicas do Usuário */}
      {usuario && (
        <Card className="mb-4 shadow-sm border-0 bg-light">
          <Card.Body className="p-4">
            <div className="d-flex align-items-center gap-3 mb-2">
              <h3 className="m-0 fw-bold text-dark">{usuario.nome_completo}</h3>
              <Badge bg="primary" className="text-uppercase">{usuario.tipo_usuario}</Badge>
            </div>
            <p className="text-muted m-0"><strong>E-mail:</strong> {usuario.email} | <strong>CPF:</strong> {usuario.cpf}</p>
          </Card.Body>
        </Card>
      )}

      <h4 className="mb-3 text-dark fw-bold">Histórico de Atividades</h4>

      {/* Abas de Navegação de Empréstimos */}
      <Tabs defaultActiveKey="ativos" className="mb-4 personalizado-tabs">
        
        {/* ABA: LIVROS QUE ESTÃO COM ELE */}
        <Tab eventKey="ativos" title={`Empréstimos Ativos (${ativos.length})`}>
          {ativos.length === 0 ? (
            <p className="text-muted py-3 text-center border rounded bg-white">Nenhum livro pendente de entrega.</p>
          ) : (
            <ListGroup className="shadow-sm rounded">
              {ativos.map((e) => (
                <ListGroup.Item key={e.id_emprestimo} className="d-flex justify-content-between align-items-center p-3">
                  <div className="d-flex flex-column">
                    <h6 className="mb-1 fw-bold text-dark">{e.titulo}</h6>
                    <small className="text-muted">
                      Retirado em: {new Date(e.data_emprestimo).toLocaleDateString()}
                    </small>
                  </div>
                  
                  <div className="d-flex align-items-center gap-3">
                    {/* Alerta de Status */}
                    <span className={e.status_calculado === "atrasado" ? "text-danger fw-bold" : "text-success fw-bold"}>
                      {e.status_calculado === "atrasado" ? "Atrasado (Gera Multa)" : "No Prazo"}
                    </span>
                    
                    {/* Botão de Recebimento rápido */}
                    <Button variant="success" size="sm" onClick={() => handleDevolverLivro(e.id_emprestimo)}>
                      Receber Entrega
                    </Button>
                  </div>
                </ListGroup.Item>
              ))}
            </ListGroup>
          )}
        </Tab>

        {/* ABA: LIVROS JÁ DEVOLVIDOS */}
        <Tab eventKey="historico" title={`Histórico Completo (${concluidos.length})`}>
          {concluidos.length === 0 ? (
            <p className="text-muted py-3 text-center border rounded bg-white">Nenhum registro anterior encontrado.</p>
          ) : (
            <ListGroup className="shadow-sm rounded">
              {concluidos.map((e) => (
                <ListGroup.Item key={e.id_emprestimo} className="d-flex justify-content-between align-items-center p-3 text-muted">
                  <div className="d-flex flex-column">
                    <h6 className="mb-1 fw-bold text-secondary">{e.titulo}</h6>
                    <small>
                      Retirada: {new Date(e.data_emprestimo).toLocaleDateString()} | Devolução: {new Date(e.data_devolucao).toLocaleDateString()}
                    </small>
                  </div>
                  <Badge bg="light" text="dark" className="border">Devolvido</Badge>
                </ListGroup.Item>
              ))}
            </ListGroup>
          )}
        </Tab>
      </Tabs>
    </Container>
  );
}