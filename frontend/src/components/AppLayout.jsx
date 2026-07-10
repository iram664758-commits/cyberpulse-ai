import Sidebar from "./Sidebar";

function AppLayout({ children }) {
  return (
    <div className="flex bg-void min-h-screen grid-bg">
      <Sidebar />
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}

export default AppLayout;