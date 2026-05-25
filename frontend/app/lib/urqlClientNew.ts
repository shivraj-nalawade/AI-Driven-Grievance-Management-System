import { Client, cacheExchange, fetchExchange } from 'urql';

const GRAPHQL_ENDPOINT = 'http://127.0.0.1:8000/graphql/';

// We now export the exact function that root.tsx is asking for!
export const getUrqlClient = () => {
  return new Client({
    url: GRAPHQL_ENDPOINT,
    exchanges: [cacheExchange, fetchExchange],
    fetchOptions: () => {
      // Safely check for the token whether on the server or in the browser
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      
      return {
        headers: {
          authorization: token ? `JWT ${token}` : '',
        },
      };
    },
  });
};