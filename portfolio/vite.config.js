import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
function backendEnv(name) {
    try {
        const text = readFileSync(resolve(__dirname, "../backend/.env"), "utf8");
        const line = text.split("\n").find((entry) => entry.startsWith(`${name}=`));
        return line?.slice(name.length + 1).trim().replace(/^["']|["']$/g, "") ?? "";
    }
    catch {
        return "";
    }
}
export default defineConfig({
    plugins: [react(), tailwindcss()],
    define: {
        "import.meta.env.VITE_SUPABASE_URL": JSON.stringify(backendEnv("SUPABASE_URL")),
        "import.meta.env.VITE_SUPABASE_ANON_KEY": JSON.stringify(backendEnv("SUPABASE_ANON_KEY")),
    },
    server: {
        host: "127.0.0.1",
        port: 5173,
    },
});
