import AdminPage from "@/pages/Admin";
import BrowsePage from "@/pages/Browse";
import DashboardPage from "@/pages/Dashboard";
import HomePage from "@/pages/Home";
import PricingPage from "@/pages/Pricing";
import ProfilePage from "@/pages/Profile";
import TemplateDetailPage from "@/pages/TemplateDetail";
import UploadPage from "@/pages/Upload";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";

const rootRoute = createRootRoute({ component: Outlet });

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});
const browseRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/browse",
  component: BrowsePage,
  validateSearch: (search: Record<string, unknown>) => ({
    q: typeof search.q === "string" ? search.q : undefined,
    category: typeof search.category === "string" ? search.category : undefined,
    sort: typeof search.sort === "string" ? search.sort : undefined,
  }),
});
const templateRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/template/$id",
  component: TemplateDetailPage,
});
const pricingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/pricing",
  component: PricingPage,
});
const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/dashboard",
  component: DashboardPage,
});
const uploadRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/upload",
  component: UploadPage,
});
const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: AdminPage,
});
const profileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/profile/$id",
  component: ProfilePage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  browseRoute,
  templateRoute,
  pricingRoute,
  dashboardRoute,
  uploadRoute,
  adminRoute,
  profileRoute,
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
