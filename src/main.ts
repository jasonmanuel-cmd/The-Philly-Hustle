import './style.css';
import { mountGame } from './game';

const root = document.querySelector<HTMLDivElement>('#app');
if (!root) throw new Error('Game root missing');
mountGame(root);
