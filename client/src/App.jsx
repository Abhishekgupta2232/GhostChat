import React, { useEffect, useState } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import InstallAppBanner from "./components/InstallAppBanner";
import Home from "./pages/Home";
import LegalPages from "./pages/LegalPages";
import SeoLandingPage from "./pages/SeoLandingPage";
import { socket } from "./utils/socket";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

export default function App() {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("ghostchat_theme") || "midnight";
  });
  const [onlineCount, setOnlineCount] = useState(1);
  const [isChatActive, setIsChatActive] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("ghostchat_theme", theme);
  }, [theme]);

  useEffect(() => {
    const handleOnlineCount = (count) => {
      setOnlineCount(Math.max(1, Number(count) || 1));
    };

    socket.on("online_count", handleOnlineCount);
    return () => {
      socket.off("online_count", handleOnlineCount);
    };
  }, []);

  return (
    <div
      className={`${
        isChatActive ? "h-[100dvh] overflow-hidden" : "min-h-screen"
      } flex flex-col bg-bgPrimary text-textMain relative selection:bg-accentPrimary/30`}
    >
      <ScrollToTop />

      {/* Ambient Background Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
        <div
          className="absolute -top-32 left-1/4 w-96 h-96 rounded-full blur-[130px] opacity-20"
          style={{ background: "var(--accent-primary)" }}
        />
        <div
          className="absolute bottom-0 right-1/4 w-96 h-96 rounded-full blur-[130px] opacity-15"
          style={{ background: "var(--accent-secondary)" }}
        />
      </div>

      <Navbar theme={theme} setTheme={setTheme} onlineCount={onlineCount} />

      <InstallAppBanner isChatActive={isChatActive} />

      <main
        className={`flex-1 w-full max-w-5xl mx-auto flex flex-col ${
          isChatActive
            ? "px-2 py-2 sm:px-4 sm:py-3 overflow-hidden"
            : "px-4 py-6"
        }`}
      >
        <Routes>
          <Route
            path="/"
            element={
              <Home
                onlineCount={onlineCount}
                onChatStateChange={setIsChatActive}
              />
            }
          />
          <Route
            path="/omegle-alternative"
            element={<SeoLandingPage slug="omegle-alternative" />}
          />
          <Route
            path="/anonymous-chat-without-login"
            element={<SeoLandingPage slug="anonymous-chat-without-login" />}
          />
          <Route
            path="/random-chat"
            element={<SeoLandingPage slug="random-chat" />}
          />
          <Route
            path="/chat-with-strangers"
            element={<SeoLandingPage slug="chat-with-strangers" />}
          />
          <Route
            path="/private-chat-room"
            element={<SeoLandingPage slug="private-chat-room" />}
          />
          <Route
            path="/vanish-mode-chat"
            element={<SeoLandingPage slug="vanish-mode-chat" />}
          />
          <Route path="/video" element={<LegalPages type="video" />} />
          <Route path="/privacy" element={<LegalPages type="privacy" />} />
          <Route path="/terms" element={<LegalPages type="terms" />} />
          <Route path="/guidelines" element={<LegalPages type="guidelines" />} />
          <Route path="/about" element={<LegalPages type="about" />} />
          <Route
            path="*"
            element={<SeoLandingPage slug="omegle-alternative" />}
          />
        </Routes>
      </main>

      {!isChatActive && <Footer />}
    </div>
  );
}