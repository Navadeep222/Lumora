import { Outlet } from "react-router-dom";
import { useEffect } from "react";
import Navbar from "./Navbar";

export default function LandingLayout() {
  useEffect(() => {
    document.documentElement.classList.add("dark");
    document.documentElement.style.colorScheme = "dark";
  }, []);

  return (
    <div className="min-h-screen bg-[#050507] text-white antialiased">
      <Navbar />

      <main className="relative z-10 mx-auto w-full max-w-6xl px-4 pt-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}
