# Guide for the PA

**DRAFT for review.** Written in English (the default for question X3; the client has not yet chosen the language). Every name, number and letter in the pictures is made up, and the letter number `MOCK-0001` is a stand-in. Check each step against the real staging server before this is handed over (ticket 29 test plan).

This guide fits on one page when printed. Keep it next to the computer.

## What you do, and what you do not do

You enter requests and check them. The system decides whether a person is eligible. Only the politician approves or rejects. You cannot approve, reject, edit a letter, or change a list. That is on purpose: the screen does not have those buttons.

## 1. Sign in

Open the address the office gave you in a computer browser. Type your username and password and press **Continue**. On the next screen, open the authenticator app on your phone and type the 6-digit code, then press **Verify**. Repeated wrong attempts are blocked and logged (Varun's task V2; confirm the wording and waiting time on staging). If it keeps happening, tell the politician's office.

![Sign-in screen](img/pa-1-sign-in.png)

## 2. Search before you start

Open **Search**. Type a name, a phone number or a full Aadhaar number. The system works out which one you typed. You will only ever see the last four digits of an Aadhaar number, never the whole number. Press **New request** next to the person to start a request for them.

![Search results](img/pa-2-search.png)

## 3. Enter a request

Open **New request**. Choose the category: **Party**, **Friends & Family** or **₹300 darshan**. If the person is not on a list, press **Enter someone else** and type their name and Aadhaar number. Then fill in:

- Cell number.
- Companions: a number only, for the people travelling with them. No names are needed.
- Darshan date, and whether it is **VIP break darshanam** or **Archana**.
- Protocol date, accommodation dates and "Referred by" are optional.

Press **Check eligibility**.

## 4. Read the result

The panel on the right shows **Eligible** or **Not eligible**, with the reason in words (for example "On the party list", or "Already received a letter on 12 Mar 2026"). It also shows how many slots are left this week for that category. The system decides this. You cannot change it.

![Eligibility result](img/pa-3-new-request-result.png)

Press **Submit request**. This is allowed even when the result is Not eligible: the politician sees the reason and decides. After you submit, the request waits for the politician. You cannot edit or withdraw it, so check the details before you press the button.

![Request sent](img/pa-4-submitted.png)

## 5. Print an approved letter

Open **Approved**. A letter appears here only after the politician has approved it. Press **Print**. The letter opens in a new tab: print it from there on A4 paper. The **Prints** column counts how many times it has been printed (the server's record of who printed and when is Varun's task V8; confirm it on staging). A cancelled letter shows **Cancelled** and has no Print button.

![Approved list](img/pa-5-approved.png)

## Other screens

- **Lists** shows the Party and Friends & Family lists. You can suggest a new person. The suggestion cannot be used until the politician confirms it.
- **History** shows every request and letter. Use the filters (week, category, status, person). Nothing here can be changed.
- **Priority list** shows people carried over from a week when the slots ran out. If a person shows **Needs a new date**, their darshan date has passed. Press **Set new date** and enter the new date. They cannot be approved until you do.

## If something looks wrong

- **The result looks wrong** (for example, someone is Not eligible who should be on a list): do not try another route. Submit the request if it is real, and tell the politician or his office the person's name and what you expected. Only the politician can change a list.
- **A letter has a wrong detail:** do not reprint it. Tell the politician. Letter numbers and details cannot be changed, only cancelled by him.
- **You entered a request by mistake:** you cannot withdraw it. Tell the politician so he can reject it.
- **A screen says "Not allowed":** that screen is for the politician only. This is normal.
- **You cannot sign in or lost your phone:** tell the politician's office. They issue and reset accounts.
- **Anything that looks like someone else's work under your name:** tell the politician straight away. Every action is recorded with who did it.

Never write down, photograph or message a full Aadhaar number outside this system.
