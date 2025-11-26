import { useSolana } from '@/components/solana/use-solana'
import { WalletDropdown } from '@/components/wallet-dropdown'
import { AppHero } from '@/components/app-hero'
import { EscrowdappUiProgramExplorerLink } from './ui/escrowdapp-ui-program-explorer-link'
import { EscrowdappUiCreate } from './ui/escrowdapp-ui-create'
import { EscrowdappUiProgram } from '@/features/escrowdapp/ui/escrowdapp-ui-program'

export default function EscrowdappFeature() {
  const { account } = useSolana()

  if (!account) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="hero py-[64px]">
          <div className="hero-content text-center">
            <WalletDropdown />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      <AppHero title="Escrowdapp" subtitle={'Run the program by clicking the "Run program" button.'}>
        <p className="mb-6">
          <EscrowdappUiProgramExplorerLink />
        </p>
        <EscrowdappUiCreate account={account} />
      </AppHero>
      <EscrowdappUiProgram />
    </div>
  )
}
