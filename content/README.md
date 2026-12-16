# Add your own questions

Drop any `*.json` file here, then run `npm run build:bank`.
Each file is an array of questions (only add content you have the right to use):

```json
[
  {"lang":"ar","c":"completion","d":2,"q":"العلم ______ والجهل ظلام.","o":["نور","ظل","سراب","شك"],"a":0,"e":"شرح اختياري"},
  {"lang":"en","c":"rc","q":"What is the main idea?","o":["...","...","...","..."],"a":0,
   "passage":{"t":"Title","x":"Passage text..."}},
  {"lang":"both","c":"arithmetic","d":1,"q":{"ar":"ما ناتج 2+2؟","en":"What is 2+2?"},"o":["3","4","5","6"],"a":1}
]
```
`c` is one of: analogy, completion, error, rc, odd (verbal) or comparison, arithmetic, algebra, geometry, stats (quantitative).
Exactly 4 options; `a` is the index (0–3) of the correct one. For `error`, mark the 4 candidate words in `q` as `[[word]]` and list them in `o`.
