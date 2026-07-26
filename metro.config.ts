import { getDefaultConfig } from "expo/metro-config";
import path from "path";

// Encuentra el directorio del proyecto y el directorio raíz del workspace
const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, ".");

const config = getDefaultConfig(projectRoot);

config.watchFolders = [workspaceRoot];

if (config.resolver) {
  config.resolver.nodeModulesPaths = [
    path.resolve(projectRoot, "node_modules"),
    path.resolve(workspaceRoot, "node_modules"),
  ];

  Object.assign(config.resolver, {
    disableHierarchicalLookup: false,
  });
}

export default config;
