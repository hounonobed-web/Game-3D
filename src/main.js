import * as THREE from "three";
import gameConfig from "../game_config.json";
import "./native-bridge.js";

window.THREE = THREE;
window.gameConfig = gameConfig;
window.mode = "play";

await import("../game.js");
if (typeof window.run !== "function") {
  throw new Error("Le moteur Roi du Drift n'a pas exposé window.run().");
}
window.run("play");
