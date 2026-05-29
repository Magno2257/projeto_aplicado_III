import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import Usuarios from "./pages/Usuarios";
import UsuarioCadastro from "./pages/UsuarioCadastro/UsuarioCadastro";
import Inicio from "./pages/Inicio/Inicio";
import LivroCadastro from "./pages/LivroCadastro";
import Emprestimos from "./pages/Emprestimos";
import EmprestimoCadastro from "./pages/EmprestimoCadastro";
import Login from "./pages/Login/Login";
import Relatorios from "./pages/Relatorios";
import Multas from "./pages/Multas";
import ProtectedRoute from "./components/ProtectedRoute";
import Sidebar from "./components/Sidebar/Sidebar";
import InfoLivros from "./pages/info-livro/infoLivros";

function Layout({ children }) {
  const location = useLocation();

  const rotasSemSidebar = ["/", "/Login", "/usuarios/cadastro"];

  const mostrarSidebar = !rotasSemSidebar.includes(location.pathname);

  return (
    <div className={mostrarSidebar ? "layout-container" : ""}>
      {mostrarSidebar && <Sidebar />}
      <div className={mostrarSidebar ? "conteudo-scroll" : ""}>{children}</div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          {/* Rotas públicas */}
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/usuarios/cadastro" element={<UsuarioCadastro />} />

          {/* Rotas protegidas - requerem login */}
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
          <Route
            path="/livros/cadastro"
            element={
              <ProtectedRoute>
                <LivroCadastro />
              </ProtectedRoute>
            }
          />
          <Route
            path="/livros/cadastro/:id"
            element={
              <ProtectedRoute>
                <LivroCadastro />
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
          <Route
            path="/emprestimos/cadastro"
            element={
              <ProtectedRoute>
                <EmprestimoCadastro />
              </ProtectedRoute>
            }
          />
          <Route
            path="/relatorios"
            element={
              <ProtectedRoute>
                <Relatorios />
              </ProtectedRoute>
            }
          />
          <Route
            path="/multas"
            element={
              <ProtectedRoute>
                <Multas />
              </ProtectedRoute>
            }
          />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
