import { Outlet } from "react-router-dom";

export default function WorkSpaceLayout() {
  return (
    <div
      className="
        h-screen
        overflow-hidden
        bg-[#050507]
        text-white
        antialiased
        px-6
        pt-10
        pb-4
      "
    >
      <main
        className="
          mx-auto
          h-full
          min-h-0
          w-full
          max-w-7xl
        "
      >
        <Outlet />
      </main>
    </div>
  );
}