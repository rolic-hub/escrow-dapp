use anchor_lang::prelude::*;

#[derive(InitSpace)]
#[account(discriminator = 1)]
pub struct Escrow {
  pub seed: u64,
  pub maker: Pubkey,
  pub mint_a: Pubkey,
  pub mint_b: Pubkey,
  /// Amount of Token B the maker expects to receive.
  pub token_b_amount: u64,
  /// Amount of Token A locked in escrow for this listing.
  pub token_a_amount: u64,
  /// Unix timestamp for when this escrow offer was created.
  pub created_at: i64,
  pub bump: u8,
}
