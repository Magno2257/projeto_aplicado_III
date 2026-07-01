import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import CarrinhoIcone from "../CarrinhoIcone";
import "./index.css";

export default function Sidebar() {
  const [usuario, setUsuario] = useState(() => {
    const dadosSalvos = localStorage.getItem("user");
    return dadosSalvos ? JSON.parse(dadosSalvos) : null;
  });

  useEffect(() => {
    const dadosSalvos = localStorage.getItem("user");
    if (dadosSalvos) {
      setUsuario(JSON.parse(dadosSalvos));
    }
  }, []);
  console.log("CONTEÚDO DO USUÁRIO NA SIDEBAR:", usuario);
  console.log("TIPO ENCONTRADO:", usuario?.tipo_usuario);

  const isAdmin =
    usuario?.tipo_usuario === "admin" || usuario?.email === "joao@admin.com";

  return (
    <nav className="sidebar m-0 vh-100 flex-column align-items-start">
      <div className="container d-flex flex-column mt-4">
        <Link
          className="navbar-brand mx-auto fw-bold text-white fs-4 pb-4"
          to="/inicio"
        >
          Biblioteca + Facil
        </Link>
        <span className="text-white ms-4 fs-5">
          {isAdmin ? "Painel Admin" : "Descubra seu Livro"}
        </span>

        <div id="navbarNav">
          <ul className="navbar-nav">
            <li className="nav-item ms-4">
              <Link
                className="nav-link text-white mt-2 animacao hover-border"
                to="/inicio#inicio"
              >
                <img src="/casa.png" alt="Início" className="icone me-3" />
                <span>Início</span>
              </Link>
            </li>
            <li className="nav-item ms-4">
              <Link
                to="/inicio#meu-acervo"
                className="nav-link text-white animacao hover-border mt-2"
              >
                <img src="/livro.png" alt="Acervo" className="icone me-3" />
                <span>Acervo</span>
              </Link>
            </li>

            {isAdmin ? (
              <>
                <span className="text-white ms-4 mt-4 mb-2 fs-5 d-block">
                  Administração
                </span>
                <li className="nav-item ms-4">
                  <Link
                    className="nav-link text-white animacao hover-border mt-2 d-flex align-items-center"
                    to="/usuarios"
                  >
                    <img
                      src="/usuario.png"
                      alt="Usuários"
                      className="icone me-3"
                      style={{ width: "24px", display: "block" }}
                    />
                    <span
                      className="text-white"
                      style={{ whiteSpace: "nowrap" }}
                    >
                      Gerenciar Usuários
                    </span>
                  </Link>
                </li>
              </>
            ) : (
              <>
                <span className="text-white ms-4 mt-4 mb-2 fs-5">
                  Seu Acervo
                </span>
                <li className="nav-item ms-4">
                  <Link
                    className="nav-link text-white animacao hover-border mt-2"
                    to="/emprestimos"
                  >
                    <img
                      src="/historia.png"
                      alt="Meus Livros"
                      className="icone me-3"
                    />
                    <span>Meus Livros</span>
                  </Link>
                </li>
                <li className="nav-item ms-4 mt-2">
                  <CarrinhoIcone />
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}
