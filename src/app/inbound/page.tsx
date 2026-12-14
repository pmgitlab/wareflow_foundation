import { AppShell } from '@/components/app-shell';
import { InboundWorkspace } from '@/components/inbound/inbound-workspace';
export default function Page() {
  return <AppShell active="/inbound"><InboundWorkspace /></AppShell>;
}
