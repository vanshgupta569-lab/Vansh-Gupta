# How often do companies grow this fast?

When a model assumes a company's revenue will grow at a certain rate, it helps to know how often companies of a similar size have actually managed it. Beside each valuation, Marginalia counts how many past periods saw US companies of the same size grow revenue at least that fast. This page explains where that count comes from and what it can and cannot tell you.

## What the figure says

The count is always given with its denominator, as "X of N", so you can see how large the group is as well as how many in it reached the rate. It is a fact about the past for a group of companies. It is not a forecast for the company on screen, and it does not say whether a growth assumption is unrealistic, aggressive or cautious. That judgement belongs to whoever builds the model.

Growth is not value either. Faster growth adds value only when the money spent on it earns more than it costs, so a rate that few companies reached is not, on its own, a reason to think a valuation is too high or too low.

## Where the figures come from

The table is built from the SEC's bulk archive of company financial data. {{base-rate:filers}} filers were read, and {{base-rate:companies}} of them reported enough annual revenue in US dollars to contribute at least one period. Revenue is defined exactly as it is when the site builds a model, so the history and the model describe the same line.

Companies that were later bought, went bankrupt or stopped filing are still in the archive, so the table is not made only of the companies that survived. A year a company did not report is never filled in: any period with a missing year is left out and counted, not estimated.

The table was built on {{base-rate:built}} and its periods run from {{base-rate:span}}.

## Who a company is compared with

A company is compared only with companies of a similar size, judged by its revenue in its last reported year. There are five bands: under $0.5bn, $0.5bn to $2bn, $2bn to $5bn, $5bn to $25bn, and $25bn and above. The band is set by the company's size before any growth rate is looked at, so the comparison group is never chosen to make an answer look better or worse.

Only US companies reporting in US dollars are in the table. For a company anywhere else, the valuation page says that base rates for its country are not yet available. It can show the US group as a reference if you ask, and labels it as one; it never applies US figures to another country's company without saying so.

## Periods, not companies

Every count is a count of periods. A company with a long record supplies one five-year period for each year it could start from, so the same company appears many times, and periods that overlap are not independent of each other. The real amount of evidence is therefore smaller than the count suggests. That is why the valuation page also says how many different companies the periods come from, and gives a range for the share, a 95% Wilson interval, rather than a single exact figure. A group with fewer than {{base-rate:minimum}} periods is given no figure at all.

## Before and after inflation

Growth on the valuation page is before inflation, because the model's revenue forecast is before inflation too, and like has to be compared with like. The tables below also show growth after inflation, using the US consumer price index from the Bureau of Labor Statistics, which here covers {{base-rate:cpi}}. A period the index does not reach at both ends has no after-inflation figure rather than an estimated one, so the after-inflation tables contain fewer periods.

## Acquisitions

Reported revenue includes companies bought along the way. Nothing in these figures is adjusted for acquisitions, so some of the growth they record was bought rather than built.

## Five years, before inflation

{{base-rate:table:5:nominal}}

## Five years, after inflation

{{base-rate:table:5:real}}

## Ten years, before inflation

{{base-rate:table:10:nominal}}

## Ten years, after inflation

{{base-rate:table:10:real}}

In each of these four tables, the smallest companies, under $0.5bn, have both the highest median growth and the largest share growing 15% a year or more.

## Other studies

Published studies have asked the same question, among them Michael Mauboussin, Dan Callahan and Darius Majd's The Base Rate Book (2016) and a study of US company growth by Louis Chan, Jason Karceski and Josef Lakonishok (2003). Each uses its own companies, years and definitions, so their figures are not reproduced here and are never mixed with these.
