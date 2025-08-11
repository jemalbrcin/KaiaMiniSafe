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
  refreshInvitationData: () => void;
  refreshSafeAccountData: () => void;
  invitationCount: number;
  safeAccountCount: number;
}

const chainConfig = {
  chainNamespace: "eip155",
  chainId: "0x3e9",
  rpcTarget: "https://public-en-kairos.node.kaia.io",
  displayName: "Klaytn Testnet",
  blockExplorer: "https://baobab.scope.klaytn.com/",
  ticker: "KLAY",
  tickerName: "KLAY",
  logo: "https://docs.kaia.io/img/favicon.ico",
};

const GlobalContext = createContext<GlobalContextType | undefined>(undefined);

export function GlobalProvider({ children }: { children: ReactNode }) {
  const [web3auth, setWeb3auth] = useState<Web3Auth | null>(null);
  const [web3Instance, setWeb3Instance] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [invitationCount, setInvitationCount] = useState(0);
  const [safeAccountCount, setSafeAccountCount] = useState(0);

  // Function to refresh invitation data
  const refreshInvitationData = async () => {
    try {
      const invitationsRes = await fetch("/api/Multisig/invitations/pending");
      const invitationsData = await invitationsRes.json();
      setInvitationCount(Array.isArray(invitationsData) ? invitationsData.length : 0);
    } catch (error) {
      console.error("Error fetching invitation data:", error);
    }
  };

  // Function to refresh safe account data
  const refreshSafeAccountData = async () => {
    try {
      const [ownedRes, invitedRes] = await Promise.all([
        fetch("/api/Multisig/user"),
        fetch("/api/Multisig/user/invited")
      ]);

      const ownedAccounts = await ownedRes.json();
      const invitedAccounts = await invitedRes.json();

      const totalSafeAccounts = 
        (Array.isArray(ownedAccounts) ? ownedAccounts.length : 0) +
        (Array.isArray(invitedAccounts) ? invitedAccounts.length : 0);
      
      setSafeAccountCount(totalSafeAccounts);
    } catch (error) {
      console.error("Error fetching safe account data:", error);
    }
  };

  const initializeWeb3Auth = async () => {
    try {
      console.log("🔄 Starting Web3Auth initialization...");
      
      if (!process.env.NEXT_PUBLIC_WEB3AUTH_CLIENT_ID) {
        throw new Error('Missing NEXT_PUBLIC_WEB3AUTH_CLIENT_ID environment variable');
      }

      const web3auth = new Web3Auth({
        clientId: process.env.NEXT_PUBLIC_WEB3AUTH_CLIENT_ID,
        web3AuthNetwork: WEB3AUTH_NETWORK.SAPPHIRE_DEVNET,
        modalConfig: {
          connectors: {
            [WALLET_CONNECTORS.AUTH]: {
              label: "Social Login",
              loginMethods: {
                google: {
                  name: "google",
                  showOnModal: true
                },
                facebook: {
                  name: "facebook",
                  showOnModal: true
                },
                twitter: {
                  name: "twitter",
                  showOnModal: true
                },
                email_passwordless: {
                  name: "email_passwordless",
                  showOnModal: true
                }
              }
            },
            [WALLET_CONNECTORS.METAMASK]: { 
              label: "MetaMask",
              showOnModal: true,
            }
          }
        },
      });

      await web3auth.init();
      setWeb3auth(web3auth);
      setIsInitialized(true);
      console.log("✅ Web3Auth initialized successfully");

      // Enhanced session restoration with complete user data
      console.log("🔍 Checking connection status:", web3auth.connected);
      
      if (web3auth.connected) {
        console.log("🎉 User already connected, restoring session...");
        
        const provider = web3auth.provider;
        if (provider) {
          const web3 = new Web3(provider as any);
          setWeb3Instance(web3);
          
          const userInfo = await web3auth.getUserInfo();
          console.log("👤 Restoring user:", userInfo?.name || userInfo?.email);
          setUser(userInfo);
          setIsConnected(true);

          // CRITICAL FIX: Restore complete user data like in connect() function
          if (userInfo.idToken) {
            try {
              const decodedUserInfo = jwtDecode(userInfo.idToken) as ExtendedUserInfo;
              const appKey = decodedUserInfo.wallets?.find((wallet: Wallet) => 
                wallet.type === "web3auth_app_key" && wallet.curve === "secp256k1"
              );
              let derivedAddress = "";

              // Acquire the private key (same as connect function)
              const derivedKey = `0x${await provider.request({method: "private_key"})}`;

              if (appKey) {
                derivedAddress = (`0x${appKey.public_key}`);
              }
              
              const accounts = await web3.eth.getAccounts();
              
              // Save COMPLETE data structure (matching connect function)
              localStorage.setItem('web3auth_user', JSON.stringify({
                user: userInfo,
                address: accounts[0],
                derivedAddress,
                derivedKey
              }));
              
              console.log("💾 Complete session data restored successfully");
              console.log("✅ User address:", accounts[0]);
              console.log("✅ Derived address:", derivedAddress);
              
            } catch (keyError) {
              console.error("⚠️ Error getting private key during restoration:", keyError);
              // Fallback: save basic user info
              const accounts = await web3.eth.getAccounts();
              localStorage.setItem('web3auth_user', JSON.stringify({
                user: userInfo,
                address: accounts[0]
              }));
              console.log("💾 Basic session data restored (fallback)");
            }
          } else {
            // No token available, save basic info
            const accounts = await web3.eth.getAccounts();
            localStorage.setItem('web3auth_user', JSON.stringify({
              user: userInfo,
              address: accounts[0]
            }));
            console.log("💾 Basic session data restored (no token)");
          }
        }
      } else {
        console.log("❌ No active session found");
        // Clear any stale localStorage data
        const storedUser = localStorage.getItem('web3auth_user');
        if (storedUser) {
          console.log("🧹 Clearing stale localStorage data");
          localStorage.removeItem('web3auth_user');
        }
      }

    } catch (error) {
      console.error("💥 Error initializing Web3Auth:", error);
      setIsInitialized(true); // Still set to true to prevent infinite loading
    }
  };

  const connect = async () => {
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
        
        // Register user in DB after Web3 login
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

  // Enhanced useEffect with quick localStorage restoration for page refresh
  useEffect(() => {
    const handlePageLoad = () => {
      console.log("🔄 Page load detected, checking for stored session...");
      
      // Quick UI restoration from localStorage before Web3Auth fully initializes
      const storedUser = localStorage.getItem('web3auth_user');
      if (storedUser) {
        try {
          const userData = JSON.parse(storedUser);
          console.log("📦 Found stored user data, pre-loading UI...");
          setUser(userData.user);
          setIsConnected(true); // ✅ This makes disconnect button appear immediately
        } catch (err) {
          console.error("❌ Error parsing stored user data:", err);
          localStorage.removeItem('web3auth_user');
        }
      }
    };

    // Execute on component mount (handles page refresh)
    handlePageLoad();
    
    // Initialize Web3Auth
    initializeWeb3Auth();
  }, []);

  // Fetch counts when user is connected
  useEffect(() => {
    if (isConnected && user) {
      refreshInvitationData();
      refreshSafeAccountData();
    }
  }, [isConnected, user]);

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
        refreshInvitationData,
        refreshSafeAccountData,
        invitationCount,
        safeAccountCount,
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