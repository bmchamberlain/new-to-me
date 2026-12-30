# New to me

Rank the board games that were new to you this year, using your plays from [BG Stats](https://www.bgstatsapp.com/).

Import a BG Stats export and the page finds the games you played for the first time that year. Drag them into tiers to get a numbered list you can save as an image, copy as text or post on BoardGameGeek (BGG).

It runs in your browser from a file on your computer. There is nothing to install and no account to connect.

## Get started

1. Download this repository (**Code → Download ZIP**, then unzip it), or clone it:
   ```
   git clone https://github.com/bmchamberlain/new-to-me.git
   ```
2. In BG Stats, go to **Settings → Export, import and backup** and export your data. Copy the `.json` file to your computer.
3. Open `index.html` in your browser and drop the `.json` file on the page.
4. Drag games into tiers, best on the left. You can also click a game, then click where it goes.

Your ranking is saved in that browser. Importing a newer export keeps it and adds any new games. Moving the folder or switching browsers starts you with an empty page.

## How it decides what is new

| Setting | A game is new if |
| --- | --- |
| No play logged before (default) | Your first logged play of it was in the chosen year |
| Marked ✨ in BG Stats | You were marked as a new player in a play that year |
| Either one | Either of the above is true |

- Only plays you took part in count. A play with no players recorded is treated as yours.
- A game you only played before you started logging will look new. Click the × on its card to take it off.
- If BG Stats doesn't know which player is you, the page picks the one with the most plays. Change it under **I am**.
- Expansions are hidden unless you tick **Include expansions**.

## Save as image

Browsers can't put BGG's covers into a saved picture directly, so a small helper script fetches them. It needs Python 3.

1. In the project folder, run this and leave it open:
   ```
   python3 covers.py
   ```
2. Click **Save as image** on the page.
3. Press Ctrl+C in the terminal when you're done.

Without the helper, you can still choose **Save without covers**.

## Privacy

Your plays stay in your browser and are not uploaded. The page loads cover images from the addresses in your export, which are normally on BGG's image server. The helper accepts connections only from your own computer and fetches only from BGG's image server.

## Tests

With Node.js installed:

```
node --test
```

## Licence

[MIT](LICENSE)

---

Not affiliated with BG Stats or BoardGameGeek. The tier list idea was inspired by [BGG Tools](https://bggtools.streamlit.app/).
