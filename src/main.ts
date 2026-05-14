import { mountChessApp } from "./chess-app";

const root = document.getElementById("app");
if (!root) {
  throw new Error("missing #app root");
}
mountChessApp(root);
