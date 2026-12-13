import React from 'react';

export function SectionCrosshairs() {
  return (
    <div className="pointer-events-none absolute inset-4 z-10 hidden sm:block" aria-hidden="true">
      <div className="corner-crosshair absolute left-0 top-0" />
      <div className="corner-crosshair absolute right-0 top-0" />
      <div className="corner-crosshair absolute bottom-0 left-0" />
      <div className="corner-crosshair absolute bottom-0 right-0" />
    </div>
  );
}

export default SectionCrosshairs;
