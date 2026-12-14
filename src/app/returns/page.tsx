import { AppShell } from '@/components/app-shell';
import { OperationsWorkspace } from '@/components/operations-workspace';
export default function Page() { return <AppShell active="/returns"><OperationsWorkspace module="returns" /></AppShell>; }
