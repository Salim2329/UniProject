import { Outlet } from "react-router-dom";
import { layoutClass } from "../styles.js";
import Navbar from "./Navbar.jsx";

export default function Layout() {
  return (
    <div className={layoutClass}>
      <Navbar />
      <main className="flex flex-1 flex-col">
        <Outlet />
      </main>
    </div>
  );
}