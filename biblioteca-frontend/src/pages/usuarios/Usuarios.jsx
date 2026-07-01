import { useState, useEffect } from "react";

import {
  Table,
  Button,
  Form,
  Container,
  Row,
  Col,
  Spinner,
  ListGroup,
} from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

function formatarCPF(cpf) {
  if (!cpf) return "";
  const nums = cpf.replace(/\D/g, "");
  if (nums.length !== 11) return cpf;
  return nums.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
}

function formatarTelefone(tel) {
  if (!tel) return "";
  const nums = tel.replace(/\D/g, "");
  if (nums.length === 11) {
    return nums.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3");
  } else if (nums.length === 10) {
    return nums.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3");
  }
  return tel;
}

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const delay = setTimeout(() => {
      carregarUsuarios(busca);
    }, 400);

    return () => clearTimeout(delay);
  }, [busca]);

  const carregarUsuarios = async (nome = "") => {
    try {
      setCarregando(true);
      const res = await api.get("/usuarios", {
        params: { nome },
      });
      setUsuarios(res.data);
    } catch (err) {
      console.error("Erro ao carregar usuários:", err);
    } finally {
      setCarregando(false);
    }
  };

  const handleBuscar = (e) => {
    setBusca(e.target.value);
  };

  const iniciarEdicao = (usuario) => {
    navigate(`/usuarios/cadastro/${usuario.id_usuario}`);
  };

  const excluirUsuario = async (id) => {
    if (confirm("Tem certeza que deseja excluir este usuário?")) {
      try {
        await api.delete(`/usuarios/${id}`);
        alert("Usuário excluído com sucesso!");
        carregarUsuarios();
      } catch (err) {
        alert("Erro ao excluir usuário.");
        console.error(err);
      }
    }
  };

  return (
    <Container className="mt-4 pb-5">
      <Row className="align-items-center mb-4">
        <Col>
          <h2 className="text-dark fw-bolder m-0">Gerenciamento de Usuários</h2>
        </Col>
      </Row>

      <Form className="mb-4">
        <Form.Control
          type="text"
          placeholder="Buscar usuário por nome..."
          value={busca}
          onChange={handleBuscar}
          className="shadow-sm py-2"
        />
      </Form>

      {carregando ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
        </div>
      ) : usuarios.length === 0 ? (
        <div className="text-center py-5 border rounded bg-light shadow-sm">
          <p className="text-muted fs-5 mb-0">Nenhum usuário encontrado...</p>
        </div>
      ) : (
        <ListGroup className="shadow-sm rounded">
          {usuarios.map((u) => (
            <ListGroup.Item
              key={u.id_usuario}
              className="d-flex justify-content-between align-items-center p-3 mb-2 border rounded bg-white"
              style={{ cursor: "pointer" }}
              onClick={() => navigate(`/usuarios/detalhes/${u.id_usuario}`)}
            >
              {/* Dados do usuário */}
              <div className="d-flex flex-column align-items-start gap-1">
                <div className="d-flex align-items-center gap-2 justify-content-start">
                  <h5 className="mb-0 text-dark fw-bold">{u.nome_completo}</h5>
                  <span className="badge bg-secondary text-uppercase small">
                    {u.tipo_usuario}
                  </span>
                </div>

                <div className="d-flex align-items-center gap-2 text-muted flex-wrap justify-content-start">
                  <small>
                    <strong>CPF:</strong> {formatarCPF(u.cpf)}
                  </small>
                  <span className="opacity-50">•</span>
                  <small>
                    <strong>E-mail:</strong> {u.email}
                  </small>
                </div>
              </div>

              <div
                className="d-flex align-items-center gap-2"
                onClick={(e) => e.stopPropagation()}
              >
                <Button
                  variant="warning"
                  size="sm"
                  onClick={() => iniciarEdicao(u)}
                >
                  Editar
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => excluirUsuario(u.id_usuario)}
                >
                  Excluir
                </Button>
              </div>
            </ListGroup.Item>
          ))}
        </ListGroup>
      )}
    </Container>
  );
}
