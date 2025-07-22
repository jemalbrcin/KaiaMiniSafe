import { cookies } from 'next/headers';
import { query } from "../../../db/db.js";
import PublishMultiSigForm from '../../../../../components/MultisigCreation/publish/page.jsx';

type PageProps = {
    params: {
        id: string
    }
}


export default async function PublishMultiSig({ params }: PageProps) {
    const cookieStore = await cookies();
    const userAddress = cookieStore.get('userAddress')?.value;

    if (!userAddress) {
        return <div>Not authenticated</div>; 
    }

    return (
        <div className="container mx-auto py-8">
            <PublishMultiSigForm walletID={params.id} />
        </div>
    );
}