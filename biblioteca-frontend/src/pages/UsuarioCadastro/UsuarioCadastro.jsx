import { useState, useEffect } from "react";
import { Form, Button, Container } from "react-bootstrap";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";
import "../UsuarioCadastro/index.css";

export default function UsuarioCadastro() {
  const [formData, setFormData] = useState({
    nome_completo: "",
    cpf: "",
    telefone: "",
    email: "",
    endereco: "",
    tipo_usuario: "aluno",
    senha: "",
  });

  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    if (id) {
      api
        .get(`/usuarios/${id}`)
        .then((res) => setFormData(res.data))
        .catch((err) => console.error("Erro ao carregar usuário:", err));
    }
  }, [id]);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

    if (e.target.name === "cpf") setCpfError("");
    if (e.target.name === "email") setEmailError("");
  };

  const validarCPF = (cpf) => {
    if (cpf === null || cpf === undefined) return false;
    cpf = String(cpf).replace(/\D/g, "");
    if (cpf.length !== 11) return false;
    if (/^(\d)\1{10}$/.test(cpf)) return false;

    let soma = 0;
    for (let i = 0; i < 9; i++) {
      soma += Number(cpf[i]) * (10 - i);
    }
    let resto = 11 - (soma % 11);
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== Number(cpf[9])) return false;

    soma = 0;
    for (let i = 0; i < 10; i++) {
      soma += Number(cpf[i]) * (11 - i);
    }
    resto = 11 - (soma % 11);
    if (resto === 10 || resto === 11) resto = 0;
    return resto === Number(cpf[10]);
  };

  const [cpfError, setCpfError] = useState("");
  const [emailError, setEmailError] = useState("");

  const validarEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    let hasError = false;
    if (!validarCPF(formData.cpf)) {
      setCpfError("CPF inválido. Verifique os dígitos e a formatação.");
      hasError = true;
    }
    if (!validarEmail(formData.email)) {
      setEmailError("E-mail inválido");
      hasError = true;
    }

    if (!id) {
      if (!formData.senha || formData.senha.length < 6) {
        alert("Senha é obrigatória e deve ter ao menos 6 caracteres");
        return;
      }
    }
    if (hasError) return;

    try {
      if (id) {
        const payload = { ...formData };
        if (!payload.senha) delete payload.senha;
        await api.put(`/usuarios/${id}`, payload);
        alert("Usuário atualizado com sucesso!");
        navigate("/inicio");
      } else {
        const res = await api.post("/usuarios", formData);
        alert("Usuário cadastrado com sucesso!");
        if (res.data && res.data.token) {
          localStorage.setItem("token", res.data.token);
        }

        navigate("/inicio");
      }
    } catch (err) {
      alert("Erro ao salvar usuário");
      console.error(err);
    }
  };

  return (
    <div className="imagem-fundo d-flex flex-column align-items-center justify-content-center">
      <Container className="container">
        <div className="meio  mx-auto">
          <h2 className="subtitulo">
            {id ? "Editar Usuário" : "Cadastrar Novo Usuário"}
          </h2>

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Nome completo</Form.Label>
              <Form.Control
                type="text"
                name="nome_completo"
                value={formData.nome_completo}
                onChange={handleChange}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>CPF</Form.Label>
              <Form.Control
                type="text"
                name="cpf"
                value={formData.cpf}
                onChange={handleChange}
                isInvalid={!!cpfError}
                placeholder="Digite somente números ou formatado (ex: 000.000.000-00)"
                required
              />
              <Form.Control.Feedback type="invalid">
                {cpfError}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Telefone</Form.Label>
              <Form.Control
                type="text"
                name="telefone"
                value={formData.telefone}
                onChange={handleChange}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>E-mail</Form.Label>
              <Form.Control
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                isInvalid={!!emailError}
                required
              />
              <Form.Control.Feedback type="invalid">
                {emailError}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Senha</Form.Label>
              <Form.Control
                type="password"
                name="senha"
                value={formData.senha}
                onChange={handleChange}
                placeholder={
                  id ? "Deixe em branco para manter a senha atual" : ""
                }
                minLength={6}
                required={!id}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Endereço</Form.Label>
              <Form.Control
                type="text"
                name="endereco"
                value={formData.endereco}
                onChange={handleChange}
              />
            </Form.Group>

            <Form.Group className="mb-4">
              <Form.Label>Tipo de Usuário</Form.Label>
              <Form.Select
                name="tipo_usuario"
                value={formData.tipo_usuario}
                onChange={handleChange}
              >
                <option value="aluno">Aluno</option>
                <option value="professor">Professor</option>
                <option value="técnico">Técnico</option>
                <option value="admin">Administrador</option>
              </Form.Select>
            </Form.Group>
            <div className="d-flex flex-row justify-content-around">
              <Button
                className="cancelar text-white border-0"
                onClick={() => navigate("/Login")}
              >
                Cancelar
              </Button>
              <Button className="confirmar border-0" type="submit">
                {id ? "Salvar Alterações" : "Cadastrar"}
              </Button>
            </div>
          </Form>
        </div>
      </Container>
    </div>
  );
}
