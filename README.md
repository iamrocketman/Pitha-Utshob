# পিঠা উৎসব | Pitha Utshob

The invitation page for the winter Pitha Utshob of HDNB (Human Development Network Bangladesh).

**[Open the invitation](https://pitha-utshob.vercel.app)**

![The invitation: event name, date, address and countdown beside a plate of pithas](screenshots/hero.jpg)

| | |
| --- | --- |
| **When** | Saturday 26 December 2026, 4:00–7:00 PM |
| **Where** | Lift 3, House 05, Road 19, Sector 11, Dhaka 1230 ([map](https://maps.app.goo.gl/jWnhgZRCr7kmkPPV6)) |

## Screenshots

**The curtain.** Two puppets welcome each guest. Tapping "পর্দা খুলুন" opens the curtain and starts the music.

![Red stage curtain with two puppets and a welcome sign](screenshots/cover.jpg)

**The stove.** Tap it and the fire flares, the friends jump and a pitha flies.

![Four friends around a clay stove at sunset](screenshots/gather.jpg)

**The menu.** Six pithas, and tea.

![Cards for six kinds of pitha](screenshots/menu.jpg)

**The itinerary.**

![Timeline from arrival at 4 PM to live music at 6 PM](screenshots/itinerary.jpg)

**On a phone.**

<p>
  <img src="screenshots/mobile-cover.jpg" width="240" alt="The curtain on a phone">
  <img src="screenshots/mobile-hero.jpg" width="240" alt="The invitation on a phone">
  <img src="screenshots/mobile-menu.jpg" width="240" alt="The pitha menu on a phone">
</p>

## Run it locally

The page is one HTML file with no build step. The artwork is SVG inside it.

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

## Change the details

- **Address, map link and year:** `VENUE`, `MAP` and `EVENT_YEAR`, at the top of the script in `index.html`.
- **Date, time, pithas and itinerary:** in the HTML of `index.html`. The date also appears in the `<meta>` tags, which link previews use.
- **Music:** replace `pitha-music.m4a` and raise the number in `pitha-music.m4a?v=4`, so browsers fetch the new file.
- **Link preview picture:** `pitha-share.jpg`.

## Files

| Path | Contents |
| --- | --- |
| `index.html` | The invitation |
| `pitha-music.m4a`, `pitha-share.jpg` | Music clip and link preview picture |
| `admin/index.html` | RSVP list for the organisers, behind a password |
| `api/rsvp.js` | Saves an RSVP |
| `api/admin.js` | Lists and deletes RSVPs |
| `screenshots/` | Pictures for this README |

## Hosting

Vercel serves the page and the `api/` functions. GitHub Pages can serve the page, but not the functions.

The invitation does not show an RSVP form at the moment. The RSVP code is still here, and needs a PostgreSQL database on [Neon](https://neon.com) with an `rsvps` table, plus two environment variables in Vercel:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon connection string |
| `ADMIN_PASSWORD` | Password for the organisers' page |

Never put either value in this repository, which is public.

## Credits

The music is a short clip of "Din Jay Amar Prem" by Habib Wahid. It belongs to its owners.
