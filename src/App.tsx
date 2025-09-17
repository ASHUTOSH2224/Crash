import { QueryProvider } from '@/providers/QueryProvider';
import { AppRouter } from '@/routes/AppRouter';
import { Toaster } from '@/components/ui/sonner';
import Header from '@/components/Header';
import { BrowserRouter } from 'react-router-dom';

function App() {
  return (
    <QueryProvider>
      <BrowserRouter>
        <div className="app-shell bg-background font-sans antialiased">
          <Header />
          <main className="flex-1 overflow-auto">
            <div className="page-container py-4 sm:py-6 lg:py-8">
              <AppRouter />
            </div>
          </main>
          <Toaster />
        </div>
      </BrowserRouter>
    </QueryProvider>
  );
}

export default App;