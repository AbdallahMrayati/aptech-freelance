import { copyFileSync } from "node:fs";

copyFileSync("backend/api.php", "dist/api.php");
