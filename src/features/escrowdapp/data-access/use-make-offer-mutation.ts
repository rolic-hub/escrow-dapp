import { getMakeInstruction } from '@project/anchor'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { UiWalletAccount, useWalletUiSigner } from '@wallet-ui/react'
import { useWalletUiSignAndSend } from '@wallet-ui/react-gill'
import { PublicKey, SystemProgram } from '@solana/web3.js'
import { toast } from 'sonner'
import { toastTx } from '@/components/toast-tx'
import { ASSOCIATED_TOKEN_PROGRAM_ID, TOKEN_PROGRAM_ID, getAtaAddress, getEscrowPda } from '../lib/pdas'

type MakeOfferInput = {
  seed: bigint
  tokenAAmount: bigint
  tokenBAmount: bigint
  mintA: string
  mintB: string
}

export function useMakeOfferMutation({ account }: { account: UiWalletAccount }) {
  const txSigner = useWalletUiSigner({ account })
  const signAndSend = useWalletUiSignAndSend()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ seed, tokenAAmount, tokenBAmount, mintA, mintB }: MakeOfferInput) => {
      try {
        const maker = new PublicKey(account.address)
        const mintAPubkey = new PublicKey(mintA)
        const mintBPubkey = new PublicKey(mintB)
        const escrow = getEscrowPda(maker, seed)
        const makerAtaA = getAtaAddress(mintAPubkey, maker)
        const vault = getAtaAddress(mintAPubkey, escrow)

        const instruction = getMakeInstruction({
          maker: maker.toBase58(),
          escrow: escrow.toBase58(),
          mintA: mintAPubkey.toBase58(),
          mintB: mintBPubkey.toBase58(),
          makerAtaA: makerAtaA.toBase58(),
          vault: vault.toBase58(),
          associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID.toBase58(),
          tokenProgram: TOKEN_PROGRAM_ID.toBase58(),
          systemProgram: SystemProgram.programId.toBase58(),
          seed,
          receive: tokenBAmount,
          amount: tokenAAmount,
        })

        return await signAndSend(instruction, txSigner)
      } catch (error) {
        console.error(error)
        throw error
      }
    },
    onSuccess: (signature) => {
      toastTx(signature)
      queryClient.invalidateQueries({ queryKey: ['escrow-offers'] }).catch(() => {})
    },
    onError: (error) => {
      console.error(error)
      toast.error('Failed to create escrow offer')
    },
  })
}
