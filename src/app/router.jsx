import { createBrowserRouter } from "react-router-dom";
import Layout from "../components/Layout.jsx";
import ProtectedRoute from "../components/ProtectedRoute.jsx";
import Login from "../pages/Login.jsx";

// Cada página se carga bajo demanda: el primer pantallazo pesa menos.
const page = (loader) => async () => ({ Component: (await loader()).default });

export const router = createBrowserRouter([
    { path: "/login", element: <Login /> },
    {
        element: <ProtectedRoute />,
        children: [
            {
                element: <Layout />,
                children: [
                    { path: "/", lazy: page(() => import("../pages/Dashboard.jsx")) },
                    { path: "/movimientos", lazy: page(() => import("../pages/Movements.jsx")) },
                    { path: "/nuevo", lazy: page(() => import("../pages/NewMovement.jsx")) },
                    { path: "/planificar", lazy: page(() => import("../pages/Plan.jsx")) },
                    { path: "/analisis", lazy: page(() => import("../pages/Analysis.jsx")) },
                    { path: "/ajustes", lazy: page(() => import("../pages/Settings.jsx")) },
                ],
            },
        ],
    },
]);
