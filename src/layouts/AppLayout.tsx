import { NavLink, Outlet } from "react-router-dom";
import { LayoutDashboard, Receipt, TrendingDown, Tags } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const nav = [
  { to: "/", label: "Início", icon: LayoutDashboard },
  { to: "/receitas", label: "Receitas", icon: Receipt },
  { to: "/despesas", label: "Despesas", icon: TrendingDown },
  { to: "/categorias", label: "Categorias", icon: Tags },
];

export function AppLayout() {
  const { signOut, user } = useAuth();

  return (
    <div className="app-shell">
      <main className="app-main">
        <Outlet />
      </main>
      <nav className="bottom-nav" aria-label="Principal">
        {nav.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              isActive ? "bottom-nav-item active" : "bottom-nav-item"
            }
          >
            <Icon size={20} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <footer className="app-footer">
        <span className="muted small">{user?.email}</span>
        <button type="button" className="link-btn" onClick={() => void signOut()}>
          Sair
        </button>
      </footer>
    </div>
  );
}
