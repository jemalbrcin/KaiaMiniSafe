import MultiSigForm1 from '../../../../components/MultisigCreation/P1/page.jsx';
import { cookies } from 'next/headers';
import { query } from "../../db/db.js";

export default async function MultiSigCreation() {
    const cookieStore = await cookies();
    const userAddress = cookieStore.get('userAddress')?.value;
    const [user] = await query('SELECT * FROM users WHERE address = ?', [userAddress]);

    
    return (
        <MultiSigForm1 user={user} />
    );
}