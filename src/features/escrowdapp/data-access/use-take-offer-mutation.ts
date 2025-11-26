import { getTakeInstruction } from '@project/anchor'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { UiWalletAccount, useWalletUiSigner } from '@wallet-ui/react'
import { useWalletUiSignAndSend } from '@wallet-ui/react-gill'
import { PublicKey, SystemProgram } from '@solana/web3.js'
import { toast } from 'sonner'
import { toastTx } from '@/components/toast-tx'
import { ASSOCIATED_TOKEN_PROGRAM_ID, TOKEN_PROGRAM_ID, getAtaAddress, getEscrowPda } from '../lib/pdas'

type TakeOfferInput = {
  maker: string
  seed: bigint
  mintA: string
  mintB: string
}

export function useTakeOfferMutation({ account }: { account: UiWalletAccount }) {
  const txSigner = useWalletUiSigner({ account })
  const signAndSend = useWalletUiSignAndSend()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ maker, seed, mintA, mintB }: TakeOfferInput) => {
      try {
        const taker = new PublicKey(account.address)
        const makerPubkey = new PublicKey(maker)
        const mintAPubkey = new PublicKey(mintA)
        const mintBPubkey = new PublicKey(mintB)
        const escrow = getEscrowPda(makerPubkey, seed)
        const vault = getAtaAddress(mintAPubkey, escrow)
        const takerAtaA = getAtaAddress(mintAPubkey, taker)
        const takerAtaB = getAtaAddress(mintBPubkey, taker)
        const makerAtaB = getAtaAddress(mintBPubkey, makerPubkey)

        const instruction = getTakeInstruction({
          taker: taker.toBase58(),
          maker: makerPubkey.toBase58(),
          escrow: escrow.toBase58(),
          mintA: mintAPubkey.toBase58(),
          mintB: mintBPubkey.toBase58(),
          vault: vault.toBase58(),
          takerAtaA: takerAtaA.toBase58(),
          takerAtaB: takerAtaB.toBase58(),
          makerAtaB: makerAtaB.toBase58(),
          associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID.toBase58(),
          tokenProgram: TOKEN_PROGRAM_ID.toBase58(),
          systemProgram: SystemProgram.programId.toBase58(),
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
      toast.error('Unable to fulfill offer')
    },
  })
}
