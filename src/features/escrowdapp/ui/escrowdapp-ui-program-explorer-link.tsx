import { ESCROWDAPP_PROGRAM_ADDRESS } from '@project/anchor'
import { AppExplorerLink } from '@/components/app-explorer-link'
import { ellipsify } from '@wallet-ui/react'

export function EscrowdappUiProgramExplorerLink() {
  return <AppExplorerLink address={ESCROWDAPP_PROGRAM_ADDRESS} label={ellipsify(ESCROWDAPP_PROGRAM_ADDRESS)} />
}
