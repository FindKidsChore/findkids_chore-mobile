const fs = require("node:fs");

module.exports = {
  rateLimits: {
    hooks: {
      // Keep Orval's existing layout while removing generator trailing spaces.
      afterAllFilesWrite: (files) => {
        for (const file of files) {
          if (file.endsWith(".ts") && fs.statSync(file).isFile()) {
            const source = fs.readFileSync(file, "utf8");
            fs.writeFileSync(
              file,
              source.replace(/[\t ]+$/gm, "").trimEnd() + "\n",
            );
          }
        }
      },
    },
    input: {
      target: "../FINDKIDS_CHORE-BE/outputs/rate-limit.openapi.json",
      filters: {
        mode: "include",
        tags: [
          "Authentication",
          "Upload",
          "Chat",
          "Chat Call (WebRTC)",
          "Shop & Inventory",
          "Ledger",
        ],
      },
    },
    output: {
      mode: "tags-split",
      target: "./src/api/endpoints.ts",
      client: "react-query",
      override: {
        mutator: { path: "./src/api/axios.ts", name: "customInstance" },
      },
    },
  },
};
