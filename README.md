# Coastline

A theme mod for Claude Code: a sandy sea coast in the morning in light mode and a moonlit sea in dark mode, drawn as an animated backdrop that follows the session. It is built on the same frame as [Ridgeline](https://github.com/Carpe-Canem/claude-ridgeline).

| Light mode | Dark mode |
| --- | --- |
| ![The backdrop by day while Claude works: the lighthouse lit, gulls in the sky and whitecaps on the swell](docs/day.png) | ![The backdrop at night while Claude works: the lighthouse beam sweeping under the moon, a shooting star and whitecaps on the swell](docs/night.png) |

These are the backdrop alone, while Claude works. In the app the conversation sits over the middle of it.

- **Lighthouse at work.** While Claude works, the lamp lights, its beam sweeps the sky over the sea, whitecaps break on the swell and a breeze crosses the scene. When the turn ends the lamp goes dark.
- **Tool calls.** Each call sends gulls across the sky by day and a shooting star by night, with a different one for edits, shell commands and web requests. A failed call rolls a dark cloud past and makes the lamp flash red.
- **Context as weather.** A fog bank rolls in over the horizon as the context nears compaction, and a compaction clears it.

Motion is dropped when the system asks for reduced motion.

## What it runs

Coastline is one hooks module, [hooks/register.tsx](hooks/register.tsx), loaded from [hooks/hooks.json](hooks/hooks.json). It runs no shell commands and no other programs.

- At session start it sets the theme: colors, message styling and the backdrop.
- It hears when a turn starts and ends, when a tool call finishes or fails, when the context is measured and when it is compacted. From a tool call it reads only the tool's name, which picks the kind of gull or star. From the context it reads only how full it is.
- It draws the backdrop as an SVG built in the module.

It never blocks or changes a tool call, a prompt or a message. It makes no network requests, reads and writes no files, and stores nothing. What it keeps (when the turn started, which flights are in the air, how full the context is) lives in memory for the session and is gone when the session ends. No personal data is collected or sent anywhere.

## Install

At the prompt of a terminal session:

```
/plugin install coastline --marketplace Carpe-Canem/claude-coastline
```

Answer `y` to add the marketplace, then pick a scope.

From a shell:

```
claude plugin install coastline --marketplace Carpe-Canem/claude-coastline
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace with `Carpe-Canem/claude-coastline`, then Add plugin.

## Switch between Coastline and Ridgeline

Each theme sets the look when a session starts, so keep one of the two enabled at a time. With both enabled, whichever loads last wins, and the backdrop can come out mixed. Both can stay installed.

From a shell, to switch to Coastline:

```
claude plugin disable ridgeline@claude-ridgeline
claude plugin enable coastline@claude-coastline
```

To switch back to Ridgeline:

```
claude plugin disable coastline@claude-coastline
claude plugin enable ridgeline@claude-ridgeline
```

At the prompt of a terminal session, run `/plugin`, open the installed plugins, and disable one and enable the other.

In the desktop app, click + next to the prompt box, then Plugins, and switch one off and the other on.

The new look takes effect in the next session you start. A session that is already open keeps its theme until it is restarted.

If you installed a theme at project or local scope, add the same scope to the commands, for example `--scope project`.

## Develop

```
claude plugin validate .
claude plugin test .
```

## License

MIT. See [LICENSE](LICENSE).
