import { RouterProvider, createRouter } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { SWRConfig } from "swr";
import { fetcher } from "./api/client";
import "./index.css";
import { MotionConfigProvider } from "./lib/motion/MotionConfigProvider";
import { MusicProvider } from "./lib/sound/MusicProvider";
import { SoundProvider } from "./lib/sound/SoundProvider";
import { routeTree } from "./routeTree.gen";

const router = createRouter({ routeTree });

// Register the router instance for full type-safety across the app.
declare module "@tanstack/react-router" {
    interface Register {
        router: typeof router;
    }
}

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <SWRConfig value={{ fetcher }}>
            <SoundProvider>
                <MusicProvider>
                    <MotionConfigProvider>
                        <RouterProvider router={router} />
                    </MotionConfigProvider>
                </MusicProvider>
            </SoundProvider>
        </SWRConfig>
    </StrictMode>,
);

if (import.meta.env.VITE_ENV !== "development") {
    if ("serviceWorker" in navigator) {
        console.log("Registering service worker");
        navigator.serviceWorker.register("/service-worker.js");
    }
}
