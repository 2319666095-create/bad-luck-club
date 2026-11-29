import {loadLocal,saveLocal} from './state/LocalSave.js';
import { InputDiagnostics } from './input/InputDiagnostics.js';
import { InputManager } from './input/InputManager.js';
import { GameUI } from './ui/GameUI.js';
import { gameState } from './state/GameState.js';
// Loading is an explicit startup-menu choice. No saves while it is pending.
export const input=new InputManager();
export const inputDiagnostics=new InputDiagnostics();
export const ui=new GameUI(gameState,input);
export { gameState };

window.addEventListener('pagehide',()=>saveLocal(gameState));
