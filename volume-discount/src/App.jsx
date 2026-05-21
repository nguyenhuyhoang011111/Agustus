import React from 'react';
import { AppProvider } from '@shopify/polaris';
import '@shopify/polaris/build/esm/styles.css';
import VolumeDiscountForm from './components/VolumeDiscountForm';
import './App.css';

function App() {
  return (
    <AppProvider i18n={{}}>
      <VolumeDiscountForm />
    </AppProvider>
  );
}

export default App;
