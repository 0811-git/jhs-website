import {mountHeadline} from './HomeHeadline';
import {mountJexa} from './JexaShowcase';
import './Showcase.css';
import React from 'react';
import {createRoot} from 'react-dom/client';
import ShapeGrid from './ShapeGrid';

const page = document.documentElement;
const root = createRoot(document.getElementById('shape-grid-root'));
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
function renderGrid() {
  const dark = page.classList.contains('night');
  const highlight = dark ? '#ffffff' : '#f5682d';
  root.render(
    <ShapeGrid
      key={String(motion.matches)}
      shape="square"
      direction="diagonal"
      lineColor={dark ? '#2a2734' : 'rgba(42,39,52,0.095)'}
      hoverColor={highlight}
      hoverFillColor={highlight}
      fillOpacity={0.15}
      cellSize={40}
      speed={0.5}
      tiltX={0}
      tiltY={0}
      rainbow={false}
      fade={0.48}
      paused={motion.matches || document.hidden || page.classList.contains('modal-open')}
    />
  );
}
new MutationObserver(renderGrid).observe(page, {attributes:true, attributeFilter:['class']});
motion.addEventListener('change',renderGrid);
document.addEventListener('visibilitychange',renderGrid);
renderGrid();
const showcase=document.getElementById('jexa-showcase');
if (showcase) mountJexa(showcase);
mountHeadline();
