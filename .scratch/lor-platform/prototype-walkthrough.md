# Prototype walkthrough for the client

This is the script for the click-through that closes ticket 07. It takes about 20 minutes. Everything on screen is fake: the people are made up, the letters are sample PDFs, and nothing is saved on a server. A dark strip across the top of every screen says "Prototype, fake data", with a "Start again" button that puts the sample people back. Press it between run-throughs.

## How to show it

There are three ways, from quickest to best. Pick whichever is ready.

1. **Screen-share from your laptop.** In the `frontend` folder run `npm run dev` with `VITE_USE_MOCKS=true` set (the setup in the README), open http://localhost:5173 and share your screen. Nothing to install on the client's side. This works today.
2. **A link the client can open themselves.** Run `npm run build:prototype`. This writes a self-contained copy to `frontend/dist-prototype`. Put that folder on any static host that serves over HTTPS and sends every unknown path back to `index.html` (the fake API needs HTTPS, and the app uses browser history paths such as `/pa/new`). The client opens the link on a phone or laptop with nothing to install. I have not put it anywhere: hosting it is outward-facing, and it belongs with Varun's staging setup (V1), so that is your call or his.
3. **Varun's staging URL (V1)**, once he has one, serving the prototype build.

Never host `dist-prototype` in place of the real app. The real build is `npm run build` and goes to `frontend/dist`; it has no fake data in it, which is checked each time.

## Sign-in details (fake)

The PA signs in at `/login` with username `pa`, password `demo-password`, and authenticator code `123456`. The politician signs in at `/login/politician` by pressing "Sign in with passkey"; in the prototype no fingerprint is asked for. On a phone, hand the client the politician side. It is the one they will use one-handed.

## Part 1: the PA, on a laptop (about 8 minutes)

1. Sign in as the PA. Point out the two steps, password then code. Ask whether the PA has a phone that can run an authenticator app.
2. Open **Search**. Type `bravo`, press Search. Explain that a name, phone number or full Aadhaar number all work, and that only the last four digits of an Aadhaar number are ever shown.
3. Press **New request** on that person. Choose a darshan date, choose **VIP break darshanam**, press **Check eligibility**. Show the result panel: Eligible, and why. Ask the open question about accommodation dates: they are optional here (X6). Ask whether that is right.
4. Press **Submit request**. Explain that it now waits for the politician and the PA cannot change or withdraw it (X7).
5. Open **Lists** and show the Party and Friends & Family lists. Show "Suggest a person": the PA can only suggest, the politician confirms (spec section 2).
6. Open **Priority list**. Explain that these are requests carried over from a week where the quota ran out. One of them shows "Needs a new date" because its darshan date has passed. Press **Set new date** and give it a date. Ask whether that is the rule they want (Q3).
7. Open **History**. Show the filters (week, category, status, person) and search for one person to see every letter they have received and the term each belongs to. Point out that nothing here can be changed.
8. Open **Approved**. It is empty for now. Come back to it in part 3.

## Part 2: the politician, on a phone (about 10 minutes)

1. Sign out, then sign in as the politician with the passkey button.
2. **Approvals** is the home screen. Show the three groups, Party, Friends & Family and the ₹300 darshan, each with its weekly slots as little squares and in words. Carried-over requests sit at the top. Tap a row: it opens to show the details and the buttons. On a laptop, resting the mouse on a row opens it too. Ask whether this is quick enough to scan, and whether the politician wants a notification when new requests arrive (we have assumed not, X9).
3. Approve **Test Person Alpha**. Point out the confirmation, the letter number appearing only after the server confirms, and the slot count dropping.
4. Open **Test Person Echo**, which is marked Not eligible with the reason. The button says **Approve anyway** and demands a reason. Approve it with a reason. Ask whether the quota should still apply here (Q5): in the prototype it does, and if there are no slots left the politician is sent to Settings to change the quota.
5. Reject **Test Newcomer India**. No reason is needed.
6. Open **Settings**. Show the weekly slots per category, the number of companions, the reset day and the term dates. Show the letterhead and signature upload (the signature is never shown again after upload). Point out **Start a new term**, which asks for a typed confirmation, and ask whether the client wants it that careful.
7. Open **Priority list** as the politician. He can remove an entry, with a reason. Ask what removal should mean (X11): in the prototype the request goes back to the normal queue.
8. Open **Lists**. The politician can add, edit and remove people, and confirm or reject the PA's suggestions.
9. Open **History** and cancel the letter for Test Person Echo. The screen says the number is kept and never used again, and that the slot and the person's once-per-term record are given back. Ask whether that is right (Q6).
10. Open **Audit log**. Show that every step so far is recorded with who, what and when, and that it cannot be edited. Only the politician can see this screen; ask whether anyone else should.

## Part 3: back to the PA (about 2 minutes)

Sign out, sign in as the PA, open **Approved**. The letter for Test Person Alpha is there. Press **Print**: a sample letter opens in a new tab (a stand-in, not the real letterhead; the real one comes from the sample letter the client supplies, ticket 02). Show that the cancelled letter for Test Person Echo says Cancelled and has no Print button. Ask which printer and paper size the office uses (X2).

## What to write down

Ticket 07 is done when the client has clicked through and agreed, and their changes are in writing in the ticket. Record, for each of these, the client's answer: Q3 (new date on a carried-over request), Q5 (approve past the quota), Q6 (cancel returns the slot), X6 (accommodation dates optional), X7 (PA cannot withdraw a request), X9 (no notification), X11 (removal from the priority list), and X2 (devices and printer). Add anything else they ask to change as a separate line, with who asked, so each one can be turned into a ticket.
