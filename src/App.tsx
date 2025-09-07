import React, { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import Header from './components/Header';
import AuthForm from './components/AuthForm';
import ProductListing from './components/ProductListing';
import CartPage from './components/CartPage';

const AppContent: React.FC = () => {
  const [currentView, setCurrentView] = useState<string>('products');
  const { user } = useAuth();

  const handleAuthSuccess = () => {
    setCurrentView('products');
  };

  const renderContent = () => {
    if (!user && currentView === 'auth') {
      return <AuthForm onSuccess={handleAuthSuccess} />;
    }

    if (!user) {
      return <AuthForm onSuccess={handleAuthSuccess} />;
    }

    switch (currentView) {
      case 'cart':
        return <CartPage onContinueShopping={() => setCurrentView('products')} />;
      case 'products':
      default:
        return <ProductListing />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {user && (
        <Header currentView={currentView} setCurrentView={setCurrentView} />
      )}
      <main>
        {renderContent()}
      </main>
      <Toaster position="top-right" />
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <AppContent />
      </CartProvider>
    </AuthProvider>
  );
}

export default App;