import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient.ts";
import "@fontsource/atkinson-hyperlegible-next/400.css";
import "@fontsource/atkinson-hyperlegible-next/600.css";
import "@fontsource/atkinson-hyperlegible-next/700.css";
import "@fontsource/atkinson-hyperlegible-mono/600.css";
import "./index.css";
import "./styles/theme.css";
import App from "./App.tsx";
import { AccessibilityProvider } from "./contexts/accessibility/AccessibilityContext.tsx";
import { AuthProvider } from "./contexts/auth/AuthContext.tsx";
import { RecordingProvider } from "./contexts/recording/RecordingContext.tsx";
import { RealtimeProvider } from "./contexts/realtime/RealtimeContext.tsx";
import { ToastProvider } from "./contexts/toast/ToastProvider.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <AccessibilityProvider>
          <AuthProvider>
            <ToastProvider>
              <RealtimeProvider>
                <RecordingProvider>
                  <App />
                </RecordingProvider>
              </RealtimeProvider>
            </ToastProvider>
          </AuthProvider>
        </AccessibilityProvider>
      </QueryClientProvider>
    </BrowserRouter>
  </StrictMode>,
);
