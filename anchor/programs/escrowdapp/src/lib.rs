use anchor_lang::prelude::*;

pub mod errors;
pub mod events;
pub mod instructions;
pub mod state;

use instructions::*;

declare_id!("Ga5ZvmZTCvnRGNouKnkvhxxUuGT65Aw5m8PjUU3eu96C");

#[program]
pub mod escrowdapp {
    use super::*;

    pub fn greet(_ctx: Context<Initialize>) -> Result<()> {
        msg!("GM!");
        Ok(())
    }

    pub fn make(ctx: Context<Make>, seed: u64, receive: u64, amount: u64) -> Result<()> {
        make_handler(ctx, seed, receive, amount)
    }

    pub fn take(ctx: Context<Take>) -> Result<()> {
        take_handler(ctx)
    }

    pub fn refund(ctx: Context<Refund>) -> Result<()> {
        refund_handler(ctx)
    }

    pub fn view_offer(ctx: Context<ViewOffer>) -> Result<()> {
        view_offer_handler(ctx)
    }
}

#[derive(Accounts)]
pub struct Initialize {}
