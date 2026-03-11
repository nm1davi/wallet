import { createBrowserRouter } from "react-router-dom";
import Layout from "../components/Layout.jsx";
import Dashboard from "../pages/Dashboard.jsx";
import Movements from "../pages/Movements.jsx";
import NewMovement from "../pages/NewMovement.jsx";
import Settings from "../pages/Settings.jsx";
import Login from "../pages/Login.jsx";
import ProtectedRoute from "../components/ProtectedRoute.jsx";

export const router = createBrowserRouter([
    { path: "/login", element: <Login /> },
    {
        element: <ProtectedRoute />,
        children: [
            {
                element: <Layout />,
                children: [
                    { path: "/", element: <Dashboard /> },
                    { path: "/movimientos", element: <Movements /> },
                    { path: "/nuevo", element: <NewMovement /> },
                    { path: "/ajustes", element: <Settings /> },
                ],
            },
        ],
    },
]);