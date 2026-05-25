import React, { useEffect } from 'react';
import { useAuth } from '@jutro/auth';
import { AuthType, initSdkJutro } from '../generated/PcSdk';
import { AppFloorPlan } from './AppFloorPlan';
import { ApplicationContextProvider } from 'src/context/ApplicationContext';
import { JobStateProvider } from 'src/context/JobStateContext';
import { VariantProvider } from 'src/context/global-variants';
import { SettingsProvider } from 'src/context/SettingsContext';
import { floorPlanConfig } from './App.config';
import { getConfigValue } from 'src/utils/config';

/**
 * Main application component that initializes authentication and the SDK
 * 
 * GWINFO: JWT Authentication Flow
 * - If OAuth is enabled, uses JWT tokens from the auth provider
 * - If OAuth is disabled, falls back to basic authentication
 * - The SDK is initialized only after a valid token is obtained
 */
export const App: React.FC = () => {
  const oauthEnabled = JSON.parse(getConfigValue('JUTRO_AUTH_ENABLED', 'false'));
  const { accessToken, isLoading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (oauthEnabled) {
      // OAuth is enabled - use JWT authentication
      if (accessToken && isAuthenticated) {
        console.log('Initializing SDK with JWT authentication');
        try {
          initSdkJutro({
            auth: {
              authType: AuthType.JWT,
              getAccessToken: () => accessToken,
            },
          });
        } catch (error) {
          console.error('Error initializing SDK with JWT:', error);
        }
      } else if (!isLoading && !accessToken) {
        console.warn('OAuth is enabled but no access token is available');
      }
    } else {
      // OAuth is disabled - use basic authentication
      console.log('Initializing SDK with basic authentication');
      try {
        initSdkJutro();
      } catch (error) {
        console.error('Error initializing SDK with basic auth:', error);
      }
    }
  }, [accessToken, isAuthenticated, oauthEnabled, isLoading]);

  // Show loader while authentication is in progress
  if (isLoading) {
    return <div>Loading authentication...</div>;
  }

  // If OAuth is enabled but user is not authenticated, show error
  if (oauthEnabled && !isAuthenticated) {
    return (
      <div style={{ padding: '20px', color: 'red' }}>
        <h2>Authentication Required</h2>
        <p>Please log in to continue.</p>
      </div>
    );
  }

  return (
    <VariantProvider>
      <SettingsProvider>
        <ApplicationContextProvider>
          <JobStateProvider>
            <AppFloorPlan floorPlans={floorPlanConfig({})} />
          </JobStateProvider>
        </ApplicationContextProvider>
      </SettingsProvider>
    </VariantProvider>
  );
};

export default App;
