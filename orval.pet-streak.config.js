module.exports = {
  petStreak: {
    input: "../FINDKIDS_CHORE-BE/docs/api-specs/pet-streak.openapi.json",
    output: {
      mode: "single",
      target: "./src/api/pet-streak/pet-streak.ts",
      schemas: "./src/api/pet-streak/schemas",
      client: "react-query",
      override: {
        mutator: { path: "./src/api/axios.ts", name: "customInstance" },
      },
    },
  },
};
