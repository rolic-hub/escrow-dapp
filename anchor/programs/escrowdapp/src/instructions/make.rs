use anchor_lang::prelude::*;
use anchor_spl::associated_token::AssociatedToken;
use anchor_spl::token_interface::*;

use crate::{errors::*, events::*, state::*};

#[derive(Accounts)]
#[instruction(seed: u64)]
pub struct Make<'info> {
  #[account(mut)]
  pub maker: Signer<'info>, 
  #[account(
    init,
    payer = maker,
    space = Escrow::INIT_SPACE + Escrow::DISCRIMINATOR.len(),
    seeds = [b"escrow", maker.key().as_ref(), seed.to_le_bytes().as_ref()],
    bump,
  )]
  pub escrow: Account<'info, Escrow>,
 
  /// Token Accounts
  #[account(
    mint::token_program = token_program
  )]
  pub mint_a: InterfaceAccount<'info, Mint>,
  #[account(
    mint::token_program = token_program
  )]
  pub mint_b: InterfaceAccount<'info, Mint>,
  #[account(
    mut,
    associated_token::mint = mint_a,
    associated_token::authority = maker,
    associated_token::token_program = token_program
  )]
  pub maker_ata_a: InterfaceAccount<'info, TokenAccount>,
  #[account(
    init,
    payer = maker,
    associated_token::mint = mint_a,
    associated_token::authority = escrow,
    associated_token::token_program = token_program
  )]
  pub vault: InterfaceAccount<'info, TokenAccount>,
 
  /// Programs
  pub associated_token_program: Program<'info, AssociatedToken>,
  pub token_program: Interface<'info, TokenInterface>,
  pub system_program: Program<'info, System>,
}


impl<'info> Make<'info> {
  /// # Create the Escrow
  fn populate_escrow(&mut self, seed: u64, ask_amount: u64, deposit_amount: u64, bump: u8) -> Result<()> {
    let now = Clock::get()?.unix_timestamp;
    self.escrow.set_inner(Escrow {
      seed,
      maker: self.maker.key(),
      mint_a: self.mint_a.key(),
      mint_b: self.mint_b.key(),
      token_b_amount: ask_amount,
      token_a_amount: deposit_amount,
      created_at: now,
      bump,
    });

    Ok(())
  }
 
  /// # Deposit the tokens
  fn deposit_tokens(&self, amount: u64) -> Result<()> {
    transfer_checked(
      CpiContext::new(
        self.token_program.to_account_info(),
        TransferChecked {
          from: self.maker_ata_a.to_account_info(),
          mint: self.mint_a.to_account_info(),
          to: self.vault.to_account_info(),
          authority: self.maker.to_account_info(),
      }), amount, self.mint_a.decimals
    )?;
 
    Ok(())
  }
}

pub fn make_handler(ctx: Context<Make>, seed: u64, receive: u64, amount: u64) -> Result<()> {
  // Validate the amount
  require_gte!(receive, 0, EscrowError::InvalidAmount); //amount the taker should send to the maker
  require_gte!(amount, 0, EscrowError::InvalidAmount); // amount the maker should send to the escrow

  // Save the Escrow Data
  ctx.accounts.populate_escrow(seed, receive, amount, ctx.bumps.escrow)?;

  // Deposit Tokens
  ctx.accounts.deposit_tokens(amount)?;

  emit!(OfferPublished {
    maker: ctx.accounts.maker.key(),
    escrow: ctx.accounts.escrow.key(),
    seed,
    token_a_mint: ctx.accounts.mint_a.key(),
    token_b_mint: ctx.accounts.mint_b.key(),
    token_a_amount: amount,
    token_b_amount: receive,
    created_at: ctx.accounts.escrow.created_at,
  });
 
  Ok(())
}
