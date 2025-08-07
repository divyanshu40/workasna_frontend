import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "bootstrap/dist/js/bootstrap.bundle.min";
import App from "./App";
import DisplayDashboardPageComponents from "./pages/Dashboard";
import TeamPageComponents from "./pages/Teams";
import DisplayProjectsPage from "./pages/Projects";
import ProjectDetailsPage from "./pages/ProjectDetails";
import TasksListPage from "./pages/Tasks";
import TaskDetailsPage from "./pages/TaskDetails";
import TeamDetailsPage from "./pages/TeamDetails";

const routerInstance = createBrowserRouter([
  {
    path: "/",
    element: <App/>
  },
  {
    path: "/Dashboard",
    element: <DisplayDashboardPageComponents/>
  },
  {
    path: "/Team",
    element: <TeamPageComponents/>
  },
  {
    path: "/Projects",
    element: <DisplayProjectsPage/>
  },
  {
    path: "/projectDetails/:id",
    element: <ProjectDetailsPage/>
  },
  {
    path: "/Tasks",
    element: <TasksListPage/>
  },
  {
    path: "/taskDetails/:id",
    element: <TaskDetailsPage/>
  },
  {
    path: "/teamDetails/:id",
    element: <TeamDetailsPage/>
  }
]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <RouterProvider router={routerInstance}/>
  </StrictMode>
)