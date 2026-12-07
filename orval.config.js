const createApi = (input) => ({
  input,
  output: {
    mode: "tags-split",
    target: "./src/api/endpoints.ts",
    client: "react-query",
    override: {
      mutator: {
        path: "./src/api/axios.ts",
        name: "customInstance",
      },
    },
  },
});

module.exports = {
  local: createApi("http://localhost:3000/api/docs-json"),
  production: createApi("https://api.finkidschore.site/api/docs-json"),
};
