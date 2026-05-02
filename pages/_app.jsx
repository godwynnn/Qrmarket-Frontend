import '../styles/globals.css';
import Layout from '../components/Layout';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor } from '../store/store';

import { GoogleOAuthProvider } from '@react-oauth/google';

export default function App({ Component, pageProps }) {
  // We can wrap a layout over all pages unless they opt out
  const getLayout = Component.getLayout || ((page) => <Layout>{page}</Layout>);

  return (
    <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}>
      <Provider store={store}>
        <PersistGate loading={null} persistor={persistor}>
          {getLayout(<Component {...pageProps} />)}
        </PersistGate>
      </Provider>
    </GoogleOAuthProvider>
  );
}

