import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import MainLayout from './components/Layout/MainLayout';
import {
  Dashboard,
  AddQuestion,
  Library,
  QuestionDetail,
  Settings,
  StickyBoard,
  Quiz,
  Materials,
} from './pages';

// Fully local app - no authentication required!
// All data stored in LocalStorage

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/add" element={<AddQuestion />} />
            <Route path="/library" element={<Library />} />
            <Route path="/note/:id" element={<QuestionDetail />} />
            <Route path="/board" element={<StickyBoard />} />
            <Route path="/materials" element={<Materials />} />
            <Route path="/quiz" element={<Quiz />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
