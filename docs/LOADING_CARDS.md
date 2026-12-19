# The loading cards

The twenty cards the loading screen shows while a model is built. Approved by
Nihar on 19 December 2026, replacing the sixty myth-versus-fact cards.

**This file is the copy of record.** `src/data/loadingCards.ts` carries the same
twenty for the site, and `npm run verify` compares the two word for word, so a
card cannot be reworded in the code without failing the run. Change a card here
first, with Nihar's approval, then in the code.

Each card is one surprising-but-true statement (24px, ink) and a plain-English
explanation of two to four sentences underneath (15px, read colour). The
statement is shown first and the explanation follows 2.2 seconds later; its
space is held from the start, so nothing moves when it appears. The card grows
to fit its explanation. The label above every card is **"Sounds wrong, but true"**.

Every card is general: it is shown for any company and says nothing about the
company being built.

## The cards

Each card is its number and statement on one line, and its explanation on the
next, exactly as approved.

1. Negative working capital can be a strength.
A supermarket sells you milk today and gets your money straight away, but pays the dairy 30 or 60 days later. In between, it is holding the dairy's money for free. The bigger it grows, the more of this free money it holds, so its suppliers are quietly paying for its growth.

2. A high current ratio isn't always a strength.
The current ratio compares what a company will receive soon with what it must pay soon, and a high number looks safe. But it can be high because cash is sitting idle, or because a warehouse is full of goods nobody is buying. The number alone can't tell you which.

3. A profitable company can go bust.
Profit is counted when a sale is made, even if the customer hasn't paid yet. So a company can show a profit on paper while its bank account is empty. Salaries, bills and loans are paid in cash, not in profit, and running out of cash is what sinks a business.

4. A loss-making company can be bringing in cash.
Some costs never take money out of the bank this year. When a company spreads out the cost of a machine it bought years ago, or marks down the value of something it owns, its profit falls but no cash leaves. So the accounts can show a loss while cash keeps coming in.

5. Record sales can shrink a company's cash.
Imagine a shop that doubles its sales but lets every customer pay in three months. It has already paid for the stock, but the customers' money hasn't arrived. The more it sells on credit, the more of its cash is waiting with customers instead of sitting in its account.

6. Faster growth can make a company worth less.
Growth costs money: new factories, new shops, more stock. If every rupee spent on growth earns less than the shareholders and lenders who supplied it expect, each step of growth loses value. Growing faster just loses it faster.

7. A company can have negative equity and still be thriving.
Equity on the balance sheet is roughly what the owners put in plus the profits kept. Some very successful companies have spent so much buying back their own shares that this number has dropped below zero. Their businesses still earn plenty of cash; the negative figure reflects money handed back, not losses.

8. A share buyback can lower the value of each share.
When a company buys back its own shares, it pays cash to the people who sell. If it pays more than the shares are really worth, the sellers gain, and the shareholders who stay own a slice of a company that has overpaid.

9. Most of a company's value in a DCF often comes from years nobody forecasts.
A DCF values a company by adding up the cash it is expected to earn in future. Analysts forecast only five or ten years in detail; everything after that is lumped into one number called the terminal value. That one number frequently makes up more than half the total, so the distant future does most of the work.

10. Debt can make a company worth more.
Interest on a loan is counted as a cost before tax is worked out, so borrowing lowers the tax bill. Lenders also accept a lower return than shareholders, because they get paid first. Up to a point, sensible borrowing makes the company's money cheaper overall. Too much, and the risk of not repaying cancels the benefit.

11. Depreciation saves real cash.
Depreciation spreads the cost of a machine over the years it is used, and no money leaves the bank when it is recorded. But because it counts as a cost, it lowers the profit that tax is charged on. So the company pays less tax, and that saving is real cash.

12. Paying a dividend makes the share price fall.
A dividend takes cash out of the company and hands it to shareholders, so each share now represents a company with a little less cash. On the day the share stops carrying the right to that dividend, its price typically drops by about the dividend amount. Shareholders aren't richer; the money has just moved from the company to their pocket.

13. A low-margin business can earn more than a luxury brand.
A supermarket may keep only 2 or 3 rupees of profit from every 100 rupees of sales, while a luxury brand keeps 20. But the supermarket sells its stock in days, again and again, while luxury goods sit in stores for months. What counts is profit compared with the money tied up in the business, and the fast seller can come out ahead.

14. A company's most valuable assets are often missing from its balance sheet.
If a company buys another firm's brand, it records the brand as an asset. But if it builds its own brand through years of advertising, or develops its own know-how, that spending is mostly treated as a cost and disappears. So a famous brand built in-house may not appear on the balance sheet at all.

15. A big debt on the balance sheet can be good news.
One kind of liability, called unearned revenue, means customers have paid in advance for something not yet delivered, like a yearly subscription or an airline ticket. The company already has the cash; it just owes the service. A growing amount of it usually means more customers are paying up front.

16. Many companies' EBITDA jumped without the business changing at all.
EBITDA is profit before interest, tax and the cost of assets wearing out. In 2019 an accounting rule called IFRS 16 changed how long-term rent, on shops or aircraft, is recorded. That rent moved out of the costs EBITDA counts and into the parts it ignores, so the figure rose even though nothing about the business had changed.

17. Rising prices can make profits look better than they really are.
When prices rise, a company may record the cost of goods at what it paid months ago, and the cost of machines at what it paid years ago. Both are lower than what it would cost to replace them today. So its costs look smaller, and its profit looks bigger, than they really are.

18. A company can be worth less than the cash it holds.
Occasionally a company's shares, all added together, are priced below the cash it has in the bank after paying off its debts. That means the market is valuing everything else the business owns and does at less than nothing. It is rare, and it usually means investors doubt the cash will ever reach shareholders.

19. Two identical companies can report different profits, and both be correct.
Accounting rules allow choices: how fast to spread out the cost of a machine, which batch of stock counts as sold first, and whether some spending is recorded as an asset or as a cost. Two companies running the same business can make different allowed choices and report different profits.

20. Holding lots of cash can make a company look less profitable.
Return on equity compares profit with the money the owners have in the business. Cash sitting in the bank earns very little, but it still counts as part of the owners' money. So a company with a big cash pile can show a lower return even when its actual business is doing well.

## The banned-word check

Every statement, explanation and the label are checked against the site-wide
list of advice words (`BANNED_WORDS` in `src/data/screener.ts`, SCREENER_SPEC
rule 12, with TEARSHEET_SPEC D4's one exemption).

**One exemption, on card 8 only.** Its explanation says "it pays cash to the
people who sell", and "sell" is on the list. It was not reworded: Nihar
approved that exact phrase on that card on 20 December 2026, because it says
how a buyback works rather than telling anyone to sell
(`LOADING_CARD_ALLOWED_PHRASES` in `src/data/loadingCards.ts`). "Sell" anywhere
else, on card 8 or any other, still fails the check.

Cards 2 ("always") and 4 ("never") contain words on the landing page's own
list (LANDING §2.3). That list covers landing copy only and the loading screen
is not landing copy, so they are shown as approved. Raised with Nihar on 19
December 2026; neither was reworded.
