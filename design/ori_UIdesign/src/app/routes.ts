import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { Home } from "./components/Home";
import { Learn } from "./components/Learn";
import { Review } from "./components/Review";
import { Statistics } from "./components/Statistics";
import { Settings } from "./components/Settings";
import { WordLibrary } from "./components/WordLibrary";
import { Theater } from "./components/Theater";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Home },
      { path: "learn", Component: Learn },
      { path: "review", Component: Review },
      { path: "theater", Component: Theater },
      { path: "statistics", Component: Statistics },
      { path: "settings", Component: Settings },
      { path: "library", Component: WordLibrary },
    ],
  },
]);