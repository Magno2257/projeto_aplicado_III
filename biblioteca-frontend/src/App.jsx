import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import Usuarios from "./pages/usuarios/Usuarios";
import UsuarioCadastro from "./pages/UsuarioCadastro/UsuarioCadastro";
import Inicio from "./pages/Inicio/Inicio";
import Emprestimos from "./pages/Emprestimo/Emprestimos";
import Login from "./pages/Login/Login";
import ProtectedRoute from "./components/ProtectedRoute";
import Sidebar from "./components/Sidebar/Sidebar";
import InfoLivros from "./pages/info-livro/infoLivros";
import MenuUsuario from "./components/Menu-usuario/MenuUsuario";
import CarrinhoProvider from "./components/context/CarrinhoContext";
import Carrinho from "./pages/Carrinho/Carrinho";
import MeuPerfil from "./pages/meu-perfil/meuPerfil";
import UsuarioDetalhes from "./pages/usuario-detalhes/UsuarioDetalhes";

function Layout({ children }) {
  const location = useLocation();
  const rotasSemSidebar = ["/", "/login", "/usuarios/cadastro"];
  const mostrarSidebar = !rotasSemSidebar.includes(location.pathname);

  return (
    <div className={mostrarSidebar ? "layout-container" : ""}>
      {mostrarSidebar && <Sidebar />}

      <div
        className={mostrarSidebar ? "conteudo-scroll position-relative" : ""}
      >
        {mostrarSidebar && (
          <div
            className="d-flex justify-content-end p-3 w-100 position-absolute end-0 top-0"
            style={{ zIndex: 1000 }}
          >
            <MenuUsuario />
          </div>
        )}

        {children}
      </div>
    </div>
  );
}

function App() {
  return (
    <CarrinhoProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/login" element={<Login />} />
            <Route path="/usuarios/cadastro" element={<UsuarioCadastro />} />
            <Route
              path="/usuarios"
              element={
                <ProtectedRoute>
                  <Usuarios />
                </ProtectedRoute>
              }
            />
            <Route
              path="/usuarios/cadastro/:id"
              element={
                <ProtectedRoute>
                  <UsuarioCadastro />
                </ProtectedRoute>
              }
            />
            <Route
              path="/inicio"
              element={
                <ProtectedRoute>
                  <Inicio />
                </ProtectedRoute>
              }
            />
            <Route
              path="/livro/:id/*"
              element={
                <ProtectedRoute>
                  <InfoLivros />
                </ProtectedRoute>
              }
            />
            <Route path="/usuarios/perfil/:id" element={<UsuarioDetalhes />} />
            <Route
              path="/carrinho"
              element={
                <ProtectedRoute>
                  <Carrinho />
                </ProtectedRoute>
              }
            />
            <Route
              path="/usuarios/detalhes/:id"
              element={
                <ProtectedRoute>
                  <UsuarioDetalhes />
                </ProtectedRoute>
              }
            />
            <Route
              path="/emprestimos"
              element={
                <ProtectedRoute>
                  <Emprestimos />
                </ProtectedRoute>
              }
            />
          </Routes>
        </Layout>
      </Router>
    </CarrinhoProvider>
  );
}

export default App;
