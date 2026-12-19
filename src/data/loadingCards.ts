// FILE: src/data/loadingCards.ts
//
// THE CARD THE LOADING SCREEN SHOWS WHILE A MODEL IS BUILT.
//
// Twenty cards approved by Nihar on 19 December 2026, each a statement and a
// plain-English explanation of two to four sentences, worded exactly as
// approved. `docs/LOADING_CARDS.md` is the copy of record and `npm run verify`
// compares this file with it word for word: reword a card there first, with
// his approval, never only here.
//
// Every card is general. It is shown for any company and says nothing about
// the one being built, so a reader is never handed a verdict on a security
// while they wait (standing decision 6).

export interface LoadingCard {
  id: number;
  /** One surprising-but-true statement, shown first (24px, ink). */
  statement: string;
  /** Why it is true, in two to four plain sentences, shown under it a beat later (15px). */
  reason: string;
}

/**
 * THE ONE PHRASE ON THESE CARDS EXEMPT FROM THE ADVICE-WORD LIST (Nihar, 20
 * December 2026). Card 8 explains a buyback: "it pays cash to the people who
 * sell". That is how a buyback works, not an instruction to anyone, so this
 * exact phrase on this card is removed before the scan. "Sell" anywhere else,
 * on this card or any other, still fails. Noted beside the site-wide exemption
 * in `src/data/screener.ts` so the two are found together.
 */
export const LOADING_CARD_ALLOWED_PHRASES: Readonly<Record<number, string>> = Object.freeze({
  8: 'the people who sell',
});

/** The label above every card. */
export const LOADING_CARD_LABEL = 'Sounds wrong, but true';

