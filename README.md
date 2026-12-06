# tokenbudget

TokenBudget - what will this prompt cost at scale?

Paste a prompt and your volume. TokenBudget estimates the tokens, then prices each call, day and month for every model in your price table and shows how much a cheaper model would save.

An AI feature that costs a cent per call costs thousands at scale. Paste the prompt your app sends, say how many calls a day you expect and how long the reply is, and TokenBudget estimates input tokens, prices a call on each model in your table (per million tokens), projects the month, and ranks the models from cheapest, with the saving against the most expensive. Runs in your browser, so your prompt stays on the page.

## Run it

Open `index.html` in a browser. No build step, no server, no dependencies.

## Test it

```
node test.js
```
