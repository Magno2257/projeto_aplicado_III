import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { Dropdown } from "react-bootstrap";
import "./index.css";

export default function MenuUsuario() {
  const navigate = useNavigate();

  const [usuario, setUsuario] = useState(() => {
    const dados = localStorage.getItem("user");
    return dados
      ? JSON.parse(dados)
      : {
          id_usuario: null,
          nome_completo: "Usuário",
          email: "usuario@teste.com",
        };
  });

  useEffect(() => {
    const dadosSalvos = localStorage.getItem("user");
    if (dadosSalvos) {
      setUsuario(JSON.parse(dadosSalvos));
    }
  }, []);

  const lidarComSair = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <Dropdown align="end">
      <Dropdown.Toggle
        as="button"
        className="avatar-perfil-posicionado border-0"
      ></Dropdown.Toggle>

      <Dropdown.Menu
        className="shadow border-0 mt-2 p-3"
        style={{ minWidth: "300px" }}
      >
        <div className="mb-3 pb-2 border-bottom">
          <h6 className="mb-1 text-dark fw-bold">{usuario.nome_completo}</h6>
          <small className="text-muted d-block text-truncate">
            {usuario.email}
          </small>
        </div>

        <Dropdown.Item
          onClick={() =>
            navigate(`/usuarios/perfil/${usuario.id_usuario || usuario.id}`)
          }
          className="py-2 rounded"
        >
          Meu Perfil
        </Dropdown.Item>

        <Dropdown.Divider />

        <Dropdown.Item
          onClick={lidarComSair}
          className="text-danger py-2 rounded fw-bold"
        >
          Sair da Conta
        </Dropdown.Item>
      </Dropdown.Menu>
    </Dropdown>
  );
}
