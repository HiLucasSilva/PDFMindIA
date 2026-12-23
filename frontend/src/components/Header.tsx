type ActiveView = "overview" | "documents" | "detail";

interface HeaderProps {
  activeView: ActiveView;
}

function Header({ activeView }: HeaderProps) {
  const currentPage =
    activeView === "overview"
      ? "Visão geral"
      : activeView === "documents"
        ? "Meus documentos"
        : "Detalhes do documento";

  return (
    <header className="header">
      <span>
        Workspace / {currentPage}
      </span>

      <div className="user-avatar">LS</div>
    </header>
  );
}

export default Header;
