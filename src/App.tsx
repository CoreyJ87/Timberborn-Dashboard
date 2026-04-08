import { useState, useCallback } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Dashboard } from "./components/Dashboard";
import { AutomationFlow } from "./components/AutomationFlow";
import { useWebSocketConnection } from "./hooks/use-websocket";
import { WS_ENABLED } from "./hooks/use-api";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: WS_ENABLED ? Infinity : 1000,
    },
  },
});

function AppRouter() {
  useWebSocketConnection();

  const [page, setPage] = useState<"dashboard" | "automation">("dashboard");

  const goToAutomation = useCallback(() => setPage("automation"), []);
  const goToDashboard = useCallback(() => setPage("dashboard"), []);

  if (page === "automation") {
    return <AutomationFlow onBack={goToDashboard} />;
  }

  return <Dashboard onOpenAutomation={goToAutomation} />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppRouter />
    </QueryClientProvider>
  );
}

export default App;
