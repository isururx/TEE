import Header from "../common components/header.jsx";
import RoleSidebar from "../common components/sidebars/RoleSidebar.jsx";
import Footer from "../common components/footer.jsx";
import OverviewSummaryPanel from "../dashboards/OverviewSummaryPanel.jsx";

export default function StateAnalytics({ onNavigate }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Header />
      <div style={{ display: "flex", flex: 1, minWidth: 0 }}>
        <RoleSidebar activeItem="analytics" onNavigate={onNavigate} />
        <main className="p-card" style={{ flex: 1 }}>
          <OverviewSummaryPanel onNavigate={onNavigate} />
        </main>
      </div>
      <Footer />
    </div>
  );
}
