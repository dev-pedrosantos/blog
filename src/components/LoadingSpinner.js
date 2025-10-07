import React from 'react';
import { LoadingSpinner as Spinner } from '../styles/AppStyles';

const LoadingSpinner = () => {
  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '100vh' 
    }}>
      <Spinner />
    </div>
  );
};

export default LoadingSpinner;
