import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ProgressProvider } from "@/contexts/ProgressContext";
import BottomNav from "@/components/BottomNav";
import HomePage from "./pages/HomePage";
import MapPage from "./pages/MapPage";
import StoryDetailPage from "./pages/StoryDetailPage";
import ChatPage from "./pages/ChatPage";
import RoutesPage from "./pages/RoutesPage";
import StoriesPage from "./pages/StoriesPage";
import ProfilePage from "./pages/ProfilePage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <ProgressProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/map" element={<MapPage />} />
            <Route path="/story/:id" element={<StoryDetailPage />} />
            <Route path="/chat/:id" element={<ChatPage />} />
            <Route path="/routes" element={<RoutesPage />} />
            <Route path="/stories" element={<StoriesPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <BottomNav />
        </BrowserRouter>
      </ProgressProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
