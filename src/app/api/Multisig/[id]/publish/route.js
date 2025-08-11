import { query } from '../../../../db/db.js';
import { NextResponse } from 'next/server';
const { ethers } = require("ethers");
const {
    JsonRpcProvider,
    Wallet,
    TxType, 
    AccountKeyType,
    parseKlay,
} = require("@kaiachain/ethers-ext/v6");


// let RPC_URL = "https://public-en-kairos.node.kaia.io";
const provider = new ethers.JsonRpcProvider("https://public-en-kairos.node.kaia.io");

async function transferFundsFromOwner1ToNewWallet(wallet, user) {
// const owner1wallet = new Wallet(owner1details.privatekey, provider);
 const userPrivateKey = user.privateKey
 const userWallet = new Wallet(userPrivateKey, provider);

  const tx = {
    type: TxType.ValueTransfer,
    from:  user.address,// Owner 1's address
    to: wallet.address,
    value: parseKlay("0.1"),
    gasLimit: 1000000,
  };

  const sentTx = await userWallet.sendTransaction(tx);
  console.log("sentTx", sentTx);

  const receipt = await sentTx.wait();
  console.log("receipt", receipt);
}

async function createaddownersformultisigwallet1(wallet, MSowners, threshold) {
  
   
  console.log("threshold", threshold);

  const walletPrivateKey = wallet.privateKey; // Assuming you have stored the private key in the database
  console.log("walletPrivateKey", walletPrivateKey);
  console.log("0xb3f8781c5f24bd16fca976caf754281d0ea9d10cd0382300568943ca0e81f3b0")
  // Create a new wallet instance with the private key
  const MSwallet = new Wallet(walletPrivateKey, provider);
  const MSwalletPublicKey = MSwallet.publicKey;

  //mapping the public keys of the owners
  const keys = MSowners.map(owner => [1, owner.publicKey]);

  const tx = {
    type: TxType.AccountUpdate,
    from: MSwalletPublicKey,
    gasLimit: 1000000,
    key: {
      type: AccountKeyType.WeightedMultiSig,
      threshold: threshold,
      keys: keys,
    },
  };
 
  const sendTxn = await MSwallet.sendTransaction(tx);

  const receipt = await sendTxn.wait();
  console.log(receipt);
}


export async function POST(request, { params }) {
    const { id: walletID } = params;
    const {threshold} = await request.json();
    console.log('Received walletID:', walletID);

    const status = "Active"; 

    // Fetch the multisig wallet details
    const [wallet] = await query("SELECT * FROM mswallet WHERE walletID = ?", [walletID]);
    const [user] = await query("SELECT * FROM users WHERE userID = ?", [wallet.userID]);
    console.log("User address:", user.address);
    console.log("Wallet address:", wallet.address);

    const privateKey = wallet.privateKey; // Assuming you have stored the private key in the database
    const publicKey = new Wallet(privateKey, provider).publicKey;

    const MSowners = await query("SELECT publicKey FROM invitations WHERE walletID = ?", [walletID]);

    console.log("MSowners:", MSowners);

    // Append creator's public key to MSowners array
    const creatorPublicKey = await query("SELECT publicKey FROM users WHERE userID = ?", [wallet.userID]);
    MSowners.push({ publicKey: creatorPublicKey[0].publicKey });

    console.log("MSowners with creator:", MSowners);


    

    try {

        await transferFundsFromOwner1ToNewWallet(wallet, user);
        //response to transfer funds
        console.log("Funds transferred to the new multisig wallet");


        await createaddownersformultisigwallet1(wallet, MSowners, threshold);
        //response to create add owners form multisig wallet
        console.log("Owners added to the multisig wallet");


        await query("UPDATE mswallet SET status = ?, threshold = ? WHERE walletID = ?", [status, threshold, walletID]);
        console.log("Multisig wallet status updated to Active");

        const response = NextResponse.json({ success: 'Multisig wallet created successfully!' });
        return response;
        
        
    } catch (error) {
        console.error('Multisig creation error:', error);
        return NextResponse.json({ error: 'Multisig creation failed' }, { status: 500 });
    }
}

