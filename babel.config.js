module.exports = function (api) {
  const isDev = api.caller(caller => caller?.isDev === true);
  return {
    presets: [["babel-preset-expo", { unstable_transformImportMeta: true }]],
    plugins: isDev ? [] : [require("./scripts/private-release-logs.cjs")],
  };
};
