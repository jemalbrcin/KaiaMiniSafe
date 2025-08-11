import { cookies } from 'next/headers';
import { query } from "../../../db/db.js";
import InviteOwnerForm from '../../../../../components/MultisigCreation/send-invite/page.jsx';

export default async function InviteOwner() {
    const cookieStore = await cookies();

    const userAddress = cookieStore.get('userAddress')?.value;
    const [user] = await query('SELECT * FROM users WHERE address = ?', [userAddress]);

    const MSaddress = cookieStore.get('MSaddress')?.value;
    const [wallet]= await query('SELECT * FROM mswallet WHERE address = ?', [MSaddress]);

    console.log("User:", user);
    console.log("MSaddress:", MSaddress);   
    console.log("Wallet:", wallet);

    
    return (
        <InviteOwnerForm user={user} wallet={wallet} />
    );
}