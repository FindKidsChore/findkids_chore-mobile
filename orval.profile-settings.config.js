module.exports = {
  profileSettings: {
    input: "../FINDKIDS_CHORE-BE/docs/api-specs/profile-settings.openapi.json",
    output: {
      mode: "single",
      target: "./src/api/profile-settings/profile-settings.ts",
      schemas: "./src/api/profile-settings/schemas",
      client: "react-query",
      prettier: true,
      override: {
        mutator: { path: "./src/api/axios.ts", name: "customInstance" },
      },
    },
  },
};
