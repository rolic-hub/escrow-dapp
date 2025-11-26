use anchor_lang::prelude::*;

#[event]
pub struct OfferPublished {
    pub maker: Pubkey,
    pub escrow: Pubkey,
    pub seed: u64,
    pub token_a_mint: Pubkey,
    pub token_b_mint: Pubkey,
    pub token_a_amount: u64,
    pub token_b_amount: u64,
    pub created_at: i64,
}

#[event]
pub struct OfferViewed {
    pub viewer: Pubkey,
    pub maker: Pubkey,
    pub escrow: Pubkey,
    pub seed: u64,
    pub token_a_mint: Pubkey,
    pub token_b_mint: Pubkey,
    pub token_a_amount: u64,
    pub token_b_amount: u64,
    pub created_at: i64,
}
