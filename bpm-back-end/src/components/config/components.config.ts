import { registerAs } from "@nestjs/config";
export default registerAs("activeModules", () => ({
    activeModules:(process.env.ACTIVE_MODULES || "")
    .replace(/[\[\]\s]/g, "")
    .split(",")
    .filter(Boolean)
}));