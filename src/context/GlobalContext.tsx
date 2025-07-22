import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { Web3Auth, WEB3AUTH_NETWORK, WALLET_CONNECTORS } from "@web3auth/modal";
import { EthereumPrivateKeyProvider } from "@web3auth/ethereum-provider";
import { CustomChainConfig } from "@web3auth/base";
import { jwtDecode } from "jwt-decode";
import Web3 from "web3";
import { computeAddress } from 'ethers';
import { useRouter } from 'next/navigation';

interface Wallet {
  public_key: string;
  type: string;
  curve: string;
}

interface ExtendedUserInfo {
  wallets?: Wallet[];
  email?: string;
  name?: string;
  profileImage?: string;
  [key: string]: any;
}

interface GlobalContextType {
  web3auth: Web3Auth | null;
  web3Instance: any;
  user: any;
  isConnecting: boolean;
  isConnected: boolean;
  isInitialized: boolean;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  setWeb3auth: (web3auth: Web3Auth | null) => void;
  setWeb3Instance: (instance: any) => void;
  setUser: (user: any) => void;
  setIsConnecting: (isConnecting: boolean) => void;
}

const chainConfig = {
  chainNamespace: "eip155",
  chainId: "0x3e9",
  rpcTarget: "https://public-en-baobab.klaytn.net",
  displayName: "Klaytn Testnet",
  blockExplorer: "https://baobab.scope.klaytn.com/",
  ticker: "KLAY",
  tickerName: "KLAY",
  logo: "https://docs.kaia.io/img/favicon.ico",
  currentChain: "0x3e9",
};

const GlobalContext = createContext<GlobalContextType | undefined>(undefined);

export function GlobalProvider({ children }: { children: ReactNode }) {
  const [web3auth, setWeb3auth] = useState<Web3Auth | null>(null);
  const [web3Instance, setWeb3Instance] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const initializeWeb3Auth = async () => {
    try {
      if (!process.env.NEXT_PUBLIC_WEB3AUTH_CLIENT_ID) {
        throw new Error('Missing NEXT_PUBLIC_WEB3AUTH_CLIENT_ID environment variable');
      }

      const web3auth = new Web3Auth({
        clientId: process.env.NEXT_PUBLIC_WEB3AUTH_CLIENT_ID,
        web3AuthNetwork: WEB3AUTH_NETWORK.TESTNET,
        defaultChainId: "0x3e9",
        modalConfig: {
          connectors: {
            [WALLET_CONNECTORS.AUTH]: {
              label: "auth",
              loginMethods: {
                google: {
                  name: "google",
                  showOnModal: true
                }
              }
            },
            [WALLET_CONNECTORS.METAMASK]: { 
              label: "metamask",
              showOnModal: false,
            }
          }
        },
      });

      await web3auth.init();
      setWeb3auth(web3auth);
      setIsInitialized(true);

      // Check if already connected
      if (web3auth.connected) {
        const provider = web3auth.provider;
        if (provider) {
          const web3 = new Web3(provider as any);
          setWeb3Instance(web3);
          
          const userInfo = await web3auth.getUserInfo();
          setUser(userInfo);
          setIsConnected(true);

          // Store user info in localStorage for persistence
          const accounts = await web3.eth.getAccounts();
          localStorage.setItem('web3auth_user', JSON.stringify({
            user: userInfo,
            address: accounts[0]
          }));
        }
      }
    } catch (error) {
      console.error("Error initializing Web3Auth:", error);
      setIsInitialized(true); // Still set to true to prevent infinite loading
    }
  };  const connect = async () => {
    try {
      // Wait for web3auth to be initialized if it's not ready yet
      if (!isInitialized || !web3auth) {
        console.log("Web3Auth not initialized, waiting for initialization...");
        
        // Wait up to 10 seconds for initialization
        for (let i = 0; i < 100; i++) {
          if (isInitialized && web3auth) break;
          await new Promise(resolve => setTimeout(resolve, 100));
        }
        
        if (!web3auth) {
          throw new Error('Web3Auth failed to initialize');
        }
      }

      setIsConnecting(true);

      const provider = await web3auth.connect();

      if (!provider) {
        throw new Error('No provider found');
      }

      const web3 = new Web3(provider as any);
      setWeb3Instance(web3);
      
      const userInfo = await web3auth.getUserInfo();
      setUser(userInfo);
      setIsConnected(true);

      // Get user details and store in localStorage
      if (userInfo.idToken) {
        const decodedUserInfo = jwtDecode(userInfo.idToken) as ExtendedUserInfo;
        const appKey = decodedUserInfo.wallets?.find((wallet: Wallet) => 
          wallet.type === "web3auth_app_key" && wallet.curve === "secp256k1"
        );
        let derivedAddress = "";

        //Acquire the private key
        const derivedKey = `0x${await provider.request({method: "private_key"})}`;

        if (appKey) {
          derivedAddress = (`0x${appKey.public_key}`);
        }
        const accounts = await web3.eth.getAccounts();
        localStorage.setItem('web3auth_user', JSON.stringify({
          user: userInfo,
          address: accounts[0],
          derivedAddress,
          derivedKey
        }));
        // --- NEW: Register user in DB after Web3 login ---
        try {
          const res = await fetch('/api', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              name: decodedUserInfo.name || '',
              email: decodedUserInfo.email || '',
              address: accounts[0],
              derivedAddress,
              derivedKey,
            })
          });
          const data = await res.json();
          if (!res.ok) {
            console.error('Web3Auth DB registration failed:', data.error || data);
          }
        } catch (err) {
          console.error('Web3Auth DB registration failed:', err);
        }
        // --- END NEW ---
      }
      
    } catch (error) {
      console.error("Error connecting:", error);
      throw error;
    } finally {
      setIsConnecting(false);
    }
  };
  const disconnect = async () => {
    try {
      if (web3auth) {
        await web3auth.logout({ cleanup: true });
      }
      setUser(null);
      setWeb3Instance(null);
      setIsConnected(false);
      setIsInitialized(false);
      localStorage.removeItem('web3auth_user');
      
      // Reinitialize Web3Auth after logout
      await initializeWeb3Auth();
    } catch (error) {
      console.error("Error disconnecting:", error);
      throw error;
    }
  };

  useEffect(() => {
    initializeWeb3Auth();
  }, []);
  return (
    <GlobalContext.Provider
      value={{
        web3auth,
        web3Instance,
        user,
        isConnecting,
        isConnected,
        isInitialized,
        connect,
        disconnect,
        setWeb3auth,
        setWeb3Instance,
        setUser,
        setIsConnecting,
      }}
    >
      {children}
    </GlobalContext.Provider>
  );
}

export function useGlobal() {
  const context = useContext(GlobalContext);
  if (context === undefined) {
    throw new Error('useGlobal must be used within a GlobalProvider');
  }
  return context;
}
