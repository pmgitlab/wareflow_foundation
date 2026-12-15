import { AppShell } from '@/components/app-shell';
import { EndToEndFlow } from '@/components/order-flow/end-to-end-flow';
export default function Page() { return <AppShell active="/order-flow"><EndToEndFlow /></AppShell>; }
