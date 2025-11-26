import { ESCROW_DISCRIMINATOR, ESCROWDAPP_PROGRAM_ADDRESS, decodeEscrow, getEscrowSize } from '@project/anchor'
import { useQuery } from '@tanstack/react-query'
import bs58 from 'bs58'
import { Buffer } from 'buffer'
import { useSolana } from '@/components/solana/use-solana'

export type EscrowOfferView = {
  address: string
  maker: string
  mintA: string
  mintB: string
  seed: bigint
  tokenAAmount: bigint
  tokenBAmount: bigint
  createdAt: bigint
}

const ESCROW_FILTER = bs58.encode(ESCROW_DISCRIMINATOR)
const ESCROW_ACCOUNT_SIZE = getEscrowSize()

export function useEscrowOffersQuery() {
  const { client, cluster } = useSolana()

  return useQuery({
    queryKey: ['escrow-offers', { cluster: cluster.network }],
    queryFn: async () => {
      const response = await client.rpc
        .getProgramAccounts(ESCROWDAPP_PROGRAM_ADDRESS, {
          commitment: 'confirmed',
          filters: [
            { dataSize: ESCROW_ACCOUNT_SIZE },
            { memcmp: { offset: 0, bytes: ESCROW_FILTER } },
          ],
          encoding: 'base64',
        })
        .send()

      return response.value
        .map(({ pubkey, account }) => {
          const [data] = account.data
          const dataBytes = new Uint8Array(Buffer.from(data, 'base64'))

          const decoded = decodeEscrow({
            address: pubkey,
            data: dataBytes,
            executable: account.executable,
            lamports: BigInt(account.lamports ?? 0),
            programAddress: account.owner,
            space: BigInt(dataBytes.length),
          })

          return {
            address: decoded.address,
            maker: decoded.data.maker as string,
            mintA: decoded.data.mintA as string,
            mintB: decoded.data.mintB as string,
            seed: decoded.data.seed,
            tokenAAmount: decoded.data.tokenAAmount,
            tokenBAmount: decoded.data.tokenBAmount,
            createdAt: decoded.data.createdAt,
          } satisfies EscrowOfferView
        })
        .sort((a, b) => Number(b.createdAt) - Number(a.createdAt))
    },
  })
}
