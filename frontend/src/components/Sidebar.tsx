type ActiveView = "overview" | "documents" | "detail";

interface SidebarProps {
  activeView: ActiveView;
  onNewDocument: () => void;
  onOpenOverview: () => void;
  onOpenHistory: () => void;
}

function Sidebar({
  activeView,
  onNewDocument,
  onOpenOverview,
  onOpenHistory,
}: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="logo">
        <img
          src="/logo-pdfmindia.jpg"
          alt="Logo PDFMindIA"
          className="logo-image"
        />

        <span>
          PDFMind<span className="highlight">IA</span>
        </span>
      </div>

      <button className="new-document" onClick={onNewDocument}>
        + Novo documento
      </button>

      <div className="sidebar-section">
        <span className="section-label">MENU</span>

        <button
          className={`menu-item ${activeView === "overview" ? "active" : ""}`}
          onClick={onOpenOverview}
        >
          <span>▦</span> Visão geral
        </button>

        <button
          className={`menu-item ${
            activeView === "documents" || activeView === "detail" ? "active" : ""
          }`}
          onClick={onOpenHistory}
        >
          <span>▤</span> Meus documentos
        </button>
      </div>

      <div className="sidebar-bottom">
        <span>PDFMindIA</span>
        <small>Assistente inteligente de documentos</small>
      </div>
    </aside>
  );
}

export default Sidebar;
