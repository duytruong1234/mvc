import React from 'react';
import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google';
import { toast } from 'react-toastify';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

const GoogleTest = () => {
  console.log('Google Client ID:', GOOGLE_CLIENT_ID);
  console.log('Is Client ID valid:', !!GOOGLE_CLIENT_ID && GOOGLE_CLIENT_ID.length > 50);

  const handleGoogleSuccess = (credentialResponse) => {
    console.log('Google login success:', credentialResponse);
    toast.success('Google login thành công!');
  };

  const handleGoogleError = () => {
    console.log('Google login error');
    toast.error('Google login thất bại!');
  };

  if (!GOOGLE_CLIENT_ID) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold text-red-600">Google Client ID Missing!</h1>
        <p>VITE_GOOGLE_CLIENT_ID not found in environment variables</p>
      </div>
    );
  }

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <div className="p-8 max-w-md mx-auto">
        <h1 className="text-2xl font-bold mb-4">Google OAuth Test</h1>
        <div className="mb-4">
          <p><strong>Client ID:</strong> {GOOGLE_CLIENT_ID.substring(0, 20)}...</p>
        </div>
        
        <div className="mb-4">
          <h3 className="font-semibold mb-2">Official Google Login Button:</h3>
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={handleGoogleError}
            theme="outline"
            size="large"
            shape="rectangular"
            text="continue_with"
          />
        </div>
      </div>
    </GoogleOAuthProvider>
  );
};

export default GoogleTest;