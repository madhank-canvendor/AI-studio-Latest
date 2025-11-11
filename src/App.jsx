// import React from 'react';
// import { Canvas } from './components/Canvas';
// // import { Palette } from './components/Palette';
// import Palette from './components/Palette.jsx';

// export default function App() {
//   return (
//     <div style={{ display: 'flex', height: '100vh' }}>
//       <Palette />
//       <div style={{ flexGrow: 1 }}>
//         <Canvas />
//       </div>
//     </div>
//   );
// }

import React, { useState } from 'react';
import { Canvas } from './components/Canvas';
// import { Palette } from './components/Palette';
import Palette from './components/Palette.jsx';

export default function App() {
  // Signal to refresh Palette projects after workflow creation
  const [refreshProjectsSignal, setRefreshProjectsSignal] = useState(0);

  // Called from Canvas after successful workflow creation
  const handleWorkflowCreated = () => {
    setRefreshProjectsSignal(i => i + 1);
  };

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <Palette 
        refreshProjectsSignal={refreshProjectsSignal} 
        // You can pass hasNodes, onClearCanvas here if implemented
      />
      <div style={{ flexGrow: 1 }}>
        <Canvas onWorkflowCreated={handleWorkflowCreated} />
      </div>
    </div>
  );
}
