import "@/index.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import Landing from "@/pages/Landing";
import Intake from "@/pages/Intake";
import PlanResult from "@/pages/PlanResult";
import History from "@/pages/History";
import Header from "@/components/Header";

function App() {
  return (
    <div className="min-h-screen bg-background text-foreground font-body">
      <BrowserRouter>
        <Header />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/intake" element={<Intake />} />
          <Route path="/plan/:planId" element={<PlanResult />} />
          <Route path="/history" element={<History />} />
        </Routes>
        <Toaster theme="dark" richColors position="top-center" />
      </BrowserRouter>
    </div>
  );
}

export default App;
