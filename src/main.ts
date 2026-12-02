import './styles.css';
import { bindEvents } from './events.ts';
import { render } from './render.ts';
import { loadSaved } from './state.ts';

loadSaved();
bindEvents();
render();
