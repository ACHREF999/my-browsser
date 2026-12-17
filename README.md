# My browser

A web browser built from scratch, one stage at a time, with learncraft.

```
learncraft read       show the current stage's instructions
learncraft test       run the tests (the current stage and every one before it)
learncraft hint       show a hint for the current stage
learncraft next       go to the next stage, once you've passed this one
learncraft status     see your progress
learncraft solution   compare with the reference solution for a stage you've passed
```

Run your browser by hand with `node app/main.js <command> <args>`, for example:

```
node app/main.js fetch http://example.org
```