export const LOADING_CARDS: readonly LoadingCard[] = Object.freeze([
  {
    id: 1,
    statement: "Negative working capital can be a strength.",
    reason:
      "A supermarket sells you milk today and gets your money straight away, but pays the dairy 30 or 60 days later. In between, it is holding the dairy's money for free. The bigger it grows, the more of this free money it holds, so its suppliers are quietly paying for its growth.",
  },
  {
    id: 2,
    statement: "A high current ratio isn't always a strength.",
    reason:
      "The current ratio compares what a company will receive soon with what it must pay soon, and a high number looks safe. But it can be high because cash is sitting idle, or because a warehouse is full of goods nobody is buying. The number alone can't tell you which.",
  },
  {
    id: 3,
    statement: "A profitable company can go bust.",
    reason:
      "Profit is counted when a sale is made, even if the customer hasn't paid yet. So a company can show a profit on paper while its bank account is empty. Salaries, bills and loans are paid in cash, not in profit, and running out of cash is what sinks a business.",
  },
  {
    id: 4,
    statement: "A loss-making company can be bringing in cash.",
    reason:
      "Some costs never take money out of the bank this year. When a company spreads out the cost of a machine it bought years ago, or marks down the value of something it owns, its profit falls but no cash leaves. So the accounts can show a loss while cash keeps coming in.",
  },
  {
    id: 5,
    statement: "Record sales can shrink a company's cash.",
    reason:
      "Imagine a shop that doubles its sales but lets every customer pay in three months. It has already paid for the stock, but the customers' money hasn't arrived. The more it sells on credit, the more of its cash is waiting with customers instead of sitting in its account.",
  },
  {
    id: 6,
    statement: "Faster growth can make a company worth less.",
    reason:
      "Growth costs money: new factories, new shops, more stock. If every rupee spent on growth earns less than the shareholders and lenders who supplied it expect, each step of growth loses value. Growing faster just loses it faster.",
  },
  {
    id: 7,
    statement: "A company can have negative equity and still be thriving.",
    reason:
      "Equity on the balance sheet is roughly what the owners put in plus the profits kept. Some very successful companies have spent so much buying back their own shares that this number has dropped below zero. Their businesses still earn plenty of cash; the negative figure reflects money handed back, not losses.",
  },
  {
    id: 8,
    statement: "A share buyback can lower the value of each share.",
    reason:
      "When a company buys back its own shares, it pays cash to the people who sell. If it pays more than the shares are really worth, the sellers gain, and the shareholders who stay own a slice of a company that has overpaid.",
  },
  {
    id: 9,
    statement: "Most of a company's value in a DCF often comes from years nobody forecasts.",
    reason:
      "A DCF values a company by adding up the cash it is expected to earn in future. Analysts forecast only five or ten years in detail; everything after that is lumped into one number called the terminal value. That one number frequently makes up more than half the total, so the distant future does most of the work.",
  },
  {
    id: 10,
    statement: "Debt can make a company worth more.",
    reason:
      "Interest on a loan is counted as a cost before tax is worked out, so borrowing lowers the tax bill. Lenders also accept a lower return than shareholders, because they get paid first. Up to a point, sensible borrowing makes the company's money cheaper overall. Too much, and the risk of not repaying cancels the benefit.",
  },
  {
    id: 11,
    statement: "Depreciation saves real cash.",
    reason:
      "Depreciation spreads the cost of a machine over the years it is used, and no money leaves the bank when it is recorded. But because it counts as a cost, it lowers the profit that tax is charged on. So the company pays less tax, and that saving is real cash.",
  },
  {
    id: 12,
    statement: "Paying a dividend makes the share price fall.",
    reason:
      "A dividend takes cash out of the company and hands it to shareholders, so each share now represents a company with a little less cash. On the day the share stops carrying the right to that dividend, its price typically drops by about the dividend amount. Shareholders aren't richer; the money has just moved from the company to their pocket.",
  },
  {
    id: 13,
    statement: "A low-margin business can earn more than a luxury brand.",
    reason:
      "A supermarket may keep only 2 or 3 rupees of profit from every 100 rupees of sales, while a luxury brand keeps 20. But the supermarket sells its stock in days, again and again, while luxury goods sit in stores for months. What counts is profit compared with the money tied up in the business, and the fast seller can come out ahead.",
  },
  {
    id: 14,
    statement: "A company's most valuable assets are often missing from its balance sheet.",
    reason:
      "If a company buys another firm's brand, it records the brand as an asset. But if it builds its own brand through years of advertising, or develops its own know-how, that spending is mostly treated as a cost and disappears. So a famous brand built in-house may not appear on the balance sheet at all.",
  },
  {
    id: 15,
    statement: "A big debt on the balance sheet can be good news.",
    reason:
      "One kind of liability, called unearned revenue, means customers have paid in advance for something not yet delivered, like a yearly subscription or an airline ticket. The company already has the cash; it just owes the service. A growing amount of it usually means more customers are paying up front.",
  },
  {
    id: 16,
    statement: "Many companies' EBITDA jumped without the business changing at all.",
    reason:
      "EBITDA is profit before interest, tax and the cost of assets wearing out. In 2019 an accounting rule called IFRS 16 changed how long-term rent, on shops or aircraft, is recorded. That rent moved out of the costs EBITDA counts and into the parts it ignores, so the figure rose even though nothing about the business had changed.",
  },
  {
    id: 17,
    statement: "Rising prices can make profits look better than they really are.",
    reason:
      "When prices rise, a company may record the cost of goods at what it paid months ago, and the cost of machines at what it paid years ago. Both are lower than what it would cost to replace them today. So its costs look smaller, and its profit looks bigger, than they really are.",
  },
  {
    id: 18,
    statement: "A company can be worth less than the cash it holds.",
    reason:
      "Occasionally a company's shares, all added together, are priced below the cash it has in the bank after paying off its debts. That means the market is valuing everything else the business owns and does at less than nothing. It is rare, and it usually means investors doubt the cash will ever reach shareholders.",
  },
  {
    id: 19,
    statement: "Two identical companies can report different profits, and both be correct.",
    reason:
      "Accounting rules allow choices: how fast to spread out the cost of a machine, which batch of stock counts as sold first, and whether some spending is recorded as an asset or as a cost. Two companies running the same business can make different allowed choices and report different profits.",
  },
  {
    id: 20,
    statement: "Holding lots of cash can make a company look less profitable.",
    reason:
      "Return on equity compares profit with the money the owners have in the business. Cash sitting in the bank earns very little, but it still counts as part of the owners' money. So a company with a big cash pile can show a lower return even when its actual business is doing well.",
  },
]);

/**
 * The card for a build that started at `seed` (milliseconds). Repeatable for a
 * given start, so the suite can name the card it expects, and different from
 * one second to the next, so two visits are not the same card for ever.
 */
export function pickLoadingCard(seed: number): LoadingCard {
  return LOADING_CARDS[Math.abs(Math.floor(seed / 1000)) % LOADING_CARDS.length];
}

export default { LOADING_CARDS, LOADING_CARD_LABEL, pickLoadingCard };
