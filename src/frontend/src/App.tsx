import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { Layout } from "./components/Layout";
import { ThemeProvider } from "./hooks/useTheme";
import AdminDashboard from "./pages/AdminDashboard";
import AdminLoginPage from "./pages/AdminLoginPage";
import BrowsePage from "./pages/BrowsePage";
import HomePage from "./pages/HomePage";
import MovieDetailPage from "./pages/MovieDetailPage";
import MovieFormPage from "./pages/MovieFormPage";
import PricingPage from "./pages/PricingPage";

// Root layout route
const rootRoute = createRootRoute({
  component: () => (
    <ThemeProvider>
      <Layout>
        <Outlet />
      </Layout>
    </ThemeProvider>
  ),
});

// Page routes
const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});
const browseRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/browse",
  component: BrowsePage,
});
const movieDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/movie/$slug",
  component: MovieDetailPage,
});
const adminLoginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/login",
  component: AdminLoginPage,
});
const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: AdminDashboard,
});
const adminNewMovieRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/movies/new",
  component: MovieFormPage,
});
const adminEditMovieRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/movies/$id/edit",
  component: MovieFormPage,
});
const pricingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/pricing",
  component: PricingPage,
});

const routeTree = rootRoute.addChildren([
  homeRoute,
  browseRoute,
  movieDetailRoute,
  adminLoginRoute,
  adminRoute,
  adminNewMovieRoute,
  adminEditMovieRoute,
  pricingRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
