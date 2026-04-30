import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { WarningScreen } from "@/screens/WarningScreen";
import { InputScreen } from "@/screens/InputScreen";
import { LoadingScreen } from "@/screens/LoadingScreen";
import { RevealScreen } from "@/screens/RevealScreen";
import { FireBackground } from "@/components/FireBackground";
import { AudioMuteToggle } from "@/components/AudioMuteToggle";

const queryClient = new QueryClient();

export type AppPhase = "warning" | "input" | "loading" | "reveal";

function AppContent() {
  const [phase, setPhase] = useState<AppPhase>("warning");
  const [goalsData, setGoalsData] = useState<any>(null);
  const [prophecyData, setProphecyData] = useState<any>(null);

  const handleWarningAccept = () => setPhase("input");
  
  const handleProphecySubmit = (data: any) => {
    setGoalsData(data);
    setPhase("loading");
  };

  const handleProphecySuccess = (data: any) => {
    setProphecyData(data);
    setPhase("reveal");
  };

  const handleProphecyError = () => {
    setPhase("input"); // Go back to input on error
  };

  const handleRestart = () => {
    setPhase("input");
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-background text-foreground flex flex-col">
      <FireBackground intensify={phase === "reveal"} />
      
      <div className="relative z-10 flex-1 flex flex-col min-h-screen">
        {phase === "warning" && <WarningScreen onAccept={handleWarningAccept} />}
        {phase === "input" && <InputScreen onSubmit={handleProphecySubmit} initialData={goalsData} />}
        {phase === "loading" && <LoadingScreen goalsData={goalsData} onSuccess={handleProphecySuccess} onError={handleProphecyError} />}
        {phase === "reveal" && prophecyData && <RevealScreen data={prophecyData} onRestart={handleRestart} />}
      </div>

      <div className="fixed bottom-4 right-4 z-50">
        <AudioMuteToggle />
      </div>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppContent />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
