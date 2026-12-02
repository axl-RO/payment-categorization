import { NavLink } from "react-router-dom";

import { LayoutDashboard, ArrowLeftRight, Tags, Wallet } from "lucide-react";

function Sidebar() {
  const navItems = [
    {
      name: "Dashboard",
      path: "/",
      icon: LayoutDashboard,
    },
    {
      name: "Transactions",
      path: "/transactions",
      icon: ArrowLeftRight,
    },
    {
      name: "Categories",
      path: "/categories",
      icon: Tags,
    },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <Wallet size={26} />

        <h2>unnamed</h2>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              <Icon size={20} />
              <soan>{item.name}</soan>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}

export default Sidebar;
