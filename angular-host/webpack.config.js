const ModuleFederationPlugin = require("webpack/lib/container/ModuleFederationPlugin");
const mf = require("@angular-architects/module-federation/webpack");
const path = require("path");
const share = mf.share;

const sharedMappings = new mf.SharedMappings();
sharedMappings.register(
  path.join(__dirname, 'tsconfig.json'),
  ['@mfe/shared']
);

module.exports = {
  output: {
    uniqueName: "angularHost",
    publicPath: "auto"
  },
  optimization: {
    runtimeChunk: false
  },
  resolve: {
    alias: {
      ...sharedMappings.getAliases(),
    }
  },
  plugins: [
    new ModuleFederationPlugin({
      // Remotes: Load React MFE
      remotes: {
        "reactMfe": "reactMfe@http://localhost:3001/remoteEntry.js",
      },

      // Shared dependencies
      shared: share({
        "@angular/core": {
          singleton: true,
          strictVersion: true,
          requiredVersion: 'auto'
        },
        "@angular/common": {
          singleton: true,
          strictVersion: true,
          requiredVersion: 'auto'
        },
        "@angular/common/http": {
          singleton: true,
          strictVersion: true,
          requiredVersion: 'auto'
        },
        "@angular/router": {
          singleton: true,
          strictVersion: true,
          requiredVersion: 'auto'
        },
        "rxjs": {
          singleton: true,
          strictVersion: false,
          requiredVersion: 'auto'
        },
        ...sharedMappings.getDescriptors()
      })
    }),
    sharedMappings.getPlugin()
  ],
};
