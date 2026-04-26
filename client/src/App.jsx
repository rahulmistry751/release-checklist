import { useState } from 'react';
import ReleaseList from './components/ReleaseList';
import ReleaseDetail from './components/ReleaseDetail';

function App() {
  const [selectedReleaseId, setSelectedReleaseId] = useState(null);

  return (
    <div className="app-container">
      {selectedReleaseId ? (
        <ReleaseDetail 
          id={selectedReleaseId} 
          onBack={() => setSelectedReleaseId(null)} 
        />
      ) : (
        <ReleaseList onSelectRelease={(id) => setSelectedReleaseId(id)} />
      )}
    </div>
  );
}

export default App;
