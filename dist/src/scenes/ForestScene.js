import { PERSPECTIVE_TEST } from '../world/PerspectiveTest.js';
import { WorldScene } from './WorldScene.js';
import { MAPS } from '../world/maps.js';
// Preserve the tutorial scene entry point while sharing reusable world behavior.
export class ForestScene extends WorldScene {constructor(){super(new URLSearchParams(window.location.search).get("study")==="perspective"?PERSPECTIVE_TEST:MAPS.forest);}}
