import { getViewOfferInstruction } from '@project/anchor'
import { useMutation } from '@tanstack/react-query'
import { UiWalletAccount, useWalletUiSigner } from '@wallet-ui/react'
import { useWalletUiSignAndSend } from '@wallet-ui/react-gill'
import { PublicKey } from '@solana/web3.js'
import { toast } from 'sonner'
import { toastTx } from '@/components/toast-tx'
import { getEscrowPda } from '../lib/pdas'

type ViewOfferInput = {
  maker: string
  seed: bigint
}

export function useViewOfferMutation({ account }: { account: UiWalletAccount }) {
  const txSigner = useWalletUiSigner({ account })
  const signAndSend = useWalletUiSignAndSend()

  return useMutation({
    mutationFn: async ({ maker, seed }: ViewOfferInput) => {
      try {
        const viewer = new PublicKey(account.address)
        const makerPubkey = new PublicKey(maker)
        const escrow = getEscrowPda(makerPubkey, seed)

        const instruction = getViewOfferInstruction({
          viewer: viewer.toBase58(),
          maker: makerPubkey.toBase58(),
          escrow: escrow.toBase58(),
        })

        return await signAndSend(instruction, txSigner)
      } catch (error) {
        console.error(error)
        throw error
      }
    },
    onSuccess: (signature) => {
      toastTx(signature)
    },
    onError: (error) => {
      console.error(error)
      toast.error('Failed to record view on-chain')
    },
  })
}
