const { defineConfig } = require('@vue/cli-service');
const webpack = require('webpack');

module.exports = defineConfig({
  publicPath: '',
  transpileDependencies: true,
  lintOnSave: false,
  runtimeCompiler: true,
  configureWebpack: {
    plugins: [
      // BACKEND_BASE_URL and AI_ASSIST_URL override the defaults in src/services/sample-config.ts
      new webpack.DefinePlugin({
        __BACKEND_BASE_URL__: JSON.stringify(process.env.BACKEND_BASE_URL || ''),
        __AI_ASSIST_URL__: JSON.stringify(process.env.AI_ASSIST_URL || '')
      })
    ]
  }
});
