import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Cho phép trang chỉnh sửa (#/chinh-sua) ghi vào đúng 3 tệp này – CHỈ khi chạy `npm run dev`.
const EDITABLE = ["src/styles/theme.css", "src/locales/vi.json", "src/locales/zh-CN.json"];
function ownerEditor() {
  return {
    name: "moodkitchen-owner-editor",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use("/__mk-editor/save", (req, res) => {
        const host = (req.headers.host || "").split(":")[0];
        if (req.method !== "POST" || !["localhost", "127.0.0.1"].includes(host)) {
          res.statusCode = 403;
          return res.end("Chỉ dùng được trên máy của bạn (localhost).");
        }
        let body = "";
        req.on("data", (c) => (body += c));
        req.on("end", () => {
          try {
            const { file, content } = JSON.parse(body);
            if (!EDITABLE.includes(file) || typeof content !== "string") throw new Error("Tệp không được phép sửa");
            if (file.endsWith(".json")) JSON.parse(content);
            writeFileSync(resolve(server.config.root, file), content, "utf8");
            res.end("ok");
          } catch (e) {
            res.statusCode = 400;
            res.end(String(e.message));
          }
        });
      });
    },
  };
}

export default defineConfig({
  // "./" để website chạy được ở mọi đường dẫn (Netlify, thư mục con, mở thẳng từ máy).
  base: "./",
  plugins: [react(), ownerEditor()],
  build: {
    // Hỗ trợ cả trình duyệt cũ hơn (Safari 13, trình duyệt trong WeChat...)
    target: ["es2019", "safari13"],
    cssTarget: ["chrome80", "safari12"],
    chunkSizeWarningLimit: 1500,
  },
});
