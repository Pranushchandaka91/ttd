# Guide for the politician

**DRAFT for review.** Written in English (the default for question X3; the client has not yet chosen the language). Every name, number and letter in the pictures is made up, and the letter number `MOCK-0001` is a stand-in. Several steps depend on decisions the client has not made yet and are marked **(open)**. The lost-phone steps depend on Varun's recovery process (V5) and are left for him to fill in. Check each step on staging before this is handed over (ticket 29 test plan).

This guide fits on one page when printed. It is written for your phone. The pictures are phone-sized.

## 1. Sign in

Open the address the office gave you in your phone's browser. Go to **Politician sign-in** and press **Sign in with passkey**. Your phone asks for your fingerprint or face. There is no password to remember.

![Passkey sign-in](img/pol-1-sign-in.png)

## 2. The approval queue

**Approvals** is your home screen. It has three groups: **Party**, **Friends & Family** and **₹300 darshan**. Each group shows how many slots are left this week, as small squares and in words, for example "3 of 4 slots left". People carried over from an earlier week are at the top. Tap a person to open their details and see the buttons.

Each person shows **Eligible** or **Not eligible**, and the reason. The system works this out. The Aadhaar number is always hidden except the last four digits.

![Approvals queue](img/pol-2-queue.png)

## 3. Approve

Tap **Approve**. A box asks you to confirm. Press **Approve** again. The letter number appears only after the system has really saved the approval. Press **Done**. The slot count drops by one.

![Confirm approval](img/pol-3-approve-confirm.png)
![Letter number](img/pol-4-approved-number.png)

If two people are approved at the same moment for the last slot, only one succeeds. The other screen says the quota is already used and refreshes.

## 4. Reject

Tap **Reject**. You do not have to give a reason. The decision is recorded in the audit log.

## 5. Approve anyway (Not eligible)

If a person is marked **Not eligible**, the button says **Approve anyway**. You must type a reason (at least 3 characters). The reason is saved in the audit log with your name and the time.

![Approve anyway](img/pol-5-approve-anyway.png)

Approve anyway does not skip the weekly quota **(open, question Q5)**. If there are no slots left, go to Settings and raise the quota. That change is recorded too.

## 6. Settings

Open **Settings** from the menu at the top left. You can change:

- The weekly slots for each category.
- The most companions on one letter.
- The day the week starts, when quotas count again.
- The term dates.
- The letterhead image and the signature image. The signature is never shown again after you upload it.
- **Start a new term**. This clears everyone's once-per-term record, so people who already received a letter become eligible again. Old letters and history are kept. It asks you to type a confirmation first.

Every change is recorded in the audit log.

![Settings](img/pol-6-settings.png)

## Everything else

You can do everything the PA does as well: search, enter requests, see the Approved list and print.

- **Lists:** add, edit or remove people, and confirm or reject people the PA suggested. A suggested person cannot be used until you confirm.
- **Priority list:** you can remove an entry, with a reason. Removing sends the request back to the normal queue **(open, question X11)**.
- **History:** every letter. You are the only one who can **cancel** a letter. The number is kept and never used again. Whether the slot and the person's once-per-term record are given back is **(open, question Q6)**; the system currently gives them back.
- **Audit log:** who did what and when. It cannot be edited, and only you can see it.

## If something looks wrong

- **An approval was a mistake:** it cannot be undone, only cancelled from History.
- **The queue shows an error or looks out of date:** reload the page. If it still fails, tell Pranush or Varun with the time and the screen you saw.
- **Something in the audit log you do not recognise:** tell Varun straight away and do not delete anything.
- **You lose your phone or it breaks:** **(to be filled in from Varun's lost-phone recovery process, V5; it must be rehearsed before launch)**. Until it is written here, do not rely on this guide for it.
