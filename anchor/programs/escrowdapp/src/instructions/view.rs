use anchor_lang::prelude::*;

use crate::{errors::*, events::*, state::Escrow};

#[derive(Accounts)]
pub struct ViewOffer<'info> {
  pub viewer: Signer<'info>,
  pub maker: SystemAccount<'info>,
  #[account(
    seeds = [b"escrow", maker.key().as_ref(), escrow.seed.to_le_bytes().as_ref()],
    bump = escrow.bump,
    has_one = maker @ EscrowError::InvalidMaker,
  )]
  pub escrow: Account<'info, Escrow>,
}

pub fn view_offer_handler(ctx: Context<ViewOffer>) -> Result<()> {
  let escrow = &ctx.accounts.escrow;

  emit!(OfferViewed {
    viewer: ctx.accounts.viewer.key(),
    maker: escrow.maker,
    escrow: ctx.accounts.escrow.key(),
    seed: escrow.seed,
    token_a_mint: escrow.mint_a,
    token_b_mint: escrow.mint_b,
    token_a_amount: escrow.token_a_amount,
    token_b_amount: escrow.token_b_amount,
    created_at: escrow.created_at,
  });

  Ok(())
}
