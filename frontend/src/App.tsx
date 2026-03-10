import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Create from "./pages/Create";
import Customize from "./pages/Customize";
import Reference from "./pages/Reference";
import Processing from "./pages/Processing";
import Result from "./pages/Result";
import Dashboard from "./pages/Dashboard";
import Pricing from "./pages/Pricing";
import SignUp from "./pages/SignUp";
import NotFound from "./pages/NotFound";
import UploadTest from "./pages/UploadTest";
import ImageGenTest from "./pages/ImageGenTest";
import GenerateVideo from "./pages/GenerateVideo";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/create" element={<Create />} />
          <Route path="/customize" element={<Customize />} />
          <Route path="/reference" element={<Reference />} />
          <Route path="/processing" element={<Processing />} />
          <Route path="/result" element={<Result />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/upload-test" element={<UploadTest />} />
          <Route path="/image-gen-test" element={<ImageGenTest />} />
          <Route path="/generate-video" element={<GenerateVideo />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
