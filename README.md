# pixel-buddy

A Claude Code mod for the desktop app: a little pixel crab that lives in the empty corner to the left of the prompt box. It has 18 emotions and over 200 quips (in Ukrainian), and reacts to what is going on:

- **While Claude works**, it sits at a pixel keyboard and taps away, with quips that match the tool being used.
- **Your messages**: blushes at a thank-you, laughs at "haha", sympathises when something is broken, waves at a hello.
- **Claude's commands**: sunglasses on a `git commit`, confetti on a `git push`, panic at `rm -rf` or `push --force`.
- **Errors**: shocked at a failed command, angry after three in one task, proud when the task still ends well.
- **Clicks**: poke it, tickle it, click five times fast to make it dizzy.
- **Idle**: strolls sideways, dances, tells programmer jokes, gets bored after 2 minutes and falls asleep after 4. Has morning, evening, night, Monday and Friday quips.

It is drawn as the session backdrop in the Claude desktop app. In a terminal it shows as a one-line row above the prompt instead.

## Resource use

Any animation in a backdrop puts the desktop app into a "live scene" mode that keeps about one CPU core busy, even after the animation ends. So the crab is animated only in short bursts (a reaction, a stroll, a new emotion) and is a still picture the rest of the time. Measured on one machine: about 1–2% of one core while still, about 25% of one core on average including the bursts, against about 1% with no backdrop at all. It never calls the model, so it uses none of your Claude usage limits.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install pixel-buddy --marketplace schlawgg/claude-pixel-buddy
```

From a shell:

```bash
claude plugin install pixel-buddy --marketplace schlawgg/claude-pixel-buddy
```

In the Claude desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace with `schlawgg/claude-pixel-buddy`, then Add plugin.

Answer `y` to add the marketplace, then pick the user scope so the crab shows in every session.

The mod sets the session's backdrop, so it replaces any other theme backdrop you use.

## Note

This is an unofficial fan mod. It is not made, endorsed or supported by Anthropic.

## License

MIT
