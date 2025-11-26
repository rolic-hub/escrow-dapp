import { PublicKey } from '@solana/web3.js'
import { Buffer } from 'buffer'
import { ESCROWDAPP_PROGRAM_ADDRESS } from '@project/anchor'

export const TOKEN_PROGRAM_ID = new PublicKey('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA')
export const ASSOCIATED_TOKEN_PROGRAM_ID = new PublicKey('ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL')
export const ESCROW_PROGRAM_ID = new PublicKey(ESCROWDAPP_PROGRAM_ADDRESS)

function getSeedBuffer(seed: bigint | number) {
  const buf = Buffer.alloc(8)
  buf.writeBigUInt64LE(BigInt(seed))
  return buf
}

export function getEscrowPda(maker: PublicKey, seed: bigint | number) {
  return PublicKey.findProgramAddressSync(
    [Buffer.from('escrow'), maker.toBuffer(), getSeedBuffer(seed)],
    ESCROW_PROGRAM_ID,
  )[0]
}

export function getAtaAddress(mint: PublicKey, owner: PublicKey, tokenProgram: PublicKey = TOKEN_PROGRAM_ID) {
  return PublicKey.findProgramAddressSync(
    [owner.toBuffer(), tokenProgram.toBuffer(), mint.toBuffer()],
    ASSOCIATED_TOKEN_PROGRAM_ID,
  )[0]
}
