import { RecoilRoot } from 'recoil';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { EventCreator, EventView } from './pages';

console.log('🚀 App component loading...');

function App() {
  console.log('🎯 App rendering...');
  return (
    <RecoilRoot>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<EventCreator />} />
          <Route path="/:eventId" element={<EventView />} />
        </Routes>
      </BrowserRouter>
    </RecoilRoot>
  );
}

export default App;
