import { Link } from "react-router-dom";
import { NavHashLink } from "react-router-hash-link";
import "./index.css";

export default function Sidebar() {

  return (
    <nav className="sidebar m-0 vh-100 flex-column align-items-start">
      <div className="container d-flex flex-column mt-4">
        <Link
          className="navbar-brand mx-auto fw-bold text-white fs-4 pb-4"
          to="Inicio"
        >
          Biblioteca + Facil
        </Link>
        <span className="text-white ms-4 fs-5">Descrubra seu Livro</span>
        <div className=" justify-content-end" id="navbarNav">
          <ul className="navbar-nav">
            <li className="nav-item ms-4">
              <Link
                className="nav-link text-white mt-2 animacao hover-border"
                to="/inicio"
              >
                <img src="/casa.png" alt="Início" className="icone me-3" />
                <span>Início</span>
              </Link>
            </li>
            <li className="nav-item ms-4">
              <Link
                to="/inicio#meu-acervo"
                className={`nav-link text-white animacao hover-border mt-2`}
              >
                <img src="/livro.png" alt="Acervo" className="icone me-3" />
                <span>Acervo</span>
              </Link>
            </li>
            <span className="text-white ms-4 mt-4 mb-2 fs-5">Seu Acervo</span>
            <li className="nav-item ms-4">
              <Link
                className="nav-link text-white animacao hover-border mt-2"
                to="/anotacões"
              >
                <img
                  src="/editor-de-texto.png"
                  alt="Minha Anotação"
                  className="icone me-3"
                />
                <span>Minha Anotação</span>
              </Link>
            </li>
            <li className="nav-item ms-4">
              <Link
                className="nav-link text-white animacao hover-border mt-2"
                to="/listas"
              >
                <img
                  src="/contorno-em-forma-de-coracao.png"
                  alt="Minha Lista"
                  className="icone me-3"
                />
                <span>Minha Lista</span>
              </Link>
            </li>
            <li className="nav-item ms-4">
              <Link
                className="nav-link text-white animacao hover-border mt-2"
                to="/continuar"
              >
                <img
                  src="/lendo-um-livro.png"
                  alt="Continuar Lendo"
                  className="icone me-3"
                />
                <span>Continuar Lendo</span>
              </Link>
            </li>
            <li className="nav-item ms-4">
              <Link
                className="nav-link text-white animacao hover-border mt-2"
                to="/historico"
              >
                <img
                  src="/historia.png"
                  alt="Livros Lindos"
                  className="icone me-3"
                />
                <span>Livros Lindos</span>
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}
