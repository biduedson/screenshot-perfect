import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  LayoutDashboard,
  Gauge,
  SlidersHorizontal,
  CalendarDays,
  FileCheck2,
  ChartNoAxesCombined,
  Settings2,
  BookOpen,
  Search,
  Bell,
  ChevronDown,
  ChevronRight,
  Menu,
  LogOut,
  Activity,
  ArrowUpRight,
  Moon,
  Sun,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandMark } from "@/components/layout/brand-mark";
import { useWorkspace } from "@/features/calibration/context";
import { supabase } from "@/integrations/supabase/client";
const navigation = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/instrumentos", label: "Instrumentos", icon: Gauge },
  { to: "/calibracoes", label: "Calibrações", icon: SlidersHorizontal },
  { to: "/planejamento", label: "Planejamento", icon: CalendarDays },
  { to: "/certificados", label: "Certificados", icon: FileCheck2 },
  { to: "/relatorios", label: "Relatórios e histórico", icon: ChartNoAxesCombined },
] as const;
export function WorkspaceShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const { user, profile, demo, loading, error, instruments } = useWorkspace();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [isDark, setIsDark] = useState(false);
  const navigate = useNavigate();
  const qc = useQueryClient();
  useEffect(() => {
    const dark = window.localStorage.getItem("theme") === "dark";
    document.documentElement.classList.toggle("dark", dark);
    setIsDark(dark);
  }, []);
  const current =
    navigation.find((n) => n.to === pathname)?.label ??
    (pathname === "/perfil"
      ? "Meu perfil"
      : pathname === "/manual"
        ? "Manual técnico"
        : pathname === "/auth"
          ? "Acesso à conta"
          : "Calibração");
  const name = profile?.display_name || user?.email?.split("@")[0] || "Visitante";
  const initials = name
    .split(" ")
    .map((x) => x[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/", replace: true });
  }
  function toggleTheme() {
    const nextIsDark = !isDark;
    document.documentElement.classList.toggle("dark", nextIsDark);
    window.localStorage.setItem("theme", nextIsDark ? "dark" : "light");
    setIsDark(nextIsDark);
  }
  return (
    <div className="workspace">
      {open && <div className="menu-backdrop" onClick={() => setOpen(false)} aria-hidden="true" />}
      <aside className={`sidebar ${open ? "is-open" : ""}`}>
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <BrandMark />
          <div className="brand-name">
            INSTRUMETRIA
            <span>
              PRO <b className="version">4.0</b>
            </span>
          </div>
        </Link>
        <div className="nav-caption">GESTÃO DE CALIBRAÇÃO</div>
        <nav>
          {navigation.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className={`nav-item ${pathname === n.to ? "active" : ""}`}
              onClick={() => setOpen(false)}
            >
              <n.icon />
              {n.label}
              {n.to === "/instrumentos" && <span className="nav-count">{instruments.length}</span>}
            </Link>
          ))}
        </nav>
        <div className="nav-caption">PREFERÊNCIAS</div>
        <Link
          to="/perfil"
          className={`nav-item ${pathname === "/perfil" ? "active" : ""}`}
          onClick={() => setOpen(false)}
        >
          <Settings2 />
          Meu perfil
        </Link>
        <Link
          to="/manual"
          className={`nav-item ${pathname === "/manual" ? "active" : ""}`}
          onClick={() => setOpen(false)}
        >
          <BookOpen />
          Manual técnico
          <ArrowUpRight className="ml-auto" size={13} />
        </Link>
        <div className="sidebar-bottom">
          <div className="sidebar-notice">
            <strong>
              <span className="online-dot" />
              {demo ? "Ambiente de demonstração" : "Ambiente de trabalho"}
            </strong>
            {demo
              ? "Dados ilustrativos · versão 4.0"
              : profile?.company || "Instrumentação industrial"}
          </div>
          <div className="sidebar-foot">TECNOLOGIA · PRECISÃO · GESTÃO</div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <Button
              className="mobile-menu"
              variant="ghost"
              size="icon"
              aria-label="Abrir menu"
              onClick={() => setOpen(!open)}
            >
              <Menu />
            </Button>
            <span>Workspace</span>
            <ChevronRight size={12} />
            <strong>{current}</strong>
          </div>
          <div className="topbar-tools">
            <form
              className="search-global"
              onSubmit={(e) => {
                e.preventDefault();
                void navigate({ to: "/instrumentos", search: { q: search } });
              }}
            >
              <Search />
              <input
                aria-label="Buscar instrumento"
                placeholder="Buscar instrumento ou TAG..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </form>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Mudar para tema ${isDark ? "claro" : "escuro"}`}
              title={`Mudar para tema ${isDark ? "claro" : "escuro"}`}
              aria-pressed={isDark}
              onClick={toggleTheme}
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Ver alertas"
              title="Alertas de calibração"
              asChild
            >
              <Link to="/planejamento">
                <Bell size={18} />
              </Link>
            </Button>
            <div className="topbar-separator" />
            <Button variant="ghost" className="account-button" asChild>
              <Link to={user ? "/perfil" : "/auth"}>
                <div className="avatar">{initials}</div>
                <div>
                  <div className="account-name">{name}</div>
                  <div className="account-role">
                    {demo ? "Modo demonstração" : profile?.job_title || "Minha conta"}
                  </div>
                </div>
                <ChevronDown size={13} />
              </Link>
            </Button>
            {user && (
              <Button
                variant="ghost"
                size="icon"
                aria-label="Sair da conta"
                title="Sair da conta"
                onClick={() => void signOut()}
              >
                <LogOut />
              </Button>
            )}
          </div>
        </header>
        <main className="content">
          {demo && pathname !== "/auth" && (
            <div className="demo-strip">
              <span>
                <Activity size={11} className="inline mr-1" /> Ambiente de demonstração · dados
                fictícios
              </span>
              <Link to="/auth">
                <strong>
                  Acessar meu workspace <ChevronRight size={10} className="inline" />
                </strong>
              </Link>
            </div>
          )}
          {error ? (
            <div className="empty-state">
              <h2>Não foi possível carregar seus registros</h2>
              <p>{error}</p>
              <Button onClick={() => void qc.invalidateQueries({ queryKey: ["workspace"] })}>
                Tentar novamente
              </Button>
            </div>
          ) : loading ? (
            <div className="empty-state">Carregando workspace...</div>
          ) : (
            children
          )}
          <footer className="footer">
            <span>© 2026 INSTRUMETRIA PRO · Tecnologia, Precisão e Gestão.</span>
            <span>
              <span className="online-dot" /> {demo ? "Demonstração" : "Lovable Cloud"}{" "}
              <span className="mx-2">|</span> Versão 4.0
            </span>
          </footer>
        </main>
      </div>
    </div>
  );
}
