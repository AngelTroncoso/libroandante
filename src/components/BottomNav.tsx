import { NavLink, useLocation } from "react-router-dom";
import { Map, BookOpen, Compass, User, Home } from "lucide-react";

const navItems = [
  { to: "/", icon: Home, label: "Inicio" },
  { to: "/map", icon: Map, label: "Mapa" },
  { to: "/routes", icon: Compass, label: "Rutas" },
  { to: "/stories", icon: BookOpen, label: "Historias" },
  { to: "/profile", icon: User, label: "Perfil" },
];

const BottomNav = () => {
  const location = useLocation();

  // Hide on story detail and chat pages
  if (location.pathname.startsWith("/story/") || location.pathname.startsWith("/chat/")) {
    return null;
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-[1100] border-t border-border bg-card/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-xl items-center justify-around py-2 pb-[env(safe-area-inset-bottom)]">
        {navItems.map(({ to, icon: Icon, label }) => {
          const isActive = location.pathname === to;
          return (
            <NavLink
              key={to}
              to={to}
              className={`flex min-w-14 flex-col items-center gap-1 rounded-md px-3 py-1.5 transition-colors ${isActive ? "bg-primary/10" : "hover:bg-secondary"}`}
            >
              <Icon
                className={`h-5 w-5 transition-colors ${
                  isActive ? "text-primary" : "text-muted-foreground"
                }`}
              />
              <span
                className={`text-[10px] font-medium ${
                  isActive ? "text-primary" : "text-muted-foreground"
                }`}
              >
                {label}
              </span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
