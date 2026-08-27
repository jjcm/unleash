import 'themes/fonts.css';
import 'themes/app.css';

import ReactDOM from 'react-dom/client';
import { ApplicationRoot } from './ApplicationRoot.tsx';

window.global ||= window;

// Keep this file free of component definitions for HMR to work.
ReactDOM.createRoot(document.getElementById('app')!).render(
    <ApplicationRoot />,
);
