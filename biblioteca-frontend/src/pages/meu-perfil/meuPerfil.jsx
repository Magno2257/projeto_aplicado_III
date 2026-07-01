import { useState, useEffect } from "react";
import { Container, Card, Button, Form } from "react-bootstrap";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../services/api";

export default function MeuPerfil() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);
  const [editando, setEditando] = useState(false);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    console.log("ID capturado da URL:", id);

    if (id && id !== "undefined") {
      api
        .get(`/usuarios/${id}`)
        .then((res) => {
          setUsuario(res.data);
          setFormData(res.data);
        })
        .catch((err) => {
          console.error("Erro na requisição:", err);
        });
    }
  }, [id]);

  if (!usuario) {
    return <p className="text-center mt-5">Carregando dados do perfil...</p>;
  }

  const lidarComSalvar = async () => {
    try {
      await api.put(`/usuarios/${id}`, formData);

      const dadosAntigos = localStorage.getItem("user");
      const usuarioAtual = dadosAntigos ? JSON.parse(dadosAntigos) : {};

      const usuarioAtualizado = {
        ...usuarioAtual,
        nome_completo: formData.nome_completo,
        email: formData.email,
      };

      localStorage.setItem("user", JSON.stringify(usuarioAtualizado));

      setUsuario(formData);
      setEditando(false);
      alert("Perfil updated com sucesso!");

      window.location.reload();
    } catch (err) {
      console.error("Erro ao atualizar:", err);
    }
  };

  return (
    <Container className="mt-5">
      <Card className="shadow p-4 mx-auto" style={{ maxWidth: "600px" }}>
        <Card.Body>
          <h2 className="mb-4 text-center">Meu Perfil</h2>

          <div className="mb-3">
            <strong>Nome Completo:</strong>
            {editando ? (
              <Form.Control
                type="text"
                name="nome_completo"
                value={formData.nome_completo || ""}
                onChange={(e) =>
                  setFormData({ ...formData, nome_completo: e.target.value })
                }
              />
            ) : (
              <p className="border-bottom pb-2">{usuario.nome_completo}</p>
            )}
          </div>

          <div className="mb-3">
            <strong>E-mail:</strong>
            {editando ? (
              <Form.Control
                type="email"
                name="email"
                value={formData.email || ""}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
              />
            ) : (
              <p className="border-bottom pb-2">{usuario.email}</p>
            )}
          </div>

          <div className="mb-3">
            <strong>CPF:</strong>
            <p className="border-bottom pb-2 text-muted">
              {usuario.cpf} (Não alterável)
            </p>
          </div>

          <div className="d-flex justify-content-between mt-4">
            {!editando && (
              <Button variant="secondary" onClick={() => navigate("/inicio")}>
                Voltar para o Início
              </Button>
            )}

            {editando ? (
              <div className="d-flex w-100 justify-content-end">
                <Button
                  variant="danger"
                  className="me-2"
                  onClick={() => {
                    setFormData(usuario);
                    setEditando(false);
                  }}
                >
                  Cancelar
                </Button>

                <Button variant="success" onClick={lidarComSalvar}>
                  Salvar Alterações
                </Button>
              </div>
            ) : (
              <Button variant="warning" onClick={() => setEditando(true)}>
                Editar Perfil
              </Button>
            )}
          </div>
        </Card.Body>
      </Card>
    </Container>
  );
}
