import { index, route, type RouteConfig } from "@react-router/dev/routes";

// Mỗi ngôn ngữ một route, cùng dùng chung trang trong app/page.tsx.
export default [
  index("routes/vi.tsx"),
  route("en", "routes/en.tsx"),
  route("ko", "routes/ko.tsx"),
] satisfies RouteConfig;
